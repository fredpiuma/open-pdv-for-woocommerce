<?php
/**
 * Update to 1.8.13.
 *
 * Safely remove exact duplicate postmeta rows from POS-touched products and
 * variations. This repair keeps one row per exact
 * (post_id, meta_key, meta_value) tuple.
 *
 * @author   Paul Kilmurray <paul@kilbot.com>
 *
 * @see     https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce
 * @package OpenPDV
 */

namespace OpenPDV;

use OpenPDV\Services\Meta_Data_Repair;

$open_pdv_meta_repair_result = Meta_Data_Repair::remove_exact_duplicate_postmeta_rows(
	array(
		'dry_run'     => false,
		'batch_size'  => 500,
		'max_batches' => 400,
	)
);

if ( \function_exists( 'wc_get_logger' ) ) {
	$open_pdv_logger = wc_get_logger(); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- update script file scope.

	$open_pdv_logger->info( // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- update script file scope.
		sprintf(
			'Open PDV 1.8.13 migration: processed %1$d duplicate groups, deleted %2$d rows (errors: %3$d, batch_limit_hit: %4$s).',
			(int) $open_pdv_meta_repair_result['groups_processed'],
			(int) $open_pdv_meta_repair_result['rows_deleted'],
			(int) $open_pdv_meta_repair_result['errors'],
			$open_pdv_meta_repair_result['hit_batch_limit'] ? 'yes' : 'no'
		),
		array( 'source' => 'open-pdv-for-woocommerce' )
	);
}
