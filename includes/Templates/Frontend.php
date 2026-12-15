<?php
/**
 * Frontend template.
 *
 * @author   Paul Kilmurray <paul@kilbot.com>
 *
 * @see     http://wcpos.com
 * @package WCPOS\WooCommercePOS
 */

namespace WCPOS\WooCommercePOS\Templates;

use WCPOS\WooCommercePOS\Services\Auth;
use WCPOS\WooCommercePOS\Services\Cashier;
use WCPOS\WooCommercePOS\Services\Settings;
use WCPOS\WooCommercePOS\Sync\Pos_Uuid;
use WCPOS\WooCommercePOS\Template_Router;
use WCPOS\WooCommercePOS\Sync\Collection_Rules;
use const WCPOS\WooCommercePOS\PLUGIN_PATH;
use const WCPOS\WooCommercePOS\PLUGIN_URL;
use const WCPOS\WooCommercePOS\SHORT_NAME;
use const WCPOS\WooCommercePOS\VERSION;

/**
 * Frontend class.
 */
class Frontend {
	/**
	 * Stores user credentials data for use in footer().
	 *
	 * @var array
	 */
	/** Stores user credentials data for use in footer.
	 *
	 * @var array
	 */
	private $wp_credentials = array();

	/**
	 * Render the frontend template.
	 *
	 * @return void
	 */
	public function get_template(): void {
		// force ssl.
		if ( ! is_ssl() && Settings::instance()->force_ssl_enabled() ) {
			wp_safe_redirect( wcpos_url() );
			exit;
		}

		// check auth.
		if ( ! is_user_logged_in() ) {
			add_filter( 'login_url', array( $this, 'login_url' ) );
			auth_redirect();
		}

		// check privileges.
		$user = wp_get_current_user();
		if ( ! Cashier::instance()->can_open_pos( $user ) ) {
			wp_die( esc_html( Cashier::instance()->missing_pos_capabilities_message( $user ) ), '', array( 'response' => 403 ) );
		}

		// disable cache plugins.
		$this->no_cache();

		// last chance before frontend template is rendered.
		do_action( 'wcpos_frontend_template_redirect' );
		do_action_deprecated( 'woocommerce_pos_frontend_template_redirect', array(), '2.0.0', 'wcpos_frontend_template_redirect' );

		// add head & footer actions.
		add_action( 'wcpos_head', array( $this, 'head' ) );
		add_action( 'wcpos_footer', array( $this, 'footer' ) );
		// A theme's pos.php override fires the 1.x names itself; the bridge
		// lives on the listener side (ADR 0041).
		add_action( 'woocommerce_pos_head', array( $this, 'legacy_head' ) );
		add_action( 'woocommerce_pos_footer', array( $this, 'legacy_footer' ) );

		// Generate user credentials BEFORE including template to ensure cookies can be set.
		// The set_web_session_cookie() call in Auth::get_user_data() requires headers not yet sent.
		$user                 = wp_get_current_user();
		$auth_service         = Auth::instance();
		$this->wp_credentials = $auth_service->get_user_data( $user, true );

		include wcpos_locate_template( 'pos.php' );
		exit;
	}

	/**
	 * Add variable to login url to signify POS login.
	 *
	 * @param string $login_url The login URL.
	 *
	 * @return mixed
	 */
	public function login_url( $login_url ) {
		return add_query_arg( SHORT_NAME, '1', $login_url );
	}

	/**
	 * Re-fire `woocommerce_pos_head` (1.x) as `wcpos_head`.
	 */
	public function legacy_head(): void {
		_deprecated_hook( 'woocommerce_pos_head', '2.0.0', 'wcpos_head' );
		do_action( 'wcpos_head' );
	}

	/**
	 * Re-fire `woocommerce_pos_footer` (1.x) as `wcpos_footer`.
	 */
	public function legacy_footer(): void {
		_deprecated_hook( 'woocommerce_pos_footer', '2.0.0', 'wcpos_footer' );
		do_action( 'wcpos_footer' );
	}

	/**
	 * Output the head scripts.
	 */
	public function head(): void {
	}

	/**
	 * Whether the site runs the POS in development mode (local bundles and assets).
	 */
	public static function is_development_mode(): bool {
		/**
		 * Filters whether the POS is in development mode.
		 *
		 * When true, development tooling may relax caching.
		 * Useful for local development of the web application.
		 *
		 * @since 1.8.0
		 *
		 * @param bool $development Whether development mode is enabled.
		 *                          Defaults to checking WCPOS_DEVELOPMENT constant,
		 *                          then $_ENV['DEVELOPMENT'].
		 *
		 * @hook wcpos_development_mode
		 */
		$filtered = apply_filters(
			'wcpos_development_mode',
			( \defined( 'WCPOS_DEVELOPMENT' ) && WCPOS_DEVELOPMENT ) || ( isset( $_ENV['DEVELOPMENT'] ) && wp_validate_boolean( sanitize_text_field( wp_unslash( $_ENV['DEVELOPMENT'] ) ) ) )
		);
		return (bool) apply_filters_deprecated( 'woocommerce_pos_development_mode', array( $filtered ), '2.0.0', 'wcpos_development_mode' );
	}

	/**
	 * Output the footer scripts.
	 */
	public function footer(): void {
		$user = wp_get_current_user();

		/**
		 * Base URL of the bundled POS web app (the folder holding its `metadata.json`).
		 *
		 * The app ships inside the plugin; nothing is loaded from a remote host.
		 * Only a site that builds the app itself should change this.
		 *
		 * @hook wcpos_web_app_base_url
		 */
		$app_base_url = (string) apply_filters( 'wcpos_web_app_base_url', untrailingslashit( PLUGIN_URL . 'assets/app' ) );
		$app_base_url = rtrim( $app_base_url, '/' );

		$wcpos_base_path = rtrim( wp_parse_url( wcpos_url(), PHP_URL_PATH ), '/' );
		$stores          = array_map(
			function ( $store ) {
				return $store->get_data();
			},
			wcpos_get_stores()
		);

		$site_uuid = wcpos_get_site_uuid();

		// Pos_Uuid is the sole authority for `_woocommerce_pos_uuid`: the value here
		// must match what /cashier and /customers serve, or the client forks identities.
		$user_uuid = Pos_Uuid::ensure_user_uuid( $user );

		$app_version = file_exists( PLUGIN_PATH . 'assets/app/metadata.json' ) ? (string) filemtime( PLUGIN_PATH . 'assets/app/metadata.json' ) : VERSION;

		$vars = array(
			'version'        => VERSION,
			'manifest'       => $app_base_url . '/metadata.json?v=' . $app_version,
			'homepage'       => wcpos_url(),
			'logout_url'     => $this->pos_logout_url(),
			'site'           => array(
				'uuid'               => $site_uuid,
				'url'                => get_option( 'siteurl' ),
				'name'               => get_option( 'blogname' ),
				'description'        => get_option( 'blogdescription' ),
				'home'               => home_url(),
				'gmt_offset'         => get_option( 'gmt_offset' ),
				'timezone_string'    => get_option( 'timezone_string' ),
				'wp_version'         => get_bloginfo( 'version' ),
				'wc_version'         => WC()->version,
				'wcpos_version'      => VERSION,
				'wp_api_url'         => get_rest_url(),
				'wc_api_url'         => trailingslashit( get_rest_url( null, 'wc/v3' ) ),
				'wcpos_api_url'      => trailingslashit( get_rest_url( null, 'wcpos/v2' ) ),
				'wcpos_login_url'    => Template_Router::get_auth_url(),
				'locale'             => get_locale(),
				// The browser POS never calls wcpos/v2/site: this block IS its site row.
				'search_meta_keys'   => Collection_Rules::client_search_meta_keys(),
			),
			'wp_credentials' => $this->wp_credentials,
			'stores'         => $stores,
		);

		/**
		 * Filters the javascript variables passed to the POS.
		 *
		 * @param array $vars
		 *
		 * @returns array $vars
		 *
		 * @since 1.0.0
		 *
		 * @hook wcpos_inline_vars
		 */
		$vars = apply_filters( 'wcpos_inline_vars', $vars );
		$vars = apply_filters_deprecated( 'woocommerce_pos_inline_vars', array( $vars ), '2.0.0', 'wcpos_inline_vars' );
		$initial_props = wp_json_encode( $vars );
		$cdn_base_url  = wp_json_encode( $app_base_url );

		/**
		 * Add path to worker scripts.
		 */
		$idb_worker  = PLUGIN_URL . 'assets/js/indexeddb.worker.js';

		// Frontend globals and initialProps.
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Inline JavaScript for POS frontend
		echo "<script>
    var idbWorker = '{$idb_worker}';
    var initialProps = {$initial_props};
    var cdnBaseUrl = {$cdn_base_url};
	var baseUrl = '{$wcpos_base_path}';
    </script>" . "\n";

		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Trusted, bundled loader printed inline.
		echo '<script>' . file_get_contents( PLUGIN_PATH . 'assets/js/pos-loader.js' ) . "</script>\n";
	}

	/**
	 * Get the POS logout URL.
	 *
	 * @return string
	 */
	private function pos_logout_url() {
		/**
		 * Get the login URL, allow other plugins to customise the URL. eg: WPS Hide Login.
		 */
		// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WordPress core hook
		$login_url = apply_filters( 'login_url', site_url( '/wp-login.php' ), 'logout', false );

		$redirect_to  = urlencode( wcpos_url() );
		$reauth       = 1;
		$wcpos        = 1;
		$logout_nonce = wp_create_nonce( 'log-out' );

		return "{$login_url}?action=logout&_wpnonce={$logout_nonce}&redirect_to={$redirect_to}&reauth={$reauth}&wcpos={$wcpos}";
	}




	/**
	 * Disable caching conflicts.
	 */
	private function no_cache(): void {
		if ( ! headers_sent() ) {
			nocache_headers();
		}

		// disable W3 Total Cache minify.
		if ( ! \defined( 'DONOTMINIFY' ) ) {
			\define( 'DONOTMINIFY', 'true' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound -- Third-party constant
		}

		// disable WP Super Cache.
		if ( ! \defined( 'DONOTCACHEPAGE' ) ) {
			\define( 'DONOTCACHEPAGE', 'true' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound -- Third-party constant
		}

		// disable Lite Speed Cache.
		do_action( 'litespeed_control_set_nocache', 'nocache WoCommerce POS web application' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- Third-party hook
	}
}
