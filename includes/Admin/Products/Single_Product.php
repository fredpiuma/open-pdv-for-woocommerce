<?php
/**
 * POS Product Admin Class
 * - pos only products.
 * - barcode field.
 *
 * @author   Paul Kilmurray <paul@kilbot.com.au>
 *
 * @see     https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce
 * @package OpenPDV
 */

namespace OpenPDV\Admin\Products;

use OpenPDV\Catalog_Visibility;
use OpenPDV\Services\Settings;
use WP_Post;

/**
 * Single_Product class for POS product admin functionality.
 */
class Single_Product {
	/**
	 * The barcode field key.
	 *
	 * @var string
	 */
	private $barcode_field;

	/**
	 * Visibility options for POS products.
	 *
	 * @var array
	 */
	private $options; // @phpstan-ignore property.onlyWritten

	/**
	 * Constructor.
	 */
	public function __construct() {
		$this->barcode_field = Settings::instance()->barcode_field();

		// visibility options.
		$this->options = array(
			''            => /* translators: Product POS visibility or barcode label in WooCommerce admin. */ __( 'POS & Online', 'open-pdv-for-woocommerce' ),
			'pos_only'    => /* translators: Product POS visibility or barcode label in WooCommerce admin. */ __( 'POS Only', 'open-pdv-for-woocommerce' ),
			'online_only' => /* translators: Product POS visibility or barcode label in WooCommerce admin. */ __( 'Online Only', 'open-pdv-for-woocommerce' ),
		);

		if ( $this->barcode_field && ! \in_array( $this->barcode_field, self::get_excluded_barcode_fields(), true ) ) {
			add_action( 'woocommerce_product_options_sku', array( $this, 'woocommerce_product_options_sku' ) );
			add_action( 'woocommerce_process_product_meta', array( $this, 'woocommerce_process_product_meta' ) );
			add_action( 'woocommerce_product_after_variable_attributes', array( $this, 'after_variable_attributes_barcode_field' ), 10, 3 );
			add_action( 'woocommerce_save_product_variation', array( $this, 'save_product_variation_barcode_field' ) );
		}

		if ( Settings::instance()->pos_only_products_enabled() ) {
			add_action( 'save_post', array( $this, 'save_post' ), 10, 2 );
			add_action( 'post_submitbox_misc_actions', array( $this, 'post_submitbox_misc_actions' ), 99 );
			add_action( 'woocommerce_product_after_variable_attributes', array( $this, 'after_variable_attributes_pos_only_products' ), 10, 3 );
			add_action( 'woocommerce_save_product_variation', array( $this, 'save_product_variation_pos_only_products' ) );
		}

	}

	/**
	 * Show barcode input.
	 */
	public function woocommerce_product_options_sku(): void {
		woocommerce_wp_text_input(
			array(
				'id'          => $this->barcode_field,
				'label'       => /* translators: Product POS visibility or barcode label in WooCommerce admin. */ __( 'POS Barcode', 'open-pdv-for-woocommerce' ),
				'desc_tip'    => 'true',
				'description' => __( 'Product barcode used at the point of sale', 'open-pdv-for-woocommerce' ),
			)
		);
	}

	/**
	 * Save barcode field on product meta.
	 *
	 * @param int $post_id The post ID.
	 */
	public function woocommerce_process_product_meta( $post_id ): void {
		if ( isset( $_POST[ $this->barcode_field ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Nonce verified by WooCommerce.
			update_post_meta( $post_id, $this->barcode_field, sanitize_text_field( wp_unslash( $_POST[ $this->barcode_field ] ) ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Nonce verified by WooCommerce.
		}
	}

	/**
	 * Add barcode field to variable product attributes.
	 *
	 * @param int     $loop           Position in the loop.
	 * @param array   $variation_data Variation data.
	 * @param WP_Post $variation      Post data.
	 */
	public function after_variable_attributes_barcode_field( $loop, $variation_data, $variation ): void {
		$value = get_post_meta( $variation->ID, $this->barcode_field, true );
		if ( ! $value ) {
			$value = '';
		}
		include 'templates/variation-metabox-pos-barcode.php';
	}

	/**
	 * Save barcode field for a product variation.
	 *
	 * @param int $variation_id The variation ID.
	 */
	public function save_product_variation_barcode_field( $variation_id ): void {
		if ( isset( $_POST['variable_pos_barcode'][ $variation_id ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Nonce verified by WooCommerce.
			update_post_meta( $variation_id, $this->barcode_field, sanitize_text_field( wp_unslash( $_POST['variable_pos_barcode'][ $variation_id ] ) ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Nonce verified by WooCommerce.
		}
	}

	/**
	 * Save POS visibility on post save.
	 *
	 * @param int      $post_id The post ID.
	 * @param \WP_Post $post    The post object.
	 */
	public function save_post( $post_id, $post ): void {
		// If this is an autosave, our form has not been submitted, so we don't want to do anything.
		if ( \defined( 'DOING_AUTOSAVE' ) && \DOING_AUTOSAVE ) { // @phpstan-ignore-line
			return;
		}

		// Don't save revisions and autosaves.
		if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
			return;
		}

		// Make sure the current user has permission to edit the post.
		if ( ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}

		// Get the product and save.
		$valid_options = array( 'pos_only', 'online_only', '' );

		if ( isset( $_POST['_pos_visibility'] ) && \in_array( $_POST['_pos_visibility'], $valid_options, true ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Nonce verified by WordPress save_post.
			$settings_instance = Settings::instance();
			$args              = array(
				'post_type'  => 'products',
				'visibility' => sanitize_text_field( wp_unslash( $_POST['_pos_visibility'] ) ), // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Nonce verified by WordPress save_post.
				'ids'        => array( $post_id ),
			);
			$settings_instance->update_visibility_settings( $args );
		}
	}

	/**
	 * Add visibility option to the Product edit page.
	 */
	public function post_submitbox_misc_actions(): void {
		global $post;

		if ( 'product' != $post->post_type ) {
			return;
		}

		$selected          = '';
		$settings_instance = Settings::instance();
		$pos_only          = $settings_instance->is_product_pos_only( $post->ID );
		$online_only       = $settings_instance->is_product_online_only( $post->ID );

		// Set $selected based on the visibility status.
		if ( $pos_only ) {
			$selected = 'pos_only';
		} elseif ( $online_only ) {
			$selected = 'online_only';
		}

		if ( ! $selected ) {
			$selected = '';
			if ( 'add' == get_current_screen()->action ) {
				$selected = apply_filters( 'open_pdv_default_product_visibility', '', $post );
				$selected = apply_filters_deprecated( 'open_pdv_default_product_visibility', array( $selected, $post ), '2.0.0', 'open_pdv_default_product_visibility' );
			}
		}

		// What the catalog visibility goes back to when the product leaves POS
		// Only (#1862); the template shows it once POS Only is deselected.
		$visibility_options   = wc_get_product_visibility_options();
		$prior_catalog        = get_post_meta( $post->ID, Catalog_Visibility::PRIOR_META, true );
		$prior_catalog_label  = $visibility_options[ \is_string( $prior_catalog ) && isset( $visibility_options[ $prior_catalog ] ) ? $prior_catalog : 'visible' ];

		$product              = wc_get_product( $post->ID );
		$forced_catalog       = $product ? ( new Catalog_Visibility() )->forced_visibility( $product ) : null;
		$forced_catalog_label = null === $forced_catalog ? null : $visibility_options[ $forced_catalog ];

		include 'templates/post-metabox-visibility-select.php';
	}

	/**
	 * Add POS visibility select to variable product attributes.
	 *
	 * @param int     $loop           Position in the loop.
	 * @param array   $variation_data Variation data.
	 * @param WP_Post $variation      Post data.
	 */
	public function after_variable_attributes_pos_only_products( $loop, $variation_data, $variation ): void {
		$selected          = '';
		$settings_instance = Settings::instance();
		$pos_only          = $settings_instance->is_variation_pos_only( $variation->ID );
		$online_only       = $settings_instance->is_variation_online_only( $variation->ID );

		// Set $selected based on the visibility status.
		if ( $pos_only ) {
			$selected = 'pos_only';
		} elseif ( $online_only ) {
			$selected = 'online_only';
		}

		include 'templates/variation-metabox-visibility-select.php';
	}

	/**
	 * Save POS visibility for a product variation.
	 *
	 * @param int $variation_id The variation ID.
	 */
	public function save_product_variation_pos_only_products( $variation_id ): void {
		$valid_options = array( 'pos_only', 'online_only', '' );

		if ( isset( $_POST['variable_pos_visibility'][ $variation_id ] ) && \in_array( $_POST['variable_pos_visibility'][ $variation_id ], $valid_options, true ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Nonce verified by WooCommerce.
			$settings_instance = Settings::instance();
			$args              = array(
				'post_type'  => 'variations',
				'visibility' => sanitize_text_field( wp_unslash( $_POST['variable_pos_visibility'][ $variation_id ] ) ), // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Nonce verified by WooCommerce.
				'ids'        => array( $variation_id ),
			);
			$settings_instance->update_visibility_settings( $args );
		}
	}

	/**
	 * Get the list of barcode fields that should be excluded from custom barcode field functionality.
	 *
	 * These fields are built-in WooCommerce or plugin fields that don't need custom barcode input.
	 *
	 * @return array Array of excluded barcode field keys.
	 */
	public static function get_excluded_barcode_fields(): array {
		$excluded_fields = array(
			'_sku',                 // default WooCommerce SKU field.
			'_global_unique_id',    // default WooCommerce GTIN, UPC, EAN, or ISBN.
			'_alg_ean',             // https://wpfactory.com/item/ean-barcodes-woocommerce/.
		);

		/*
		 * Filter the list of barcode fields that should be excluded from custom barcode field functionality.
		 *
		 * @param array $excluded_fields Array of field keys to exclude from custom barcode input.
		 */
		$filtered = apply_filters( 'open_pdv_excluded_custom_barcode_fields', $excluded_fields );
		return apply_filters_deprecated( 'open_pdv_excluded_custom_barcode_fields', array( $filtered ), '2.0.0', 'open_pdv_excluded_custom_barcode_fields' );
	}
}
