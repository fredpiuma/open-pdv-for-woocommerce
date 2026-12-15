<?php
/**
 * Open PDV Store Functions.
 *
 * Functions for store specific things.
 *
 * @package OpenPDV
 */

\defined( 'ABSPATH' ) || exit;

use OpenPDV\Abstracts\Store;

/*
 * Standard way of retrieving stores based on certain parameters.
 *
 * This function should be used for store retrieval so that we have a data agnostic
 * way to get a list of stores.
 *
 * @since 1.4.0
 *
 * @param  array $args Array of args.
 * @return array|stdClass Number of pages and an array of product objects if
 *                             paginate is true, or just an array of values.
 */
if ( ! \function_exists( 'open_pdv_get_stores' ) ) {
	/**
	 * Get stores based on certain parameters.
	 *
	 * @param array $args Array of args.
	 * @return array
	 */
	function open_pdv_get_stores( $args = array() ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedFunctionFound
		$store = new Store();

		$filtered = apply_filters( 'open_pdv_get_stores', array( $store ), $args );
		return apply_filters_deprecated( 'open_pdv_get_stores', array( $filtered, $args ), '2.0.0', 'open_pdv_get_stores' );
	}
}

/*
 * Main function for returning store.
 *
 * This function should only be called after 'init' action is finished, as there might be taxonomies that are getting
 * registered during the init action.
 *
 * @since 1.4.0
 *
 * @param mixed $the_store Post object or post ID of the product.
 * @param array $args      Optional lookup args.
 * @return Store|null|false
 */
if ( ! \function_exists( 'open_pdv_get_store' ) ) {
	/**
	 * Main function for returning store.
	 *
	 * @param mixed $the_store Post object or post ID of the product.
	 * @param array $args      Optional lookup args.
	 * @return Store|null|false
	 */
	function open_pdv_get_store( $the_store = false, array $args = array() ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedFunctionFound
		$store = new Store();

		$filtered = apply_filters( 'open_pdv_get_store', $store, $the_store, $args );
		return apply_filters_deprecated( 'open_pdv_get_store', array( $filtered, $the_store, $args ), '2.0.0', 'open_pdv_get_store' );
	}
}

/*
 * Helper to get the store name by ID.
 *
 * This function should only be called after 'init' action is finished, as there might be taxonomies that are getting
 * registered during the init action.
 *
 * @since 1.4.0
 *
 * @param mixed $the_store Post object or post ID of the product.
 * @param array $args      Optional lookup args.
 * @return Store|null|false
 */
if ( ! \function_exists( 'open_pdv_get_store_name' ) ) {
	/**
	 * Helper to get the store name by ID.
	 *
	 * @param mixed $the_store Post object or post ID of the product.
	 * @param array $args      Optional lookup args.
	 * @return string
	 */
	function open_pdv_get_store_name( $the_store = false, array $args = array() ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedFunctionFound
		$store = open_pdv_get_store( $the_store, $args );

		if ( ! \is_object( $store ) || ! \method_exists( $store, 'get_name' ) ) {
			return '';
		}

		return $store->get_name();
	}
}
