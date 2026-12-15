<?php
/**
 * Frontend template.
 *
 * @author   Paul Kilmurray <paul@kilbot.com>
 *
 * @see     https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce
 * @package OpenPDV
 */

namespace OpenPDV\Templates;

use OpenPDV\Services\Auth;
use OpenPDV\Services\Cashier;
use OpenPDV\Services\Settings;
use OpenPDV\Sync\Pos_Uuid;
use OpenPDV\Template_Router;
use OpenPDV\Sync\Collection_Rules;
use const OpenPDV\PLUGIN_PATH;
use const OpenPDV\PLUGIN_URL;
use const OpenPDV\SHORT_NAME;
use const OpenPDV\VERSION;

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
			wp_safe_redirect( open_pdv_url() );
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
		do_action( 'open_pdv_frontend_template_redirect' );
		do_action_deprecated( 'open_pdv_frontend_template_redirect', array(), '2.0.0', 'open_pdv_frontend_template_redirect' );

		// add head & footer actions.
		add_action( 'open_pdv_head', array( $this, 'head' ) );
		add_action( 'open_pdv_footer', array( $this, 'footer' ) );
		// A theme's pos.php override fires the 1.x names itself; the bridge
		// lives on the listener side (ADR 0041).
		add_action( 'open_pdv_head', array( $this, 'legacy_head' ) );
		add_action( 'open_pdv_footer', array( $this, 'legacy_footer' ) );

		// Generate user credentials BEFORE including template to ensure cookies can be set.
		// The set_web_session_cookie() call in Auth::get_user_data() requires headers not yet sent.
		$user                 = wp_get_current_user();
		$auth_service         = Auth::instance();
		$this->wp_credentials = $auth_service->get_user_data( $user, true );

		include open_pdv_locate_template( 'pos.php' );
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
	 * Re-fire `open_pdv_head` (1.x) as `open_pdv_head`.
	 */
	public function legacy_head(): void {
		_deprecated_hook( 'open_pdv_head', '2.0.0', 'open_pdv_head' );
		do_action( 'open_pdv_head' );
	}

	/**
	 * Re-fire `open_pdv_footer` (1.x) as `open_pdv_footer`.
	 */
	public function legacy_footer(): void {
		_deprecated_hook( 'open_pdv_footer', '2.0.0', 'open_pdv_footer' );
		do_action( 'open_pdv_footer' );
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
		 *                          Defaults to checking OPEN_PDV_DEVELOPMENT constant,
		 *                          then $_ENV['DEVELOPMENT'].
		 *
		 * @hook open_pdv_development_mode
		 */
		$filtered = apply_filters(
			'open_pdv_development_mode',
			( \defined( 'OPEN_PDV_DEVELOPMENT' ) && OPEN_PDV_DEVELOPMENT ) || ( isset( $_ENV['DEVELOPMENT'] ) && wp_validate_boolean( sanitize_text_field( wp_unslash( $_ENV['DEVELOPMENT'] ) ) ) )
		);
		return (bool) apply_filters_deprecated( 'open_pdv_development_mode', array( $filtered ), '2.0.0', 'open_pdv_development_mode' );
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
		 * @hook open_pdv_web_app_base_url
		 */
		$app_base_url = (string) apply_filters( 'open_pdv_web_app_base_url', untrailingslashit( PLUGIN_URL . 'assets/app' ) );
		$app_base_url = rtrim( $app_base_url, '/' );

		$open_pdv_base_path = rtrim( wp_parse_url( open_pdv_url(), PHP_URL_PATH ), '/' );
		$stores          = array_map(
			function ( $store ) {
				return $store->get_data();
			},
			open_pdv_get_stores()
		);

		$site_uuid = open_pdv_get_site_uuid();

		// Pos_Uuid is the sole authority for `_woocommerce_pos_uuid`: the value here
		// must match what /cashier and /customers serve, or the client forks identities.
		$user_uuid = Pos_Uuid::ensure_user_uuid( $user );

		$app_version = file_exists( PLUGIN_PATH . 'assets/app/metadata.json' ) ? (string) filemtime( PLUGIN_PATH . 'assets/app/metadata.json' ) : VERSION;

		$vars = array(
			'version'        => VERSION,
			'manifest'       => $app_base_url . '/metadata.json?v=' . $app_version,
			'homepage'       => open_pdv_url(),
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
		 * @hook open_pdv_inline_vars
		 */
		$vars = apply_filters( 'open_pdv_inline_vars', $vars );
		$vars = apply_filters_deprecated( 'open_pdv_inline_vars', array( $vars ), '2.0.0', 'open_pdv_inline_vars' );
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
	var baseUrl = '{$open_pdv_base_path}';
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

		$redirect_to  = urlencode( open_pdv_url() );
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
