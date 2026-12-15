<?php
/**
 * Plugin Name:       Open PDV for WooCommerce
 * Plugin URI:        https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce/
 * Description:       Ponto de venda (PDV) livre para WooCommerce, com todos os recursos liberados, sem licença, sem telemetria e sem conexões externas. Requer WooCommerce.
 * Version:           1.0.0
 * Author:            Frederico de Castro
 * Author URI:        https://www.fredericodecastro.com.br
 * Text Domain:       open-pdv-for-woocommerce
 * License:           GPL-3.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-3.0.html
 * Domain Path:       /languages
 * Requires at least: 5.6
 * Tested up to:      7.2
 * Requires PHP:      7.4
 * Requires Plugins:  woocommerce
 * WC tested up to:   11.3.1
 * WC requires at least: 9.0
 *
 * Derivado do WCPOS – Point of Sale for WooCommerce 2.0.11 (GPL-3.0-or-later),
 * de Paul Kilmurray (kilbot). Veja CREDITS.md.
 *
 * @package OpenPDV
 */

namespace OpenPDV;

// Define plugin constants (use define() with checks to avoid conflicts when Pro plugin is active).
if ( ! \defined( __NAMESPACE__ . '\VERSION' ) ) {
	\define( __NAMESPACE__ . '\VERSION', '1.0.0' );
}

/*
 * Serve the lightweight ping before the rest of the stack loads.
 *
 * The class_exists() guard is load-bearing. Pro bundles this same class and may
 * already have declared it from its own copy; require_once dedupes on resolved
 * path, so requiring ours unconditionally re-declares it and fatals. That happens
 * during the plugin include phase, which makes the Pro-is-active bail-out below
 * too late to help and takes down every route on the site.
 */
if ( ! class_exists( API\V2\Ping::class, false ) ) {
	require_once __DIR__ . '/includes/API/V2/Ping.php';
}
API\V2\Ping::maybe_serve();

if ( ! \defined( __NAMESPACE__ . '\TRANSLATION_VERSION' ) ) {
	// On next, this is wcpos/translations' moving jsDelivr branch ref, refreshed by the CDN within about 12 hours.
	// On main, the release workflow replaces it with a CalVer tag; resolve this one-line conflict in main's favour when merging next.
	\define( __NAMESPACE__ . '\TRANSLATION_VERSION', '2026.12.2' );
}
if ( ! \defined( __NAMESPACE__ . '\PLUGIN_NAME' ) ) {
	\define( __NAMESPACE__ . '\PLUGIN_NAME', 'open-pdv-for-woocommerce' );
}
if ( ! \defined( __NAMESPACE__ . '\SHORT_NAME' ) ) {
	\define( __NAMESPACE__ . '\SHORT_NAME', 'wcpos' );
}
if ( ! \defined( __NAMESPACE__ . '\PLUGIN_FILE' ) ) {
	\define( __NAMESPACE__ . '\PLUGIN_FILE', plugin_basename( __FILE__ ) ); // 'open-pdv-for-woocommerce/open-pdv-for-woocommerce.php'
}
if ( ! \defined( __NAMESPACE__ . '\PLUGIN_PATH' ) ) {
	\define( __NAMESPACE__ . '\PLUGIN_PATH', trailingslashit( plugin_dir_path( __FILE__ ) ) );
}
if ( ! \defined( __NAMESPACE__ . '\PLUGIN_URL' ) ) {
	\define( __NAMESPACE__ . '\PLUGIN_URL', trailingslashit( plugin_dir_url( __FILE__ ) ) );
}

if ( file_exists( __DIR__ . '/vendor/autoload.php' ) ) {
	require_once __DIR__ . '/vendor/autoload.php';
}
if ( is_file( __DIR__ . '/includes/API/class-aliases.php' ) ) { // Absent only mid-update; see includes/load-integrity.php.
	require_once __DIR__ . '/includes/API/class-aliases.php';
}

// Error handling for autoload failure.
if ( ! class_exists( Bootstrap::class ) || ! class_exists( Activator::class ) || ! class_exists( Deactivator::class ) ) {
	add_action(
		'admin_notices',
		function (): void {
			?>
			<div class="notice notice-error">
				<p><?php esc_html_e( 'The Open PDV plugin failed to load correctly.', 'open-pdv-for-woocommerce' ); ?></p>
			</div>
			<?php
		}
	);

	return; // Exit early if classes are not found.
}

Bootstrap::boot( __FILE__ );
