<?php
/**
 * Update to 1.8.12
 *
 * Remove duplicate postmeta rows on POS-touched posts.
 *
 * Since v1.4.0, the REST API response hooks called save_meta_data() on every
 * read request. On non-HPOS sites this triggered wp_update_post(), which fired
 * save_post — giving third-party plugins (Jetpack, Astra, Xero, etc.) an
 * opportunity to add duplicate meta rows via add_post_meta(). Over 2+ years
 * this accumulated thousands of junk rows per post on some stores.
 *
 * This migration keeps the most recent row (highest meta_id) for each
 * (post_id, meta_key) pair that has more than 20 identical entries, and
 * deletes the rest. Scoped to posts with _woocommerce_pos_uuid meta.
 *
 * @author   Paul Kilmurray <paul@kilbot.com>
 *
 * @see     https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce
 * @package OpenPDV
 */

namespace OpenPDV;

// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery
// phpcs:disable WordPress.DB.DirectDatabaseQuery.NoCaching
// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- Update script with file-scoped variables.

global $wpdb;

$open_pdv_deleted = $wpdb->query(
	"DELETE pm FROM {$wpdb->postmeta} pm
	INNER JOIN (
		SELECT post_id, meta_key, MAX(meta_id) AS keep_id
		FROM {$wpdb->postmeta}
		WHERE post_id IN (
			SELECT DISTINCT post_id FROM {$wpdb->postmeta}
			WHERE meta_key = '_woocommerce_pos_uuid'
		)
		GROUP BY post_id, meta_key
		HAVING COUNT(*) > 20
	) dups ON pm.post_id = dups.post_id
		AND pm.meta_key = dups.meta_key
		AND pm.meta_id != dups.keep_id"
);

if ( \function_exists( 'wc_get_logger' ) ) {
	$open_pdv_logger = wc_get_logger();
	if ( false === $open_pdv_deleted ) {
		$open_pdv_logger->error(
			'Open PDV 1.8.12 migration: database query failed when removing duplicate meta rows.',
			array( 'source' => 'open-pdv-for-woocommerce' )
		);
	} else {
		$open_pdv_logger->info(
			sprintf( 'Open PDV 1.8.12 migration: removed %d duplicate meta rows from POS-touched posts.', (int) $open_pdv_deleted ),
			array( 'source' => 'open-pdv-for-woocommerce' )
		);
	}
}

// phpcs:enable
