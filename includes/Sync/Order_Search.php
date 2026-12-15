<?php
/**
 * Shared order search SQL filters.
 *
 * @package OpenPDV\Sync
 */

namespace OpenPDV\Sync;

/**
 * Builds the POS order search for both WooCommerce storage engines.
 *
 * Malformed UTF-8 deliberately matches zero rows (1=0) on both storage dialects;
 * unlike the former search body, it never becomes an unconstrained order query.
 */
final class Order_Search {
	/** The wc_order_addresses columns a declaration may name; any other entry is ignored. */
	private const ADDRESS_COLUMNS = array( 'first_name', 'last_name', 'company', 'address_1', 'address_2', 'city', 'state', 'postcode', 'country', 'email', 'phone' );

	/**
	 * Split a search string into at most ten whitespace-separated terms.
	 *
	 * Unicode-aware: a pasted non-breaking space (U+00A0) separates terms like a
	 * space does, and an all-whitespace string yields no terms. Malformed UTF-8
	 * makes preg_split() return false, which also yields no terms.
	 *
	 * @param string $search Search text.
	 * @param array  $rule   Declared search carriers and cap.
	 * @return string[]
	 */
	public static function terms( string $search, array $rule ): array {
		return array_slice( Collection_Rules::search_terms( $search ), 0, $rule['term_cap'] );
	}
	/**
	 * Build an HPOS where fragment with AND-across-terms semantics.
	 *
	 * @param string $search Search text.
	 * @param array  $tables Orders and address table names, with an optional meta entry.
	 * @param array  $rule   Declared search carriers and cap.
	 * @return string
	 */
	public static function hpos_where( string $search, array $tables, array $rule ): string {
		global $wpdb;
		$conditions = array();
		$orders     = $tables['orders'];
		$addresses  = $tables['addresses'];
		$meta = $tables['meta'] ?? "{$wpdb->prefix}wc_orders_meta";
		$columns = array_values( array_filter( $rule['hpos']['addresses'], static fn( $column ) => \is_string( $column ) && \in_array( $column, self::ADDRESS_COLUMNS, true ) ) );
		$fields = empty( $columns ) ? '1 = 0' : implode( ' LIKE %s OR ', $columns ) . ' LIKE %s';
		$keys = array_values( array_unique( array_filter( array_merge( $rule['posts']['meta'], $rule['number_meta'] ), 'is_string' ) ) );
		$meta_in = empty( $keys ) ? 'NULL' : implode( ', ', array_fill( 0, \count( $keys ), '%s' ) );
		$items = self::line_items_where( "`{$orders}`.id", $rule );
		foreach ( self::terms( $search, $rule ) as $term ) {
			$like = '%' . $wpdb->esc_like( $term ) . '%';
			$id   = ctype_digit( $term ) ? "`{$orders}`.id = %d OR " : '';
			$args = array_fill( 0, 1 + \count( $columns ), $like );
			if ( '' !== $id ) {
				array_unshift( $args, (int) $term );
			}
			$phone = '';
			$digits = self::phone_digits( $term );
			if ( '' !== $digits ) {
				$phone = ' OR ' . self::phone_digits_expression( 'phone' ) . ' LIKE %s';
				$args[] = '%' . $digits . '%';
			}
			$args = array_merge( $args, $keys );
			array_push( $args, $like, $like, $like, $like, $like );
			// phpcs:disable WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- Table names come from WooCommerce, columns are allowlisted; meta keys are passed to prepare().
			$conditions[] = $wpdb->prepare(
				"( {$id}`{$orders}`.billing_email LIKE %s OR `{$orders}`.id IN (
					SELECT order_id FROM `{$addresses}` WHERE address_type IN ('billing','shipping')
					AND ( {$fields}{$phone} )
				) OR EXISTS (
					SELECT 1 FROM `{$meta}` AS open_pdv_order_meta
					WHERE open_pdv_order_meta.order_id = `{$orders}`.id AND open_pdv_order_meta.meta_key IN ( {$meta_in} ) AND open_pdv_order_meta.meta_value LIKE %s
				) OR {$items} )",
				$args
			);
			// phpcs:enable WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		}
		return false === preg_match( '//u', $search ) ? '1=0' : implode( ' AND ', $conditions );
	}
	/**
	 * Build a legacy posts where fragment with AND-across-terms semantics.
	 *
	 * @param string $search Search text.
	 * @param array  $rule   Declared search carriers and cap.
	 * @return string
	 */
	public static function posts_where( string $search, array $rule ): string {
		global $wpdb;
		$conditions = array();
		$keys = array_values( array_unique( array_filter( array_merge( $rule['posts']['meta'], $rule['number_meta'] ), 'is_string' ) ) );
		$meta_in = empty( $keys ) ? 'NULL' : implode( ', ', array_fill( 0, \count( $keys ), '%s' ) );
		$items = self::line_items_where( "{$wpdb->posts}.ID", $rule );
		foreach ( self::terms( $search, $rule ) as $term ) {
			$like = '%' . $wpdb->esc_like( $term ) . '%';
			$id   = ctype_digit( $term ) ? "{$wpdb->posts}.ID = %d OR " : '';
			$args = array_merge( '' === $id ? array() : array( (int) $term ), $keys, array( $like ) );
			$phone = '';
			$digits = self::phone_digits( $term );
			if ( '' !== $digits ) {
				$phone = " OR ( open_pdv_order_search_meta.meta_key IN ('_billing_phone','_shipping_phone') AND " . self::phone_digits_expression( 'open_pdv_order_search_meta.meta_value' ) . ' LIKE %s )';
				$args[] = '%' . $digits . '%';
			}
			array_push( $args, $like, $like, $like, $like );
			// phpcs:disable WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- Table names come from $wpdb; meta keys are passed to prepare().
			$conditions[] = $wpdb->prepare(
				"( {$id}EXISTS (
					SELECT 1 FROM {$wpdb->postmeta} AS open_pdv_order_search_meta WHERE open_pdv_order_search_meta.post_id = {$wpdb->posts}.ID AND open_pdv_order_search_meta.meta_key IN ( {$meta_in} ) AND ( open_pdv_order_search_meta.meta_value LIKE %s{$phone} )
				) OR {$items} )",
				$args
			);
			// phpcs:enable WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		}
		return false === preg_match( '//u', $search ) ? '1=0' : implode( ' AND ', $conditions );
	}

	/**
	 * Build shared line-item arms: one LIKE placeholder for the name and three for the SKU.
	 * The SKU arm matches a variation by its own SKU, or its parent's when it has none, and a simple product by its own SKU.
	 *
	 * @param string $order_id Trusted outer order ID column.
	 * @param array  $rule     Declared search fields.
	 * @return string
	 */
	private static function line_items_where( string $order_id, array $rule ): string {
		global $wpdb;
		return "EXISTS (
			SELECT 1 FROM {$wpdb->prefix}woocommerce_order_items AS open_pdv_item
			WHERE open_pdv_item.order_id = {$order_id} AND open_pdv_item.order_item_type = 'line_item' AND open_pdv_item.order_item_name LIKE %s
		) OR {$order_id} IN ( SELECT open_pdv_sku_order.order_id FROM (
			SELECT DISTINCT open_pdv_item.order_id FROM {$wpdb->prefix}woocommerce_order_itemmeta AS open_pdv_ref
			INNER JOIN (
				SELECT '_product_id' AS ref_key, open_pdv_sku.product_id FROM {$wpdb->prefix}wc_product_meta_lookup AS open_pdv_sku
				INNER JOIN {$wpdb->posts} AS open_pdv_product ON open_pdv_product.ID = open_pdv_sku.product_id AND open_pdv_product.post_type = 'product'
				WHERE open_pdv_sku.sku LIKE %s AND NOT EXISTS ( SELECT 1 FROM {$wpdb->posts} AS open_pdv_kid WHERE open_pdv_kid.post_parent = open_pdv_sku.product_id AND open_pdv_kid.post_type = 'product_variation' )
				UNION ALL
				SELECT '_variation_id', open_pdv_sku.product_id FROM {$wpdb->prefix}wc_product_meta_lookup AS open_pdv_sku
				INNER JOIN {$wpdb->posts} AS open_pdv_child ON open_pdv_child.ID = open_pdv_sku.product_id AND open_pdv_child.post_type = 'product_variation'
				WHERE open_pdv_sku.sku LIKE %s
				UNION ALL
				SELECT '_variation_id', open_pdv_child.ID FROM {$wpdb->posts} AS open_pdv_child
				INNER JOIN {$wpdb->prefix}wc_product_meta_lookup AS open_pdv_parent ON open_pdv_parent.product_id = open_pdv_child.post_parent
				LEFT JOIN {$wpdb->prefix}wc_product_meta_lookup AS open_pdv_own ON open_pdv_own.product_id = open_pdv_child.ID
				WHERE open_pdv_child.post_type = 'product_variation' AND COALESCE( open_pdv_own.sku, '' ) = '' AND open_pdv_parent.sku LIKE %s
			) AS open_pdv_match ON open_pdv_match.ref_key = open_pdv_ref.meta_key AND open_pdv_match.product_id = open_pdv_ref.meta_value
			INNER JOIN {$wpdb->prefix}woocommerce_order_items AS open_pdv_item ON open_pdv_item.order_item_id = open_pdv_ref.order_item_id AND open_pdv_item.order_item_type = 'line_item'
			WHERE open_pdv_ref.meta_key IN ( '_product_id', '_variation_id' )
		) AS open_pdv_sku_order )";
	}

	/**
	 * The digits of a phone-fragment search term, or '' when the term is not one.
	 *
	 * A term with at least one digit and no letters is a phone fragment: it is compared
	 * against stored phones with their punctuation stripped (see phone_digits_expression()),
	 * so `0412` finds `(04) 1234 5678`. The POS client applies the same digits-only rule.
	 * Malformed UTF-8 is never a phone fragment.
	 *
	 * @param string $term One search term.
	 * @return string
	 */
	public static function phone_digits( string $term ): string {
		$digits = (string) preg_replace( '/\D+/', '', $term );

		return '' !== $digits && 0 === preg_match( '/\p{L}/u', $term ) ? $digits : '';
	}

	/**
	 * Strip the same phone punctuation in both storage dialects.
	 *
	 * @param string $column Trusted phone value column.
	 * @return string
	 */
	public static function phone_digits_expression( string $column ): string {
		foreach ( array( ' ', '-', '(', ')', '+', '.' ) as $character ) {
			$column = "REPLACE({$column}, '{$character}', '')";
		}
		return $column;
	}
}
