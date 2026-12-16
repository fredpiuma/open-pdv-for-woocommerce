<?php
/**
 * Grouped products (WPC Grouped Product and WPC Product Bundles) on the POS.
 *
 * The POS does not sell the group itself: it is hidden, and its components are served as
 * members of the group's categories, numbered so that one group's items stay together. Nothing changes in the online store or in the database
 * records of the products.
 *
 * @package OpenPDV
 */

namespace OpenPDV\Services;

use OpenPDV\Sync\Store_Scope;
use OpenPDV\Sync\Sync_Journal;
use WC_Product;
use WP_REST_Request;
use WP_REST_Response;

/**
 * Grouped products service.
 */
final class Grouped_Products {
	/**
	 * Stored index: group ids, and the categories each component inherits.
	 *
	 * The last written index is also the baseline of the next refresh, which is how the tills
	 * learn about components that joined or left a group.
	 */
	public const OPTION = 'open_pdv_grouped_products_index';

	/**
	 * Group product types. Each keeps its items in the `<type>_ids` meta.
	 */
	private const TYPES = array( 'woosg', 'woosb' );

	/**
	 * Components are served with `menu_order` from this value up. The POS app sorts them after
	 * all other products, in this order (`GROUPED_MENU_ORDER_BASE` in the app's sync-core).
	 */
	public const MENU_ORDER_BASE = 1000000000;

	/**
	 * Index computed in this request while the option does not exist yet.
	 *
	 * @var null|array{groups: int[], members: array<int, int[]>, order: array<int, int>}
	 */
	private static $computed = null;

	/**
	 * Whether a refresh is already scheduled for the end of this request.
	 *
	 * @var bool
	 */
	private static $scheduled = false;

	/**
	 * Register hooks.
	 */
	public static function register_hooks(): void {
		foreach ( array( 'woocommerce_new_product', 'woocommerce_update_product', 'trashed_post', 'untrashed_post', 'deleted_post' ) as $hook ) {
			add_action( $hook, array( __CLASS__, 'product_changed' ) );
		}
		add_action( 'delete_product_cat', array( __CLASS__, 'schedule_refresh' ) );

		// After the POS product augmentation at 10, which rebuilds the response data.
		add_filter( 'woocommerce_rest_prepare_product_object', array( __CLASS__, 'serve_component' ), 20, 2 );
		add_filter( 'woocommerce_rest_pre_insert_product_object', array( __CLASS__, 'restore_component' ), 20, 2 );
		add_filter( 'woocommerce_rest_product_object_query', array( __CLASS__, 'include_components_in_category_query' ), 20, 2 );

		// First load after install, or after an upgrade from an index without the order.
		$stored = get_option( self::OPTION );
		if ( ! isset( $stored['order'] ) ) {
			self::schedule_refresh();
		}
	}

	/**
	 * Ids of the published group products, which the POS does not serve.
	 *
	 * @return int[]
	 */
	public static function group_ids(): array {
		return self::index()['groups'];
	}

	/**
	 * Categories each component inherits from its groups, keyed by product id.
	 *
	 * @return array<int, int[]>
	 */
	public static function inherited_categories(): array {
		return self::index()['members'];
	}

	/**
	 * Schedule a refresh when a group (or a product that was one) changed.
	 *
	 * @param int $product_id Post id.
	 */
	public static function product_changed( $product_id ): void {
		$product_id = (int) $product_id;
		$index      = self::index();

		if (
			\in_array( $product_id, $index['groups'], true )
			|| ( 'product' === get_post_type( $product_id ) && has_term( self::types(), 'product_type', $product_id ) )
		) {
			self::schedule_refresh();
		}
	}

	/**
	 * Refresh once at the end of the request, after the group plugin has saved its items.
	 */
	public static function schedule_refresh(): void {
		if ( ! self::$scheduled ) {
			self::$scheduled = true;
			add_action( 'shutdown', array( __CLASS__, 'refresh' ), 5, 0 );
		}
	}

	/**
	 * Rebuild the index and tell the tills what changed.
	 */
	public static function refresh(): void {
		self::$scheduled = false;

		if ( ! taxonomy_exists( 'product_type' ) ) {
			return;
		}

		$before = self::stored();
		$before = null === $before ? array(
			'groups'  => array(),
			'members' => array(),
			'order'   => array(),
		) : $before;
		$after  = self::compute();

		update_option( self::OPTION, $after, true );
		self::$computed = null;

		$journal = new Sync_Journal();
		if ( ! $journal->table_available() ) {
			return;
		}

		foreach ( array_diff( $after['groups'], $before['groups'] ) as $id ) {
			$journal->record_post_deleted( (int) $id );
		}
		foreach ( array_diff( $before['groups'], $after['groups'] ) as $id ) {
			// A trashed or deleted group already has its own tombstone.
			if ( 'publish' === get_post_status( (int) $id ) ) {
				$journal->record_post_untrashed( (int) $id );
			}
		}

		$categories = array();
		$members    = array_keys( $before['members'] + $after['members'] );
		foreach ( $members as $id ) {
			if (
				( $before['members'][ $id ] ?? null ) !== ( $after['members'][ $id ] ?? null )
				|| ( $before['order'][ $id ] ?? null ) !== ( $after['order'][ $id ] ?? null )
			) {
				// The public hook for a change in what a record serves without a save.
				do_action( 'open_pdv_invalidate', 'product', $id );
				$categories = array_merge( $categories, $before['members'][ $id ] ?? array(), $after['members'][ $id ] ?? array() );
			}
		}

		// The tills keep each category's product count, which includes its subcategories.
		foreach ( $categories as $term_id ) {
			$categories = array_merge( $categories, get_ancestors( $term_id, 'product_cat', 'taxonomy' ) );
		}
		foreach ( array_unique( $categories ) as $term_id ) {
			do_action( 'open_pdv_invalidate', 'category', $term_id );
		}
	}

	/**
	 * Serve a component to the POS with its group's categories and its place in the group order.
	 *
	 * This filter feeds every POS read lane, the revision hash included, so they all agree.
	 *
	 * @param WP_REST_Response $response Response.
	 * @param WC_Product       $product  Product.
	 *
	 * @return WP_REST_Response
	 */
	public static function serve_component( $response, $product ) {
		if ( ! $response instanceof WP_REST_Response || ! $product instanceof WC_Product || ! self::is_pos_context() ) {
			return $response;
		}

		$index = self::index();
		$id    = $product->get_id();
		if ( ! isset( $index['members'][ $id ] ) ) {
			return $response;
		}

		$data = $response->get_data();
		if ( isset( $data['menu_order'], $index['order'][ $id ] ) ) {
			$data['menu_order'] = self::MENU_ORDER_BASE + $index['order'][ $id ];
		}
		if ( isset( $data['categories'] ) && \is_array( $data['categories'] ) ) {
			$present = array_map( 'intval', array_column( $data['categories'], 'id' ) );
			foreach ( array_diff( $index['members'][ $id ], $present ) as $term_id ) {
				$term = get_term( $term_id, 'product_cat' );
				if ( $term instanceof \WP_Term ) {
					$data['categories'][] = array(
						'id'   => $term->term_id,
						'name' => $term->name,
						'slug' => $term->slug,
					);
				}
			}
		}
		$response->set_data( $data );

		return $response;
	}

	/**
	 * Keep the served categories and order out of the database when the POS saves a component.
	 *
	 * @param mixed           $product Product about to be saved.
	 * @param WP_REST_Request $request Request.
	 *
	 * @return mixed
	 */
	public static function restore_component( $product, $request ) {
		if ( ! $product instanceof WC_Product || ! self::is_pos_context() ) {
			return $product;
		}

		if ( (int) $request->get_param( 'menu_order' ) >= self::MENU_ORDER_BASE ) {
			$product->set_menu_order( (int) get_post_field( 'menu_order', $product->get_id(), 'raw' ) );
		}

		$inherited = self::inherited_categories()[ $product->get_id() ] ?? array();
		if ( $request->has_param( 'categories' ) && array() !== $inherited ) {
			// Categories the product already has in the store stay.
			$native    = array_map( 'intval', wp_get_post_terms( $product->get_id(), 'product_cat', array( 'fields' => 'ids' ) ) );
			$borrowed  = array_diff( $inherited, $native );
			$submitted = array_map( 'intval', $product->get_category_ids( 'edit' ) );
			$product->set_category_ids( array_values( array_diff( $submitted, $borrowed ) ) );
		}

		return $product;
	}

	/**
	 * Make a POS `category` query return the components that inherit the category.
	 *
	 * @param array           $args    Query args.
	 * @param WP_REST_Request $request Request.
	 *
	 * @return array
	 */
	public static function include_components_in_category_query( $args, $request ) {
		// An id list, already parsed or still a comma separated string.
		$category = wp_parse_id_list( $request->get_param( 'category' ) ?? array() );
		$operator = (string) $request->get_param( 'category_operator' );
		if ( array() === $category || ! \in_array( $operator, array( '', 'in' ), true ) || ! self::is_pos_context() ) {
			return $args;
		}

		$wanted = $category;
		foreach ( $wanted as $term_id ) {
			$children = get_term_children( $term_id, 'product_cat' );
			$wanted   = array_merge( $wanted, is_wp_error( $children ) ? array() : $children );
		}

		$borrowers = array();
		foreach ( self::inherited_categories() as $product_id => $term_ids ) {
			if ( array() !== array_intersect( $term_ids, $wanted ) ) {
				$borrowers[] = (int) $product_id;
			}
		}
		if ( array() === $borrowers ) {
			return $args;
		}

		$native = get_posts(
			array(
				'post_type'        => 'product',
				'post_status'      => 'any',
				'fields'           => 'ids',
				'posts_per_page'   => -1,
				'suppress_filters' => true,
				'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
					array(
						'taxonomy' => 'product_cat',
						'field'    => 'term_id',
						'terms'    => $category,
					),
				),
			)
		);

		$ids = array_unique( array_merge( array_map( 'intval', $native ), $borrowers ) );
		// WP_Query ignores post__not_in when post__in is set, so apply both here.
		if ( ! empty( $args['post__in'] ) ) {
			$ids = array_intersect( $ids, array_map( 'intval', (array) $args['post__in'] ) );
		}
		$ids = array_diff( $ids, array_map( 'intval', (array) ( $args['post__not_in'] ?? array() ) ), self::group_ids() );

		$args['post__in'] = array() === $ids ? array( 0 ) : array_values( $ids );
		// WooCommerce adds its own category clause after this filter, from the request.
		$request->set_param( 'category', '' );

		return $args;
	}

	/**
	 * Whether the current read or write belongs to the POS.
	 */
	private static function is_pos_context(): bool {
		return Store_Scope::is_v2_lane() || open_pdv_request();
	}

	/**
	 * Group product types.
	 *
	 * @return string[]
	 */
	private static function types(): array {
		/**
		 * Filters the product types the POS replaces with their components.
		 *
		 * Each type must keep its items in the `<type>_ids` post meta.
		 *
		 * @hook open_pdv_group_product_types
		 *
		 * @param string[] $types Product type slugs.
		 */
		return array_values( array_filter( (array) apply_filters( 'open_pdv_group_product_types', self::TYPES ) ) );
	}

	/**
	 * The stored index, or one computed on the spot before the first refresh.
	 *
	 * @return array{groups: int[], members: array<int, int[]>, order: array<int, int>}
	 */
	private static function index(): array {
		$stored = self::stored();
		if ( null !== $stored ) {
			return $stored;
		}
		if ( ! taxonomy_exists( 'product_type' ) ) {
			return array(
				'groups'  => array(),
				'members' => array(),
				'order'   => array(),
			);
		}
		if ( null === self::$computed ) {
			self::$computed = self::compute();
		}

		return self::$computed;
	}

	/**
	 * Read the stored index.
	 *
	 * @return null|array{groups: int[], members: array<int, int[]>, order: array<int, int>}
	 */
	private static function stored(): ?array {
		$stored = get_option( self::OPTION );

		if ( ! \is_array( $stored ) || ! isset( $stored['groups'], $stored['members'] ) ) {
			return null;
		}

		// Version 1.1.0 stored no order.
		return $stored + array( 'order' => array() );
	}

	/**
	 * Read every published group and its items.
	 *
	 * @return array{groups: int[], members: array<int, int[]>, order: array<int, int>}
	 */
	private static function compute(): array {
		$types  = self::types();
		$groups = array();
		if ( array() !== $types ) {
			$groups = get_posts(
				array(
					'post_type'        => 'product',
					'post_status'      => 'publish',
					'fields'           => 'ids',
					'posts_per_page'   => -1,
					'orderby'          => 'ID',
					'order'            => 'ASC',
					'suppress_filters' => true,
					'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
						array(
							'taxonomy' => 'product_type',
							'field'    => 'slug',
							'terms'    => $types,
						),
					),
				)
			);
		}

		$groups  = array_map( 'intval', $groups );
		$members = array();
		$order   = array();
		foreach ( self::sort_by_name( $groups ) as $group_id ) {
			$categories = array_map( 'intval', wc_get_product_term_ids( $group_id, 'product_cat' ) );
			foreach ( $types as $type ) {
				if ( ! has_term( $type, 'product_type', $group_id ) ) {
					continue;
				}
				foreach ( self::item_ids( get_post_meta( $group_id, $type . '_ids', true ) ) as $item_id ) {
					// The POS lists parents: a variation brings its variable product.
					if ( 'product_variation' === get_post_type( $item_id ) ) {
						$item_id = (int) wp_get_post_parent_id( $item_id );
					}
					if ( 'product' === get_post_type( $item_id ) && ! \in_array( $item_id, $groups, true ) ) {
						// An item of several groups stays with the first one.
						$order[ $item_id ]   = $order[ $item_id ] ?? \count( $order );
						$members[ $item_id ] = array_merge( $members[ $item_id ] ?? array(), $categories );
					}
				}
			}
		}

		foreach ( $members as $id => $categories ) {
			$categories = array_values( array_unique( $categories ) );
			sort( $categories );
			$members[ $id ] = $categories;
		}

		return array(
			'groups'  => $groups,
			'members' => $members,
			'order'   => $order,
		);
	}

	/**
	 * Group ids in the order their items are listed: by name, ignoring case and accents.
	 *
	 * @param int[] $ids Group ids.
	 *
	 * @return int[]
	 */
	private static function sort_by_name( array $ids ): array {
		$names = array();
		foreach ( $ids as $id ) {
			$names[ $id ] = remove_accents( (string) get_post_field( 'post_title', $id, 'raw' ) );
		}
		// Stable sort: equal names keep the id order.
		uasort( $names, 'strnatcasecmp' );

		return array_keys( $names );
	}

	/**
	 * Product ids in a group's items meta.
	 *
	 * Current versions store `key => [ id, sku, qty ]` (text rows have no id); older ones
	 * store `id/qty,id/qty`.
	 *
	 * @param mixed $meta Meta value.
	 *
	 * @return int[]
	 */
	private static function item_ids( $meta ): array {
		if ( \is_array( $meta ) ) {
			$ids = array_map(
				static function ( $item ) {
					return \is_array( $item ) ? (int) ( $item['id'] ?? 0 ) : 0;
				},
				$meta
			);
		} else {
			$ids = array_map( 'intval', explode( ',', (string) $meta ) );
		}

		return array_values( array_unique( array_filter( $ids ) ) );
	}
}
