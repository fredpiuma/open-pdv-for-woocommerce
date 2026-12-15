<?php
/**
 * Update to 1.9.0.
 *
 * Clean up bloated open-pdv-for-woocommerce log files caused by i18n translation
 * download spam (thundering herd race condition on missing locales).
 *
 * @author   Paul Kilmurray <paul@kilbot.com>
 *
 * @see     https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce
 * @package OpenPDV
 */

namespace OpenPDV;

$open_pdv_log_dir = trailingslashit( wp_upload_dir()['basedir'] ) . 'wc-logs/'; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- update script file scope.

if ( ! is_dir( $open_pdv_log_dir ) ) {
	return;
}

$open_pdv_log_files = glob( $open_pdv_log_dir . 'open-pdv-for-woocommerce-*.log' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- update script file scope.

if ( empty( $open_pdv_log_files ) ) {
	return;
}

$open_pdv_deleted_count = 0; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- update script file scope.
foreach ( $open_pdv_log_files as $open_pdv_log_file ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- update script file scope.
	if ( wp_delete_file( $open_pdv_log_file ) || ! file_exists( $open_pdv_log_file ) ) {
		++$open_pdv_deleted_count;
	}
}

if ( \function_exists( 'wc_get_logger' ) && $open_pdv_deleted_count > 0 ) {
	$open_pdv_update_logger = wc_get_logger(); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- update script file scope.
	$open_pdv_update_logger->info(
		sprintf( 'Open PDV 1.9.0 migration: cleaned up %d POS log file(s) from i18n spam.', $open_pdv_deleted_count ),
		array( 'source' => 'open-pdv-for-woocommerce' )
	);
}
