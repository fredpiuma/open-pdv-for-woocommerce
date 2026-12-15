<?php
/**
 * WP Admin Menu Class.
 *
 * @author   Paul Kilmurray <paul@kilbot.com>
 *
 * @see     https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce
 * @package OpenPDV
 */

namespace OpenPDV\Admin;

use OpenPDV\Logger;
use OpenPDV\Services\Settings;
use OpenPDV\Templates\Frontend;
use const OpenPDV\PLUGIN_NAME;
use const OpenPDV\PLUGIN_PATH;
use const OpenPDV\PLUGIN_URL;
use const OpenPDV\TRANSLATION_VERSION;
use const OpenPDV\VERSION as PLUGIN_VERSION;

/**
 * Menu class.
 */
class Menu {
	/**
	 * Unique top level menu identifier.
	 *
	 * @var string
	 */
	public $toplevel_screen_id;

	/**
	 * Unique top level menu identifier.
	 *
	 * @var string
	 */
	public $settings_screen_id;

	/**
	 * Gallery submenu page hook suffix.
	 *
	 * @var string
	 */
	public $gallery_screen_id;

	/**
	 * View POS submenu page hook suffix.
	 *
	 * @var string
	 */
	public $view_pos_screen_id;

	/**
	 * Constructor.
	 */
	public function __construct() {
		if ( current_user_can( 'manage_woocommerce_pos' ) ) {
			$this->register_pos_admin();
			add_filter( 'custom_menu_order', '__return_true' );
			add_filter( 'menu_order', array( $this, 'menu_order' ), 9, 1 );
			add_filter( 'parent_file', array( $this, 'highlight_templates_menu' ) );
			add_action( 'admin_init', array( $this, 'redirect_template_list_page' ) );
		}
	}

	/**
	 * Filters the order of administration menu items.
	 *
	 * A truthy value must first be passed to the {@see 'custom_menu_order'} filter
	 * for this filter to work. Use the following to enable custom menu ordering:
	 *
	 *     add_filter( 'custom_menu_order', '__return_true' );
	 *
	 * @param array $menu_order An ordered array of menu items.
	 *
	 * @return array
	 */
	public function menu_order( array $menu_order ): array {
		$woo = array_search( 'woocommerce', $menu_order, true );
		$pos = array_search( PLUGIN_NAME, $menu_order, true );

		if ( false !== $woo && false !== $pos ) {
			// rearrange menu.
			unset( $menu_order[ $pos ] );
			array_splice( $menu_order, ++$woo, 0, PLUGIN_NAME );
		}

		return $menu_order;
	}

	/**
	 * Add POS to Admin sidebar.
	 */
	private function register_pos_admin(): void {
		$this->toplevel_screen_id = add_menu_page(
			/* translators: WordPress admin menu label for Open PDV. */
			__( 'POS', 'open-pdv-for-woocommerce' ),
			/* translators: WordPress admin menu label for Open PDV. */
			__( 'POS', 'open-pdv-for-woocommerce' ),
			'manage_woocommerce_pos',
			PLUGIN_NAME,
			array( $this, 'display_pos_redirect_page' ),
			'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjYwIDEyNjAiPgo8cGF0aCBmaWxsPSIjYTdhYWFkIiBkPSJNMTE3MCwwaC05MEg5MDBINzIwSDU0MEgzNjBIMTgwSDkwQzMwLDAsMCwzMCwwLDkwdjE4MGMwLDQ5LjcsNDAuMyw5MCw5MCw5MHM5MC00MC4zLDkwLTkwVjkwaDE4MHYxODAKCWMwLDQ5LjcsNDAuMyw5MCw5MCw5MHM5MC00MC4zLDkwLTkwVjkwaDE4MHYxODBjMCw0OS43LDQwLjMsOTAsOTAsOTBzOTAtNDAuMyw5MC05MFY5MGgxODB2MTgwYzAsNDkuNyw0MC4zLDkwLDkwLDkwczkwLTQwLjMsOTAtOTAKCVY5MEMxMjYwLDMwLDEyMzAsMCwxMTcwLDB6Ii8+CjxwYXRoIGZpbGw9IiNhN2FhYWQiIGQ9Ik0xMDgwLDM2MGMtNDUsNDUtMTM1LDQ1LTE4MCwwYy00NSw0NS0xMzUsNDUtMTgwLDBjLTQ1LDQ1LTEzNSw0NS0xODAsMGMtNDUsNDUtMTM1LDQ1LTE4MCwwYy00NSw0NS0xMzUsNDUtMTgwLDAKCWMtNDUsNDUtMTM1LDQ1LTE4MCwwdjkwMGwzNjAtMjcwaDgxMGM2MCwwLDkwLTMwLDkwLTkwVjM2MEMxMjE1LDQwNSwxMTI1LDQwNSwxMDgwLDM2MHogTTI2MC41LDgyOGMtMzUuNSwwLTY4LjUtMTEuMy05NS41LTMwLjQKCXYxMjUuOWMwLDE5LjMtMTUuNywzNS0zNSwzNXMtMzUtMTUuNy0zNS0zNVY1MzJjMC0xOS4zLDE1LjctMzUsMzUtMzVjMTcuOCwwLDMyLjYsMTMuMywzNC43LDMwLjZjMjcuMS0xOS4zLDYwLjEtMzAuNiw5NS44LTMwLjYKCWM5MS4zLDAsMTY1LjUsNzQuMiwxNjUuNSwxNjUuNVMzNTEuOCw4MjgsMjYwLjUsODI4eiBNNjMwLDgyOGMtOTEuNSwwLTE2Ni03NC41LTE2Ni0xNjZjMC05MS41LDc0LjUtMTY2LDE2Ni0xNjYKCWM5MS41LDAsMTY2LDc0LjUsMTY2LDE2NkM3OTYsNzUzLjUsNzIxLjUsODI4LDYzMCw4Mjh6IE05MTguMyw2MTMuOWMxMS41LDUuOCwzNS4xLDEyLjYsODIuMiwxMi42YzQ5LjUsMCw4Ni42LDYuNSwxMTMuNSwyMAoJYzMzLjUsMTYuOCw1Miw0NS4zLDUyLDgwLjJzLTE4LjUsNjMuNS01Miw4MC4yYy0yNi45LDEzLjUtNjQuMSwyMC0xMTMuNSwyMEM5NDYsODI3LDg5Niw4MTMuNiw4NTIsNzg3LjJjLTE2LjYtOS45LTIyLTMxLjQtMTItNDgKCWM5LjktMTYuNiwzMS40LTIyLDQ4LTEyYzMzLDE5LjgsNzAuOCwyOS44LDExMi41LDI5LjhjNDcuMSwwLDcwLjctNi45LDgyLjItMTIuNmM3LjMtMy42LDEzLjMtNy41LDEzLjMtMTcuNnMtNi0xNC0xMy4zLTE3LjYKCWMtMTEuNS01LjgtMzUuMS0xMi42LTgyLjItMTIuNmMtNDkuNSwwLTg2LjYtNi41LTExMy41LTIwYy0zMy41LTE2LjgtNTItNDUuMy01Mi04MC4yYzAtMzUsMTguNS02My41LDUyLTgwLjIKCWMyNi45LTEzLjUsNjQuMS0yMCwxMTMuNS0yMGM1NC41LDAsMTA0LjUsMTMuNCwxNDguNSwzOS44YzE2LjYsOS45LDIyLDMxLjQsMTIsNDhjLTkuOSwxNi42LTMxLjQsMjEuOS00OCwxMgoJYy0zMy0xOS44LTcwLjgtMjkuOC0xMTIuNS0yOS44Yy00Ny4xLDAtNzAuNyw2LjktODIuMiwxMi42Yy03LjMsMy42LTEzLjMsNy41LTEzLjMsMTcuNlM5MTEsNjEwLjMsOTE4LjMsNjEzLjl6Ii8+CjxjaXJjbGUgZmlsbD0iI2E3YWFhZCIgY3g9IjYzMCIgY3k9IjY2MiIgcj0iOTYiLz4KPGNpcmNsZSBmaWxsPSIjYTdhYWFkIiBjeD0iMjYwLjUiIGN5PSI2NjIuNSIgcj0iOTUuNSIvPgo8L3N2Zz4K'
		);

		$this->settings_screen_id = add_submenu_page(
			PLUGIN_NAME,
			// translators: WordPress admin submenu label that opens Open PDV settings.
			__( 'Settings', 'open-pdv-for-woocommerce' ),
			// translators: WordPress admin submenu label that opens Open PDV settings.
			__( 'Settings', 'open-pdv-for-woocommerce' ),
			'manage_woocommerce_pos',
			PLUGIN_NAME . '-settings',
			array( '\OpenPDV\Admin\Settings', 'display_settings_page' )
		);

		// Template Gallery SPA page.
		$this->gallery_screen_id = add_submenu_page(
			PLUGIN_NAME,
			/* translators: WordPress admin menu label for Open PDV. */
			__( 'Templates', 'open-pdv-for-woocommerce' ),
			/* translators: WordPress admin menu label for Open PDV. */
			__( 'Templates', 'open-pdv-for-woocommerce' ),
			'manage_woocommerce_pos',
			'open-pdv-templates',
			array( $this, 'render_gallery_page' )
		);
		add_action( 'load-' . $this->gallery_screen_id, array( $this, 'enqueue_gallery_assets' ) );

		// The first submenu entry (the top-level page itself) is the POS: it opens the till.
		global $submenu;
		$pos_submenu       = &$submenu[ PLUGIN_NAME ];
		$pos_submenu[0][0] = /* translators: WordPress admin submenu label that opens the POS. */ __( 'PDV', 'open-pdv-for-woocommerce' );
		add_action( 'load-' . $this->toplevel_screen_id, array( $this, 'redirect_to_pos' ) );

		/*
		 * Fires after POS admin menus are registered.
		 *
		 * The array arguments, `$this->toplevel_screen_id` and
		 * `$this->settings_screen_id`, refers to the top-level POS menu ID and
		 * settings submenu ID respectively.
		 *
		 * @since 1.0.0
		 *
		 * @param array $menus {
		 *     An array of admin menu IDs.
		 *
		 *     @type string $toplevel The top-level POS menu ID.
		 *     @type string $settings The settings submenu ID.
		 * }
		 */
		do_action(
			'open_pdv_register_pos_admin',
			array(
				'toplevel' => $this->toplevel_screen_id,
				'settings' => $this->settings_screen_id,
			)
		);
		do_action_deprecated(
			'open_pdv_register_pos_admin',
			array(
				array(
					'toplevel' => $this->toplevel_screen_id,
					'settings' => $this->settings_screen_id,
				),
			),
			'2.0.0',
			'open_pdv_register_pos_admin'
		);
	}

	/**
	 * The top-level page has no content of its own.
	 */
	public function display_pos_redirect_page(): void {
	}

	/**
	 * Open the POS when the top-level menu entry is clicked.
	 */
	public function redirect_to_pos(): void {
		wp_safe_redirect( open_pdv_url() );
		exit;
	}

	/**
	 * Render the Template Gallery SPA mount point.
	 */
	public function render_gallery_page(): void {
		echo '<div class="wrap"><div id="open-pdv-template-gallery"></div></div>';
	}

	/**
	 * Enqueue the Template Gallery SPA assets.
	 */
	public function enqueue_gallery_assets(): void {
		$is_development = isset( $_ENV['DEVELOPMENT'] )
			&& wp_validate_boolean( sanitize_text_field( wp_unslash( $_ENV['DEVELOPMENT'] ) ) );
		$dir            = $is_development ? 'build' : 'assets';

		wp_enqueue_style(
			'open-pdv-template-gallery-styles',
			PLUGIN_URL . $dir . '/css/template-gallery.css',
			array(),
			self::asset_version( $dir . '/css/template-gallery.css' )
		);

		wp_enqueue_script(
			'open-pdv-template-gallery',
			PLUGIN_URL . $dir . '/js/template-gallery.js',
			array( 'react', 'react-dom', 'wp-api-fetch', \OpenPDV\Admin::API_FETCH_METHOD_PARAM_HANDLE, 'wp-url' ),
			self::asset_version( $dir . '/js/template-gallery.js' ),
			true
		);

		wp_add_inline_script( 'open-pdv-template-gallery', $this->gallery_inline_script(), 'before' );
	}

	/**
	 * Cache-busting version for a built asset: the plugin version plus the file's mtime, so a
	 * redeploy of the same plugin version (dev sites deploy every merge) is never served stale
	 * from a long-lived browser cache.
	 *
	 * @param string      $relative Path under the plugin directory.
	 * @param string|null $base     Directory the path is relative to; the plugin directory by default.
	 */
	public static function asset_version( string $relative, ?string $base = null ): string {
		$path = trailingslashit( $base ?? PLUGIN_PATH ) . $relative;
		return file_exists( $path ) ? PLUGIN_VERSION . '.' . (string) filemtime( $path ) : PLUGIN_VERSION;
	}

	/**
	 * Get the preview host for the site's development or release lane.
	 */
	private function gallery_preview_base_url(): string {
		$url = PLUGIN_URL . 'assets/img/template-gallery/previews';

		/**
		 * Filters the preview base URL so a site can use its own host.
		 *
		 * @since 1.11.2
		 *
		 * @param string $url Preview base URL without a trailing slash.
		 * @hook open_pdv_template_gallery_preview_base_url
		 */
		$filtered = apply_filters( 'open_pdv_template_gallery_preview_base_url', $url );
		return apply_filters_deprecated( 'open_pdv_template_gallery_preview_base_url', array( $filtered ), '2.0.0', 'open_pdv_template_gallery_preview_base_url' );
	}

	/**
	 * Generate the inline script for gallery data.
	 */
	private function gallery_inline_script(): string {
		$json_encode_flags = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT;

		return \sprintf(
			'var openpdv = openpdv || {}; openpdv.templateGallery = { isProActive: %s, adminUrl: %s, hasPosOrders: %s, previewBaseUrl: %s, displayPreviewUrl: %s }; openpdv.translationVersion = %s;',
			wp_json_encode( open_pdv_is_pro_active(), $json_encode_flags ),
			wp_json_encode( untrailingslashit( admin_url() ), $json_encode_flags ),
			wp_json_encode(
				(bool) wc_get_orders(
					array(
						'limit'       => 1,
						'return'      => 'ids',
						'status'      => array( 'completed', 'processing', 'on-hold', 'pending' ),
						'created_via' => 'open-pdv-for-woocommerce',
					)
				),
				$json_encode_flags
			),
			wp_json_encode( $this->gallery_preview_base_url(), $json_encode_flags ),
			wp_json_encode( open_pdv_display_url(), $json_encode_flags ),
			wp_json_encode( TRANSLATION_VERSION, $json_encode_flags )
		);
	}

	/**
	 * Redirect the old CPT list page (edit.php?post_type=wcpos_template) to the Gallery SPA.
	 *
	 * Only redirects the list view, not the individual post editor.
	 */
	public function redirect_template_list_page(): void {
		global $pagenow;

		if (
			'edit.php' === $pagenow
			&& isset( $_GET['post_type'] )
			&& 'wcpos_template' === $_GET['post_type']
			&& ! isset( $_GET['post_status'] )
		) {
			wp_safe_redirect( admin_url( 'admin.php?page=open-pdv-templates' ) );
			exit;
		}
	}

	/**
	 * Keep the POS menu expanded and Templates submenu highlighted when editing a template.
	 *
	 * @param string $parent_file The parent file.
	 *
	 * @return string
	 */
	public function highlight_templates_menu( $parent_file ) {
		global $current_screen, $submenu_file;

		if ( isset( $current_screen->post_type ) && 'wcpos_template' === $current_screen->post_type ) {
			// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
			$submenu_file = 'open-pdv-templates';
			$parent_file  = PLUGIN_NAME;
		}

		return $parent_file;
	}

}
