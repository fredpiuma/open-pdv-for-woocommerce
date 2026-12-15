<?php
/**
 * Fired when the plugin is uninstalled (deleted via the WordPress admin).
 *
 * Open PDV distinguishes three kinds of data:
 *
 * - Derived/operational state — sync tables (rebuildable from WooCommerce
 *   data on reinstall), cron events, transients, the print-job queue, JWT
 *   secrets/tokens, sync watermarks and version latches, plugin-owned upload
 *   directories and log files. Always removed, except that while Open PDV Pro
 *   is installed the JWT secrets and refresh tokens, the sync tables and the
 *   print-job queue stay, because Pro's bundled core is using them.
 *
 * - User-authored configuration — POS settings, receipt templates (and their
 *   revisions, taxonomies, and options), the receipt sequence counter, the
 *   cashier role. Preserved by default (a delete/reinstall cycle must not
 *   destroy a merchant's receipt designs or numbering continuity). Removed
 *   only when a full wipe is requested via the OPEN_PDV_REMOVE_ALL_DATA
 *   constant (wp-config.php) or the open_pdv_remove_all_data option.
 *
 * - Data owned by others — Open PDV Pro's options (open_pdv_pro_*,
 *   open_pdv_stores_migrated) are NEVER touched, even on a full wipe: they
 *   belong to a different plugin. POS metadata on orders/products
 *   (_open_pdv_* post/order meta) is part of WooCommerce's order
 *   history and is also never touched.
 *
 * This file runs standalone — the plugin is NOT loaded — so table, option,
 * hook, and post-type names are hardcoded. Test_Uninstall guards them
 * against drift from the class constants.
 *
 * There is deliberately no is-this-really-an-uninstall guard at the top:
 * definitions live in uninstall-functions.php, loaded here unless already
 * present, and the sweep at the bottom is gated on WP_UNINSTALL_PLUGIN.
 * Loading the definitions (tests, direct access) has no side effects.
 *
 * @author  Paul Kilmurray <paul@kilbot.com.au>
 *
 * @see     https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce
 * @package OpenPDV
 */

// A second load in the same request (both plugins deleted at once) must not
// redeclare: Pro's uninstall loads its bundled copy of these definitions first.
if ( ! function_exists( 'open_pdv_uninstall_site' ) ) {
	require_once __DIR__ . '/uninstall-functions.php';
}

// Run the sweep only when WordPress is actually uninstalling the plugin.
if ( \defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	if ( \function_exists( 'is_multisite' ) && is_multisite() ) {
		// number => 0 removes WP_Site_Query's default 100-site cap.
		$open_pdv_sites = get_sites(
			array(
				'fields' => 'ids',
				'number' => 0,
			)
		);

		foreach ( $open_pdv_sites as $open_pdv_site_id ) {
			switch_to_blog( (int) $open_pdv_site_id );
			open_pdv_uninstall_site();
			restore_current_blog();
		}
	} else {
		open_pdv_uninstall_site();
	}

	// Network-wide surfaces, once: user meta is a shared table, and the
	// object-cache flush is global.
	open_pdv_uninstall_network();
	wp_cache_flush();
}
