<?php
/**
 * POS Settings.
 *
 * @author   Paul Kilmurray <paul@kilbot.com>
 *
 * @see     https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce
 * @package OpenPDV
 */

namespace OpenPDV\Admin;

use OpenPDV\API\V1\Logs;
use OpenPDV\Services\Cloudflare_Detector;
use OpenPDV\Services\Order_Meta_Store;
use OpenPDV\Services\Settings as SettingsService;
use const OpenPDV\PLUGIN_NAME;
use const OpenPDV\PLUGIN_URL;
use const OpenPDV\TRANSLATION_VERSION;

/**
 * Class Settings.
 */
class Settings {
	/**
	 * Settings constructor.
	 */
	public function __construct() {
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
		add_action( 'admin_head', array( $this, 'override_wpcontent_padding' ) );
		add_action( 'in_admin_header', array( $this, 'remove_admin_notices' ) );

		/*
		 * Initializes the settings for Open PDV in the admin panel.
		 *
		 * This action hook can be used to run additional initialization routines
		 * when the Open PDV settings are being set up in the admin panel.
		 *
		 * @since 1.0.0
		 *
		 * @param Settings $this Settings class instance for the current admin context.
		 */
		do_action( 'open_pdv_admin_settings_init', $this );
		do_action_deprecated( 'open_pdv_admin_settings_init', array( $this ), '2.0.0', 'open_pdv_admin_settings_init' );
	}

	/**
	 * Output the settings pages.
	 */
	public static function display_settings_page(): void {
		printf(
			'<div id="open-pdv-for-woocommerce-settings" class="open-pdv-admin-app">
			<div id="open-pdv-for-woocommerce-js-error" class="wrap">
				<h1>%s</h1>
				<p>%s <a href="mailto:contato@fredericodecastro.com.br">contato@fredericodecastro.com.br</a></p>
			</div>
		</div>',
			/* translators: Short Open PDV UI label; keep concise. */
			esc_html__( 'Error', 'open-pdv-for-woocommerce' ),
			esc_html__( 'Settings failed to load, please contact support', 'open-pdv-for-woocommerce' )
		);
	}

	/**
	 * Zero out #wpcontent padding so the settings page fills edge-to-edge.
	 *
	 * WordPress sets padding-left on #wpcontent, but the value varies across
	 * themes, plugins, and screen sizes. Rather than guessing the value with
	 * a negative margin hack, we remove it entirely on our settings page.
	 *
	 * @return void
	 */
	public function override_wpcontent_padding(): void {
		echo '<style>#wpcontent { padding-left: 0 !important; }</style>';
	}

	/**
	 * Remove all admin notices on our settings page.
	 *
	 * @return void
	 */
	public function remove_admin_notices(): void {
		remove_all_actions( 'admin_notices' );
		remove_all_actions( 'all_admin_notices' );
	}

	/**
	 * Enqueue assets.
	 *
	 * Note: SCRIPT_DEBUG should be set in the wp-config.php file for debugging
	 *
	 * @return void
	 */
	public function enqueue_assets(): void {
		$is_development = isset( $_ENV['DEVELOPMENT'] )
			&& wp_validate_boolean( sanitize_text_field( wp_unslash( $_ENV['DEVELOPMENT'] ) ) );
		$dir            = $is_development ? 'build' : 'assets';

		wp_enqueue_style(
			PLUGIN_NAME . '-settings-styles',
			PLUGIN_URL . $dir . '/css/settings.css',
			array(),
			Menu::asset_version( $dir . '/css/settings.css' )
		);

		wp_enqueue_script(
			PLUGIN_NAME . '-settings',
			PLUGIN_URL . $dir . '/js/settings.js',
			array(
				'react',
				'react-dom',
				'wp-api-fetch',
				\OpenPDV\Admin::API_FETCH_METHOD_PARAM_HANDLE,
				'wp-url',
				'lodash',
			),
			Menu::asset_version( $dir . '/js/settings.js' ),
			true
		);

		// Native file downloads need the same cookie-auth root and nonce as api-fetch.
		wp_localize_script(
			PLUGIN_NAME . '-settings',
			'wpApiSettings',
			array(
				'root' => esc_url_raw( get_rest_url() ),
				'nonce' => wp_create_nonce( 'wp_rest' ),
			)
		);

		// Add inline script.
		wp_add_inline_script( PLUGIN_NAME . '-settings', $this->inline_script(), 'before' );
	}

	/**
	 * Generate the inline script for settings.
	 *
	 * @return string
	 */
	private function inline_script(): string {
		$settings_service = SettingsService::instance();
		$barcodes         = array_values( $settings_service->get_barcodes() );
		$order_statuses   = $settings_service->get_order_statuses();
		$unread_logs      = Logs::get_unread_counts( get_current_user_id() );
		$current_user_id  = get_current_user_id();
		$countries        = function_exists( 'WC' )
			? WC()->countries->get_countries()
			: array();
		$store_country    = function_exists( 'WC' )
			? WC()->countries->get_base_country()
			: '';
		$store_options = apply_filters( 'open_pdv_cloud_print_store_options', array() );
		$store_options = apply_filters_deprecated( 'open_pdv_cloud_print_store_options', array( $store_options ), '2.0.0', 'open_pdv_cloud_print_store_options' );
		// Embedded data is encoded with markup characters hex-escaped.
		$json_flags      = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT;

		return \sprintf(
			'var openpdv = openpdv || {}; openpdv.settings = {
            environment: %s,
            barcodes: %s,
            order_statuses: %s,
            countries: %s,
            storeCountry: %s,
            currencySymbol: %s,
            currencyDecimals: %s,
            cloudPrintStoreOptions: %s,
            unreadLogCounts: %s,
            currentUserId: %s
        }; openpdv.translationVersion = %s;',
			wp_json_encode(
				array(
					'cloudflare'    => ( new Cloudflare_Detector() )->detect(),
					'order_storage' => array(
						'hpos'         => Order_Meta_Store::hpos(),
						'settings_url' => admin_url( 'admin.php?page=wc-settings&tab=advanced&section=features' ),
					),
				),
				$json_flags
			),
			wp_json_encode( $barcodes, $json_flags ),
			wp_json_encode( $order_statuses, $json_flags ),
			wp_json_encode( $countries, $json_flags ),
			wp_json_encode( $store_country, $json_flags ),
			wp_json_encode( html_entity_decode( get_woocommerce_currency_symbol(), ENT_QUOTES, 'UTF-8' ), $json_flags ),
			wp_json_encode( function_exists( 'wc_get_price_decimals' ) ? wc_get_price_decimals() : 2, $json_flags ),
			wp_json_encode( array_values( (array) $store_options ), $json_flags ),
			wp_json_encode( $unread_logs, $json_flags ),
			wp_json_encode( $current_user_id, $json_flags ),
			wp_json_encode( TRANSLATION_VERSION, $json_flags )
		);
	}
}
