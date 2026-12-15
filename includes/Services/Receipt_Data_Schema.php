<?php
/**
 * Receipt data schema constants.
 *
 * @package OpenPDV\Services
 */

namespace OpenPDV\Services;

use OpenPDV\Logger;

/**
 * Receipt_Data_Schema class.
 */
class Receipt_Data_Schema {
	/**
	 * Top-level keys required in a receipt payload.
	 *
	 * `presentation_hints` is required but internal: builders use it for
	 * formatting inputs such as locale, timezone, currency placement, and
	 * decimal separators. Template-facing mode signals belong in subject
	 * sections like `tax` when they are data-derived, not freely choosable by
	 * the template author, and required for logicless template branching.
	 */
	const REQUIRED_KEYS = array(
		'order',
		'store',
		// `software` and `register` (schema 1.4) are deliberately NOT required:
		// stored 1.3 snapshots have neither, and they must keep validating.
		'cashier',
		'customer',
		'lines',
		'fees',
		'shipping',
		'discounts',
		'totals',
		'tax',
		'tax_summary',
		'has_tax_summary',
		'payments',
		'refunds',
		'fiscal',
		'presentation_hints',
		'i18n',
	);

	/**
	 * Receipt data schema contract version.
	 */
	const SCHEMA_VERSION = '1.4.0';

	/**
	 * Money keys that must be present in totals.
	 */
	const TOTAL_MONEY_KEYS = array(
		'subtotal',
		'subtotal_incl',
		'subtotal_excl',
		'discount_total',
		'discount_total_incl',
		'discount_total_excl',
		'sale_savings_total',
		'sale_savings_total_incl',
		'sale_savings_total_excl',
		'total_saved',
		'total_saved_incl',
		'total_saved_excl',
		'tax_total',
		'total',
		'total_incl',
		'total_excl',
		'paid_total',
		'change_total',
		'refund_total',
		'net_total',
	);

	/**
	 * Money fields where a zero value should remain numeric 0 (Mustache-falsy)
	 * so that section guards like {{#change}}...{{/change}} treat them as empty.
	 *
	 * All other money fields are always formatted to a currency string,
	 * including when their value is zero (e.g. "$0.00").
	 */
	const ZERO_FALSY_MONEY_FIELDS = array(
		'change',
		'tendered',
		'discounts',
		'discounts_incl',
		'discounts_excl',
		'unit_savings',
		'unit_savings_incl',
		'unit_savings_excl',
		'line_savings',
		'line_savings_incl',
		'line_savings_excl',
		'change_total',
		'discount_total',
		'discount_total_incl',
		'discount_total_excl',
		'sale_savings_total',
		'sale_savings_total_incl',
		'sale_savings_total_excl',
		'total_saved',
		'total_saved_incl',
		'total_saved_excl',
		'refund_total',
		'total_refunded',
	);

	/**
	 * Field names (terminal key segment) that represent money values.
	 *
	 * Used by the logicless renderer to auto-format currency output.
	 * Matched against the last segment of dot-path keys during substitution.
	 */
	const MONEY_FIELDS = array(
		// Line items (display).
		'regular_price',
		'selling_price',
		'unit_savings',
		'line_regular_total',
		'line_selling_total',
		'line_savings',
		'unit_subtotal',
		'unit_price',
		'line_subtotal',
		'discounts',
		'line_total',
		// Line items (explicit incl/excl).
		'unit_subtotal_incl',
		'unit_subtotal_excl',
		'unit_price_incl',
		'unit_price_excl',
		'line_subtotal_incl',
		'line_subtotal_excl',
		'discounts_incl',
		'discounts_excl',
		'line_total_incl',
		'line_total_excl',
		'regular_price_incl',
		'regular_price_excl',
		'selling_price_incl',
		'selling_price_excl',
		'unit_savings_incl',
		'unit_savings_excl',
		'line_regular_total_incl',
		'line_regular_total_excl',
		'line_selling_total_incl',
		'line_selling_total_excl',
		'line_savings_incl',
		'line_savings_excl',
		// Shared by fees / shipping / discounts arrays AND by totals — same key
		// names appear in both contexts; listing once is enough since the
		// `array_flip` lookup uses values as keys.
		'total',
		'total_incl',
		'total_excl',
		// Totals (display + explicit incl/excl).
		'subtotal',
		'subtotal_incl',
		'subtotal_excl',
		'discount_total',
		'discount_total_incl',
		'discount_total_excl',
		'sale_savings_total',
		'sale_savings_total_incl',
		'sale_savings_total_excl',
		'total_saved',
		'total_saved_incl',
		'total_saved_excl',
		'tax_total',
		'paid_total',
		'change_total',
		'refund_total',
		'net_total',
		// Per-line refund.
		'total_refunded',
		// Refund-level totals.
		'shipping_total',
		'shipping_tax',
		// Tax summary.
		'taxable_amount_excl',
		'tax_amount',
		'taxable_amount_incl',
		// Payments.
		'amount',
		'tendered',
		'change',
	);

	/**
	 * Get the field tree for the template editor field picker.
	 *
	 * Returns a structured array describing template-picker sections and fields
	 * from the receipt_data contract. Used by the JS field picker sidebar.
	 * Internal sections (e.g. presentation_hints) are intentionally excluded.
	 *
	 * @param string $type Template type. Display adds ledger and payment fields.
	 *
	 * @return array<string, array{label: string, is_array?: bool, fields: array<string, array{type: string, label: string}>}>
	 */
	public static function get_field_tree( string $type = 'receipt' ): array {
		$tree = array(
			'order'       => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Order', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'id'           => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Order ID', 'open-pdv-for-woocommerce' ),
					),
					'number'       => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Order Number', 'open-pdv-for-woocommerce' ),
					),
					'currency'     => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Currency', 'open-pdv-for-woocommerce' ),
					),
					'customer_note' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Customer Note', 'open-pdv-for-woocommerce' ),
					),
					'wc_status'    => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'WC Status', 'open-pdv-for-woocommerce' ),
					),
					'status_label' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Status Label', 'open-pdv-for-woocommerce' ),
					),
					'created_via'  => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Created Via', 'open-pdv-for-woocommerce' ),
					),
					'needs_payment' => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Needs Payment', 'open-pdv-for-woocommerce' ),
					),
					'payment_url'  => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Payment URL', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'order.created' => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Order Created', 'open-pdv-for-woocommerce' ),
				'fields' => self::get_date_field_tree_fields(),
			),
			'order.paid' => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Order Paid', 'open-pdv-for-woocommerce' ),
				'fields' => self::get_date_field_tree_fields(),
			),
			'order.completed' => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Order Completed', 'open-pdv-for-woocommerce' ),
				'fields' => self::get_date_field_tree_fields(),
			),
			'order.printed' => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Receipt Printed', 'open-pdv-for-woocommerce' ),
				'fields' => self::get_date_field_tree_fields(),
			),
			'store'       => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Store', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'id'                      => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Store ID', 'open-pdv-for-woocommerce' ),
					),
					'name'                    => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Store Name', 'open-pdv-for-woocommerce' ),
					),
					'address_lines'           => array(
						'type'  => 'string[]',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Address Lines', 'open-pdv-for-woocommerce' ),
					),
					'phone'                   => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Phone', 'open-pdv-for-woocommerce' ),
					),
					'email'                   => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Email', 'open-pdv-for-woocommerce' ),
					),
					'logo'                    => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Logo URL', 'open-pdv-for-woocommerce' ),
					),
					'opening_hours'           => array(
						'type'     => 'string',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Opening Hours', 'open-pdv-for-woocommerce' ),
					),
					'opening_hours_vertical' => array(
						'type'     => 'string',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Opening Hours (Vertical)', 'open-pdv-for-woocommerce' ),
					),
					'opening_hours_inline'   => array(
						'type'     => 'string',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Opening Hours (Inline)', 'open-pdv-for-woocommerce' ),
					),
					'opening_hours_notes'    => array(
						'type'     => 'string',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Opening Hours Notes', 'open-pdv-for-woocommerce' ),
					),
					'personal_notes'          => array(
						'type'     => 'string',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Personal Notes', 'open-pdv-for-woocommerce' ),
					),
					'policies_and_conditions' => array(
						'type'     => 'string',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Policies & Conditions', 'open-pdv-for-woocommerce' ),
					),
					'footer_imprint'          => array(
						'type'     => 'string',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Footer Imprint', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'cashier'     => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Cashier', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'id'   => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Cashier ID', 'open-pdv-for-woocommerce' ),
					),
					'name' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Cashier Name', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'customer'    => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Customer', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'id'               => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Customer ID', 'open-pdv-for-woocommerce' ),
					),
					'name'             => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Customer Name', 'open-pdv-for-woocommerce' ),
					),
					'first_name'       => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __(
							'Customer First Name',
							'open-pdv-for-woocommerce'
						),
					),
					'billing_address'  => array(
						'type'  => 'object',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Billing Address', 'open-pdv-for-woocommerce' ),
					),
					'shipping_address' => array(
						'type'  => 'object',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Shipping Address', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'customer.tax_ids' => array(
				'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Customer Tax IDs', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'type'    => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Type', 'open-pdv-for-woocommerce' ),
					),
					'value'   => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Value', 'open-pdv-for-woocommerce' ),
					),
					'country' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Country', 'open-pdv-for-woocommerce' ),
					),
					'label'   => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Label', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'store.tax_ids' => array(
				'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Store Tax IDs', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'type'    => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Type', 'open-pdv-for-woocommerce' ),
					),
					'value'   => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Value', 'open-pdv-for-woocommerce' ),
					),
					'country' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Country', 'open-pdv-for-woocommerce' ),
					),
					'label'   => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Label', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'store.address' => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Store Address', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'address_1' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Address line 1', 'open-pdv-for-woocommerce' ),
					),
					'address_2' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Address line 2', 'open-pdv-for-woocommerce' ),
					),
					'city'      => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'City', 'open-pdv-for-woocommerce' ),
					),
					'state'     => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'State / Region', 'open-pdv-for-woocommerce' ),
					),
					'postcode'  => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Postcode', 'open-pdv-for-woocommerce' ),
					),
					'country'   => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Country', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'lines'       => array(
				'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Line Items', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'key'                => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Item Key', 'open-pdv-for-woocommerce' ),
					),
					'sku'                => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'SKU', 'open-pdv-for-woocommerce' ),
					),
					'name'               => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Product Name', 'open-pdv-for-woocommerce' ),
					),
					'qty'                => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Quantity', 'open-pdv-for-woocommerce' ),
					),
					'qty_refunded'       => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Quantity Refunded', 'open-pdv-for-woocommerce' ),
					),
					'regular_price'      => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Regular price per item', 'open-pdv-for-woocommerce' ),
					),
					'regular_price_incl' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Regular price per item (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'regular_price_excl' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Regular price per item (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'selling_price'      => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Selling price per item, before coupons', 'open-pdv-for-woocommerce' ),
					),
					'selling_price_incl' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Selling price per item, before coupons (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'selling_price_excl' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Selling price per item, before coupons (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'unit_savings'       => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Savings per item', 'open-pdv-for-woocommerce' ),
					),
					'unit_savings_incl'  => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Savings per item (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'unit_savings_excl'  => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Savings per item (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'line_regular_total' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Regular-price total', 'open-pdv-for-woocommerce' ),
					),
					'line_regular_total_incl' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Regular-price total (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'line_regular_total_excl' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Regular-price total (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'line_selling_total' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Selling-price total, before coupons', 'open-pdv-for-woocommerce' ),
					),
					'line_selling_total_incl' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Selling-price total, before coupons (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'line_selling_total_excl' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Selling-price total, before coupons (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'line_savings'       => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Total savings for this item', 'open-pdv-for-woocommerce' ),
					),
					'line_savings_incl'  => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Total savings for this item (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'line_savings_excl'  => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Total savings for this item (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'savings_in_discounts' => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Savings already included in WooCommerce discounts', 'open-pdv-for-woocommerce' ),
					),
					'unit_subtotal'      => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Unit Subtotal', 'open-pdv-for-woocommerce' ),
					),
					'unit_subtotal_incl' => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Unit Subtotal (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'unit_subtotal_excl' => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Unit Subtotal (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'unit_price'         => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Unit Price', 'open-pdv-for-woocommerce' ),
					),
					'unit_price_incl'    => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Unit Price (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'unit_price_excl'    => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Unit Price (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'line_subtotal'      => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Subtotal', 'open-pdv-for-woocommerce' ),
					),
					'line_subtotal_incl' => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Subtotal (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'line_subtotal_excl' => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Subtotal (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'discounts'          => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Discounts', 'open-pdv-for-woocommerce' ),
					),
					'discounts_incl'     => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Discounts (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'discounts_excl'     => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Discounts (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'line_total'         => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Line Total', 'open-pdv-for-woocommerce' ),
					),
					'line_total_incl'    => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Line Total (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'line_total_excl'    => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Line Total (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'total_refunded'     => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total Refunded', 'open-pdv-for-woocommerce' ),
					),
					'taxes'              => array(
						'type'  => 'array',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Line Taxes', 'open-pdv-for-woocommerce' ),
					),
					'meta'               => array(
						'type'  => 'array',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Item Meta', 'open-pdv-for-woocommerce' ),
					),
					'attributes'         => array(
						'type'  => 'array',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Product Attributes', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'fees'        => array(
				'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Fees', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'label'      => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Fee Label', 'open-pdv-for-woocommerce' ),
					),
					'total'      => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total', 'open-pdv-for-woocommerce' ),
					),
					'total_incl' => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'total_excl' => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'taxes'      => array(
						'type'  => 'array',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Fee Taxes', 'open-pdv-for-woocommerce' ),
					),
					'meta'       => array(
						'type'  => 'array',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Fee Meta', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'shipping'    => array(
				'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Shipping', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'label'      => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Shipping Label', 'open-pdv-for-woocommerce' ),
					),
					'method_id'  => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Shipping Method ID', 'open-pdv-for-woocommerce' ),
					),
					'total'      => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total', 'open-pdv-for-woocommerce' ),
					),
					'total_incl' => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'total_excl' => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'taxes'      => array(
						'type'  => 'array',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Shipping Taxes', 'open-pdv-for-woocommerce' ),
					),
					'meta'       => array(
						'type'  => 'array',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Shipping Meta', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'discounts'   => array(
				'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Discounts', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'label'         => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Discount Label', 'open-pdv-for-woocommerce' ),
					),
					'code'          => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Coupon Code', 'open-pdv-for-woocommerce' ),
					),
					'discount_type' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Coupon Type', 'open-pdv-for-woocommerce' ),
					),
					'total'         => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total', 'open-pdv-for-woocommerce' ),
					),
					'total_incl'    => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'total_excl'    => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total (excl tax)', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'totals'      => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Totals', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'subtotal'                => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Subtotal', 'open-pdv-for-woocommerce' ),
					),
					'subtotal_incl'           => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Subtotal (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'subtotal_excl'           => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Subtotal (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'discount_total'          => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Discount Total', 'open-pdv-for-woocommerce' ),
					),
					'discount_total_incl'     => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Discount Total (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'discount_total_excl'     => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Discount Total (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'sale_savings_total'      => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Sale Savings Total', 'open-pdv-for-woocommerce' ),
					),
					'sale_savings_total_incl' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Sale Savings Total (incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'sale_savings_total_excl' => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Sale Savings Total (excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'total_saved'             => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Total Saved (sale savings + discounts)', 'open-pdv-for-woocommerce' ),
					),
					'total_saved_incl'        => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Total Saved (sale savings + discounts, incl tax)', 'open-pdv-for-woocommerce' ),
					),
					'total_saved_excl'        => array(
						'type'     => 'money',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Total Saved (sale savings + discounts, excl tax)', 'open-pdv-for-woocommerce' ),
					),
					'total_saved_complete'    => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total Saved Is Complete', 'open-pdv-for-woocommerce' ),
					),
					'tax_total'               => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Total', 'open-pdv-for-woocommerce' ),
					),
					'total'                   => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total', 'open-pdv-for-woocommerce' ),
					),
					'total_incl'              => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total (incl. tax)', 'open-pdv-for-woocommerce' ),
					),
					'total_excl'              => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total (excl. tax)', 'open-pdv-for-woocommerce' ),
					),
					'paid_total'              => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Paid Total', 'open-pdv-for-woocommerce' ),
					),
					'change_total'            => array(
						'type'  => 'money',
						'label' => /* translators: Template-editor field label for total cash returned to the customer after payments; not "change" meaning modify. */ __( 'Change', 'open-pdv-for-woocommerce' ),
					),
					'refund_total'            => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Total', 'open-pdv-for-woocommerce' ),
					),
					'net_total'               => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Net Total', 'open-pdv-for-woocommerce' ),
					),
					'total_qty'               => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Total Quantity', 'open-pdv-for-woocommerce' ),
					),
					'line_count'              => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Line Count', 'open-pdv-for-woocommerce' ),
					),
				),
			),

			'tax'         => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'display'            => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Display Mode', 'open-pdv-for-woocommerce' ),
					),
					'display_incl'       => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Display Is Inclusive', 'open-pdv-for-woocommerce' ),
					),
					'display_excl'       => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Display Is Exclusive', 'open-pdv-for-woocommerce' ),
					),
					'breakdown'          => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Breakdown Mode', 'open-pdv-for-woocommerce' ),
					),
					'breakdown_hidden'   => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Breakdown Hidden', 'open-pdv-for-woocommerce' ),
					),
					'breakdown_single'   => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Breakdown Single', 'open-pdv-for-woocommerce' ),
					),
					'breakdown_itemized' => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Breakdown Itemized', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'has_tax_summary' => array(
				'type'   => 'boolean',
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Has Tax Summary', 'open-pdv-for-woocommerce' ),
				'fields' => array(),
			),
			'tax_summary' => array(
				'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Summary', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'code'                => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Code', 'open-pdv-for-woocommerce' ),
					),
					'label'               => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Label', 'open-pdv-for-woocommerce' ),
					),
					'rate'                => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Rate (%)', 'open-pdv-for-woocommerce' ),
					),
					'compound'            => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Compound Tax', 'open-pdv-for-woocommerce' ),
					),
					'taxable_amount_excl' => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Taxable Amount (excl)', 'open-pdv-for-woocommerce' ),
					),
					'tax_amount'          => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Amount', 'open-pdv-for-woocommerce' ),
					),
					'taxable_amount_incl' => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Taxable Amount (incl)', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'payments'    => array(
				'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Payments', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'method_id'    => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Method ID', 'open-pdv-for-woocommerce' ),
					),
					'method_title' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Payment Method', 'open-pdv-for-woocommerce' ),
					),
					'amount'       => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Amount', 'open-pdv-for-woocommerce' ),
					),
					'tendered'     => array(
						'type'  => 'money',
						'label' => /* translators: Template-editor field label for the money received from the customer at checkout; use the target-language equivalent of "Received", not procurement tender/bid language. */ __( 'Tendered', 'open-pdv-for-woocommerce' ),
					),
					'change'       => array(
						'type'  => 'money',
						'label' => /* translators: Template-editor field label for cash returned to the customer after payment; not "change" meaning modify. */ __( 'Change', 'open-pdv-for-woocommerce' ),
					),
					'transaction_id' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Transaction ID', 'open-pdv-for-woocommerce' ),
					),
				),
			),
			'refunds'     => array(
				'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Refunds', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'id'                => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund ID', 'open-pdv-for-woocommerce' ),
					),
					'date'              => array(
						'type'  => 'object',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Date', 'open-pdv-for-woocommerce' ),
					),
					'amount'            => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Amount', 'open-pdv-for-woocommerce' ),
					),
					'subtotal'          => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Subtotal', 'open-pdv-for-woocommerce' ),
					),
					'tax_total'         => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Tax Total', 'open-pdv-for-woocommerce' ),
					),
					'shipping_total'    => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Shipping Total', 'open-pdv-for-woocommerce' ),
					),
					'shipping_tax'      => array(
						'type'  => 'money',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Shipping Tax', 'open-pdv-for-woocommerce' ),
					),
					'reason'            => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Reason', 'open-pdv-for-woocommerce' ),
					),
					'refunded_by_id'    => array(
						'type'     => 'number',
						'nullable' => true,
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Refunded By (User ID)', 'open-pdv-for-woocommerce' ),
					),
					'refunded_by_name'  => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refunded By (Name)', 'open-pdv-for-woocommerce' ),
					),
					'refunded_payment'  => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refunded Payment', 'open-pdv-for-woocommerce' ),
					),
					'destination'       => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Destination', 'open-pdv-for-woocommerce' ),
					),
					'gateway_id'        => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Gateway ID', 'open-pdv-for-woocommerce' ),
					),
					'gateway_title'     => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Gateway Title', 'open-pdv-for-woocommerce' ),
					),
					'processing_mode'   => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Processing Mode', 'open-pdv-for-woocommerce' ),
					),
					'lines'             => array(
						'type'     => 'array',
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Lines', 'open-pdv-for-woocommerce' ),
						'is_array' => true,
						'fields'   => array(
							'name'       => array(
								'type'  => 'string',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Product Name', 'open-pdv-for-woocommerce' ),
							),
							'sku'        => array(
								'type'  => 'string',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'SKU', 'open-pdv-for-woocommerce' ),
							),
							'qty'        => array(
								'type'  => 'number',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Quantity', 'open-pdv-for-woocommerce' ),
							),
							'total'      => array(
								'type'  => 'money',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Line Total', 'open-pdv-for-woocommerce' ),
							),
							'total_incl' => array(
								'type'  => 'money',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Line Total (incl tax)', 'open-pdv-for-woocommerce' ),
							),
							'total_excl' => array(
								'type'  => 'money',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Line Total (excl tax)', 'open-pdv-for-woocommerce' ),
							),
							'taxes'      => array(
								'type'  => 'array',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Line Taxes', 'open-pdv-for-woocommerce' ),
							),
						),
					),
					'fees'              => array(
						'type'     => 'array',
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Fees', 'open-pdv-for-woocommerce' ),
						'is_array' => true,
						'fields'   => array(
							'label'      => array(
								'type'  => 'string',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Fee Label', 'open-pdv-for-woocommerce' ),
							),
							'total'      => array(
								'type'  => 'money',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Fee Total', 'open-pdv-for-woocommerce' ),
							),
							'total_incl' => array(
								'type'  => 'money',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Fee Total (incl tax)', 'open-pdv-for-woocommerce' ),
							),
							'total_excl' => array(
								'type'  => 'money',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Fee Total (excl tax)', 'open-pdv-for-woocommerce' ),
							),
							'taxes'      => array(
								'type'  => 'array',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Fee Taxes', 'open-pdv-for-woocommerce' ),
							),
						),
					),
					'shipping'          => array(
						'type'     => 'array',
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Shipping', 'open-pdv-for-woocommerce' ),
						'is_array' => true,
						'fields'   => array(
							'label'      => array(
								'type'  => 'string',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Shipping Label', 'open-pdv-for-woocommerce' ),
							),
							'method_id'  => array(
								'type'  => 'string',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Shipping Method ID', 'open-pdv-for-woocommerce' ),
							),
							'total'      => array(
								'type'  => 'money',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Shipping Total', 'open-pdv-for-woocommerce' ),
							),
							'total_incl' => array(
								'type'  => 'money',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Shipping Total (incl tax)', 'open-pdv-for-woocommerce' ),
							),
							'total_excl' => array(
								'type'  => 'money',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Shipping Total (excl tax)', 'open-pdv-for-woocommerce' ),
							),
							'taxes'      => array(
								'type'  => 'array',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Refund Shipping Taxes', 'open-pdv-for-woocommerce' ),
							),
						),
					),
				),
			),
			'software' => array(
				'label' => /* translators: Receipt section in the template editor. */ __( 'Software', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'name' => array(
						'type' => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Software Name', 'open-pdv-for-woocommerce' ),
						'default' => 'Open PDV',
					),
					'plugin_version' => array(
						'type' => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Plugin Version', 'open-pdv-for-woocommerce' ),
						'default' => '',
					),
					'app_version' => array(
						'type' => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'App Version', 'open-pdv-for-woocommerce' ),
						'default' => '',
					),
					'app_build' => array(
						'type' => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'App Build', 'open-pdv-for-woocommerce' ),
						'default' => '',
					),
					'platform' => array(
						'type' => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Platform', 'open-pdv-for-woocommerce' ),
						'default' => '',
					),
				),
			),
			'register' => array(
				'label' => /* translators: Receipt section in the template editor. */ __( 'Register', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'id' => array(
						'type' => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Register ID', 'open-pdv-for-woocommerce' ),
						'default' => '',
					),
					'name' => array(
						'type' => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Register Name', 'open-pdv-for-woocommerce' ),
						'default' => '',
					),
				),
			),
			'fiscal'      => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Fiscal', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'document_type' => array(
						'type' => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Document Type', 'open-pdv-for-woocommerce' ),
						'default' => 'sale',
					),
					'sale_time' => array(
						'type' => 'object',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Sale Time', 'open-pdv-for-woocommerce' ),
						'default' => null,
						'nullable' => true,
						'fields' => self::get_date_field_tree_fields(),
					),
					'received_at' => array(
						'type' => 'object',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Received At', 'open-pdv-for-woocommerce' ),
						'default' => null,
						'nullable' => true,
						'fields' => self::get_date_field_tree_fields(),
					),
					'sale_tz' => array(
						'type' => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Sale Timezone', 'open-pdv-for-woocommerce' ),
						'default' => '',
					),
					'sale_counter' => array(
						'type' => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Sale Counter', 'open-pdv-for-woocommerce' ),
						'default' => null,
						'nullable' => true,
					),
					'corrects' => array(
						'type' => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Corrects', 'open-pdv-for-woocommerce' ),
						'default' => '',
					),
					'is_sale_document' => array(
						'type' => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Is Sale Document', 'open-pdv-for-woocommerce' ),
						'default' => true,
					),
					'is_refund_document' => array(
						'type' => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Is Refund Document', 'open-pdv-for-woocommerce' ),
						'default' => false,
					),
					'is_void_document' => array(
						'type' => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Is Void Document', 'open-pdv-for-woocommerce' ),
						'default' => false,
					),
					'is_cancellation_document' => array(
						'type' => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Is Cancellation Document', 'open-pdv-for-woocommerce' ),
						'default' => false,
					),
					'is_closure_document' => array(
						'type' => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Is Closure Document', 'open-pdv-for-woocommerce' ),
						'default' => false,
					),
					'is_handover' => array(
						'type' => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Hand-over slip', 'open-pdv-for-woocommerce' ),
						'default' => false,
					),
					'is_x_report' => array(
						'type' => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Is X Report', 'open-pdv-for-woocommerce' ),
						'default' => false,
					),
					'immutable_id'      => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Immutable ID', 'open-pdv-for-woocommerce' ),
					),
					'receipt_number'    => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Receipt Number', 'open-pdv-for-woocommerce' ),
					),
					'sequence'          => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Sequence', 'open-pdv-for-woocommerce' ),
					),
					'hash'              => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Hash', 'open-pdv-for-woocommerce' ),
					),
					'qr_payload'        => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'QR Payload', 'open-pdv-for-woocommerce' ),
					),
					'tax_agency_code'   => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Tax Agency Code', 'open-pdv-for-woocommerce' ),
					),
					'signed_at'         => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Signed At', 'open-pdv-for-woocommerce' ),
					),
					'signature_excerpt' => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Signature Excerpt', 'open-pdv-for-woocommerce' ),
					),
					'document_label'    => array(
						'type'  => 'string',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Document Label', 'open-pdv-for-woocommerce' ),
					),
					'is_reprint'        => array(
						'type'  => 'boolean',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Is Reprint', 'open-pdv-for-woocommerce' ),
					),
					'reprint_count'     => array(
						'type'  => 'number',
						'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Reprint Count', 'open-pdv-for-woocommerce' ),
					),
					'extra_fields'      => array(
						'type'     => 'array',
						'label'    => /* translators: Label for a receipt data field in the template editor. */ __( 'Extra Fields', 'open-pdv-for-woocommerce' ),
						'is_array' => true,
						'fields'   => array(
							'label' => array(
								'type'  => 'string',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Label', 'open-pdv-for-woocommerce' ),
							),
							'value' => array(
								'type'  => 'string',
								'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Value', 'open-pdv-for-woocommerce' ),
							),
						),
					),
				),
			),
			'i18n'        => array(
				'label'  => /* translators: Label for a receipt data field in the template editor. */ __( 'Labels (i18n)', 'open-pdv-for-woocommerce' ),
				'fields' => self::get_i18n_field_tree_fields(),
			),
		);
		if ( 'report' === $type ) {
			return self::get_report_field_tree( $tree );
		}
		if ( 'closure' === $type ) {
			$tree = array_intersect_key( $tree, array_flip( array( 'order', 'order.printed', 'store', 'register', 'software', 'fiscal', 'i18n' ) ) );
			$tree['order']['fields'] = array_intersect_key( $tree['order']['fields'], array_flip( array( 'currency' ) ) );
			$tree['register']['fields']['store_id'] = array(
				'type'  => 'number',
				'label' => __( 'Store ID', 'open-pdv-for-woocommerce' ),
			);
			$tree['software']['fields'] = array_intersect_key( $tree['software']['fields'], array_flip( array( 'name', 'plugin_version' ) ) );
			$tree['closure'] = array(
				'label' => __( 'Closure', 'open-pdv-for-woocommerce' ),
				'fields' => array(),
			);
			foreach ( array(
				'sales' => 'sales',
				'payment_methods' => 'payment_method',
				'tax_rates' => 'tax_rates',
				'perpetual' => 'perpetual_totals',
				'movements' => 'cash_movements',
				'discounts' => 'discounts',
				'variance_note' => 'variance_note',
				'denominations' => 'denominations',
			) as $section => $label_key ) {
				$tree['closure']['fields'][ 'has_' . $section ] = array(
					'type' => 'boolean',
					'label' => $tree['i18n']['fields'][ $label_key ]['label'],
				);
			}
			$field_types = array_fill_keys( array( 'counted.cash', 'counted.card', 'expected.cash', 'expected.card', 'variance.cash', 'variance.card', 'breakdowns.opening_float.expected', 'breakdowns.opening_float.counted', 'breakdowns.opening_float.variance', 'unsynced_total', 'period_sales_total', 'period_refunds_total', 'perpetual_sales_total', 'perpetual_refunds_total' ), 'money' );
			$field_types += array_fill_keys( array( 'number', 'printed_number', 'breakdowns.transaction_count', 'breakdowns.refund_count', 'unsynced_count', 'print_count' ), 'number' );
			$field_types += array_fill_keys( array( 'breakdowns.discounts.amount', 'breakdowns.average_sale', 'net_sales' ), 'money' );
			$field_types += array_fill_keys( array( 'breakdowns.discounts.count', 'breakdowns.drawer_openings' ), 'number' );
			foreach ( array(
				'id' => __( 'Closure ID', 'open-pdv-for-woocommerce' ),
				'number' => __( 'Closure Number', 'open-pdv-for-woocommerce' ),
				'printed_number' => __( 'Printed Number', 'open-pdv-for-woocommerce' ),
				'register_id' => __( 'Register ID', 'open-pdv-for-woocommerce' ),
				'session_id' => __( 'Session ID', 'open-pdv-for-woocommerce' ),
				'business_day' => __( 'Business Day', 'open-pdv-for-woocommerce' ),
				'opened_at_gmt' => __( 'Opened (UTC)', 'open-pdv-for-woocommerce' ),
				'closed_at_gmt' => __( 'Closed (UTC)', 'open-pdv-for-woocommerce' ),
				'breakdowns.currency' => __( 'Currency recorded at closure (older documents use current store currency)', 'open-pdv-for-woocommerce' ),
				'breakdowns.timezone' => __( 'Timezone recorded at closure (older documents use current store timezone)', 'open-pdv-for-woocommerce' ),
				'breakdowns.labels.cashier_name' => __( 'Printed By', 'open-pdv-for-woocommerce' ),
				'breakdowns.labels.register_name' => __( 'Register Name', 'open-pdv-for-woocommerce' ),
				'breakdowns.labels.opened_by_name' => __( 'Opened By', 'open-pdv-for-woocommerce' ),
				'breakdowns.labels.closed_by_name' => __( 'Closed By', 'open-pdv-for-woocommerce' ),
				'breakdowns.labels.approved_by_name' => __( 'Approved By', 'open-pdv-for-woocommerce' ),
				'counted.cash' => __( 'Counted Cash', 'open-pdv-for-woocommerce' ),
				'counted.card' => __( 'Counted Card', 'open-pdv-for-woocommerce' ),
				'expected.cash' => __( 'Expected Cash', 'open-pdv-for-woocommerce' ),
				'expected.card' => __( 'Expected Card', 'open-pdv-for-woocommerce' ),
				'variance.cash' => __( 'Cash Variance', 'open-pdv-for-woocommerce' ),
				'variance.card' => __( 'Card Variance', 'open-pdv-for-woocommerce' ),
				'breakdowns.opening_float.expected' => __( 'Expected Opening Float', 'open-pdv-for-woocommerce' ),
				'breakdowns.opening_float.counted' => __( 'Counted Opening Float', 'open-pdv-for-woocommerce' ),
				'breakdowns.opening_float.variance' => __( 'Opening Variance', 'open-pdv-for-woocommerce' ),
				'breakdowns.discounts.count' => __( 'Discount count', 'open-pdv-for-woocommerce' ),
				'breakdowns.discounts.amount' => __( 'Discounts', 'open-pdv-for-woocommerce' ),
				'breakdowns.items_sold' => __( 'Items sold', 'open-pdv-for-woocommerce' ),
				'breakdowns.average_sale' => __( 'Average sale', 'open-pdv-for-woocommerce' ),
				'breakdowns.drawer_openings' => __( 'Drawer openings', 'open-pdv-for-woocommerce' ),
				'breakdowns.variance_note' => __( 'Difference note', 'open-pdv-for-woocommerce' ),
				'breakdowns.transaction_count' => __( 'Transactions', 'open-pdv-for-woocommerce' ),
				'breakdowns.refund_count' => __( 'Refunds', 'open-pdv-for-woocommerce' ),
				'unsynced_count' => __( 'Unsynced Sales', 'open-pdv-for-woocommerce' ),
				'unsynced_total' => __( 'Unsynced Total', 'open-pdv-for-woocommerce' ),
				'period_sales_total' => __( 'Period Sales', 'open-pdv-for-woocommerce' ),
				'period_refunds_total' => __( 'Period Refunds', 'open-pdv-for-woocommerce' ),
				'net_sales' => __( 'Net Sales', 'open-pdv-for-woocommerce' ),
				'perpetual_sales_total' => __( 'Perpetual Sales', 'open-pdv-for-woocommerce' ),
				'perpetual_refunds_total' => __( 'Perpetual Refunds', 'open-pdv-for-woocommerce' ),
				'software_version' => __( 'Software Version', 'open-pdv-for-woocommerce' ),
				'printed_at_gmt' => __( 'Printed At (UTC)', 'open-pdv-for-woocommerce' ),
				'print_count' => __( 'Print Count', 'open-pdv-for-woocommerce' ),
				'last_printed_at_gmt' => __( 'Last Printed At (UTC)', 'open-pdv-for-woocommerce' ),
			) as $field => $label ) {
				$tree['closure']['fields'][ $field ] = array(
					'type' => $field_types[ $field ] ?? 'string',
					'label' => $label,
				);
			}
			$tree['closure']['fields']['breakdowns.money_format'] = array(
				'type' => 'object',
				'label' => __( 'Money format recorded at closure', 'open-pdv-for-woocommerce' ),
				'fields' => array(),
			);
			foreach ( array(
				'currency_position' => __( 'Currency Position', 'open-pdv-for-woocommerce' ),
				'currency_symbol' => __( 'Currency Symbol', 'open-pdv-for-woocommerce' ),
				'price_decimal_separator' => __( 'Decimal Separator', 'open-pdv-for-woocommerce' ),
				'price_thousand_separator' => __( 'Thousand Separator', 'open-pdv-for-woocommerce' ),
				'price_num_decimals' => __( 'Number of Decimals', 'open-pdv-for-woocommerce' ),
			) as $field => $label ) {
				$tree['closure']['fields']['breakdowns.money_format']['fields'][ $field ] = array(
					'type' => 'price_num_decimals' === $field ? 'number' : 'string',
					'label' => $label,
				);
			}
			$tree['closure.tenders'] = array(
				'label' => __( 'Tenders', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields' => array(
					'name' => array(
						'type' => 'string',
						'label' => __( 'Tender', 'open-pdv-for-woocommerce' ),
					),
					'expected' => array(
						'type' => 'money',
						'label' => __( 'Expected', 'open-pdv-for-woocommerce' ),
					),
					'counted' => array(
						'type' => 'money',
						'label' => __( 'Counted', 'open-pdv-for-woocommerce' ),
					),
					'variance' => array(
						'type' => 'money',
						'label' => __( 'Variance', 'open-pdv-for-woocommerce' ),
					),
				),
			);
			foreach ( array(
				'counted' => __( 'Counted by Tender', 'open-pdv-for-woocommerce' ),
				'expected' => __( 'Expected by Tender', 'open-pdv-for-woocommerce' ),
				'variance' => __( 'Variance by Tender', 'open-pdv-for-woocommerce' ),
				'breakdowns.payment_methods' => __( 'Payment Methods', 'open-pdv-for-woocommerce' ),
				'breakdowns.tax_rates' => __( 'Tax Rates', 'open-pdv-for-woocommerce' ),
				'breakdowns.movements' => __( 'Cash Movements', 'open-pdv-for-woocommerce' ),
				'breakdowns.denominations' => __( 'Denominations', 'open-pdv-for-woocommerce' ),
				'breakdowns.cashiers' => __( 'Cashiers', 'open-pdv-for-woocommerce' ),
			) as $field => $label ) {
				$tree['closure']['fields'][ $field ] = array(
					'type' => 'array',
					'label' => $label,
				);
			}
			// Corrections supplement the frozen closure; shipped templates do not print them.
			$tree['closure']['fields']['corrections'] = array(
				'type' => 'array',
				'is_array' => true,
				'label' => __( 'Corrections', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'id' => array(
						'type' => 'number',
						'label' => __( 'Record ID', 'open-pdv-for-woocommerce' ),
					),
					'type' => array(
						'type' => 'string',
						'label' => __( 'Correction Type', 'open-pdv-for-woocommerce' ),
					),
					'actor.id' => array(
						'type' => 'number',
						'label' => __( 'Actor ID', 'open-pdv-for-woocommerce' ),
					),
					'actor.name' => array(
						'type' => 'string',
						'label' => __( 'Actor Name', 'open-pdv-for-woocommerce' ),
					),
					'approver.id' => array(
						'type' => 'number',
						'label' => __( 'Approver ID', 'open-pdv-for-woocommerce' ),
					),
					'approver.name' => array(
						'type' => 'string',
						'label' => __( 'Approver Name', 'open-pdv-for-woocommerce' ),
					),
					'reason' => array(
						'type' => 'string',
						'label' => __( 'Reason', 'open-pdv-for-woocommerce' ),
					),
					'created_at' => array(
						'type' => 'string',
						'label' => __( 'Created (UTC)', 'open-pdv-for-woocommerce' ),
					),
					// Type-specific figures; tender maps and scalar amounts are four-place decimal strings.
					'figures' => array(
						'label' => __( 'Correction Figures', 'open-pdv-for-woocommerce' ),
						'fields' => array(
							'expected_delta' => array(
								'type' => 'array',
								'label' => __( 'Expected Delta by Tender', 'open-pdv-for-woocommerce' ),
							),
							'sales_delta' => array(
								'type' => 'money',
								'label' => __( 'Late Sale Sales Delta', 'open-pdv-for-woocommerce' ),
							),
							'refunds_delta' => array(
								'type' => 'money',
								'label' => __( 'Refunds Delta', 'open-pdv-for-woocommerce' ),
							),
							'cash_delta' => array(
								'type' => 'money',
								'label' => __( 'Late Movement Cash Delta', 'open-pdv-for-woocommerce' ),
							),
							'counted' => array(
								'type' => 'array',
								'label' => __( 'Recount Counted by Tender', 'open-pdv-for-woocommerce' ),
							),
							'variance' => array(
								'type' => 'array',
								'label' => __( 'Recount Variance by Tender', 'open-pdv-for-woocommerce' ),
							),
						),
					),
				),
			);

			foreach ( array(
				'opened_at' => __( 'Opened', 'open-pdv-for-woocommerce' ),
				'closed_at' => __( 'Closed', 'open-pdv-for-woocommerce' ),
			) as $field => $label ) {
				$tree[ 'closure.' . $field ] = array(
					'label' => $label,
					'fields' => self::get_date_field_tree_fields(),
				);
			}
			$tree['closure.tenders']['fields']['variance_label'] = array(
				'type' => 'string',
				'label' => __( 'Variance Label (Over / Short / Exact)', 'open-pdv-for-woocommerce' ),
			);
			$tree['closure.tenders']['fields']['label'] = array(
				'type' => 'string',
				'label' => __( 'Tender Title', 'open-pdv-for-woocommerce' ),
			);
			$tree['closure.tenders']['fields']['has_variance'] = array(
				'type' => 'boolean',
				'label' => __( 'Non-zero Variance', 'open-pdv-for-woocommerce' ),
			);
			$tree['closure.tenders']['fields']['variance_absolute_display'] = array(
				'type' => 'string',
				'label' => __( 'Absolute Variance (Formatted)', 'open-pdv-for-woocommerce' ),
			);
			foreach ( array(
				'payment_methods' => array(
					'method' => __( 'Tender Key', 'open-pdv-for-woocommerce' ),
					'name' => __( 'Payment Method', 'open-pdv-for-woocommerce' ),
					'sales' => __( 'Sales', 'open-pdv-for-woocommerce' ),
					'refunds' => __( 'Refunds', 'open-pdv-for-woocommerce' ),
					'corrections' => __( 'Corrections', 'open-pdv-for-woocommerce' ),
				),
				'tax_rates' => array(
					'name' => __( 'Tax Rate', 'open-pdv-for-woocommerce' ),
					'net' => __( 'Net', 'open-pdv-for-woocommerce' ),
					'tax' => __( 'Tax', 'open-pdv-for-woocommerce' ),
					'gross' => __( 'Gross', 'open-pdv-for-woocommerce' ),
				),
				'movements' => array( 'amount' => __( 'Amount', 'open-pdv-for-woocommerce' ) ),
				'denominations' => array(
					'value' => __( 'Value', 'open-pdv-for-woocommerce' ),
					'pieces' => __( 'Pieces', 'open-pdv-for-woocommerce' ),
					'amount' => __( 'Amount', 'open-pdv-for-woocommerce' ),
				),
			) as $section => $fields ) {
				$key = 'closure.breakdowns.' . $section;
				$tree[ $key ] = array(
					'label' => $tree['closure']['fields'][ 'breakdowns.' . $section ]['label'],
					'is_array' => true,
					'fields' => array(),
				);
				foreach ( $fields as $field => $label ) {
					$tree[ $key ]['fields'][ $field ] = array(
						'type' => 'pieces' === $field ? 'number' : ( in_array( $field, array( 'name', 'method' ), true ) ? 'string' : 'money' ),
						'label' => $label,
					);
				}
			}
			$tree['closure.breakdowns.payment_methods']['fields']['has_corrections'] = array(
				'type'  => 'boolean',
				'label' => __( 'Non-zero Corrections', 'open-pdv-for-woocommerce' ),
			);
			$tree['closure']['fields']['has_corrections_line'] = array(
				'type'  => 'boolean',
				'label' => __( 'Any Tender Corrected', 'open-pdv-for-woocommerce' ),
			);
			$tree['closure.breakdowns.cashiers'] = array(
				'label'    => __( 'Cashiers', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'id'   => array(
						'type'  => 'number',
						'label' => __( 'Cashier ID', 'open-pdv-for-woocommerce' ),
					),
					'name' => array(
						'type'  => 'string',
						'label' => __( 'Cashier Name', 'open-pdv-for-woocommerce' ),
					),
				),
			);
			unset( $tree['closure']['fields']['breakdowns.cashiers'] );
			$movement_fields = &$tree['closure.breakdowns.movements']['fields'];
			foreach ( array(
				'type' => __( 'Type', 'open-pdv-for-woocommerce' ),
				'type_label' => __( 'Movement Label', 'open-pdv-for-woocommerce' ),
				'reason' => __( 'Reason', 'open-pdv-for-woocommerce' ),
				'created_at_gmt' => __( 'Created (UTC)', 'open-pdv-for-woocommerce' ),
			) as $field => $label ) {
				$movement_fields[ $field ] = array(
					'type' => 'string',
					'label' => $label,
				);
			}
			$movement_fields['voided'] = array(
				'type' => 'boolean',
				'label' => __( 'Voided', 'open-pdv-for-woocommerce' ),
			);
			$movement_fields['created_at'] = array(
				'type' => 'object',
				'label' => __( 'Created', 'open-pdv-for-woocommerce' ),
				'fields' => self::get_date_field_tree_fields(),
			);
			unset( $movement_fields );
			foreach ( array( 'closure', 'closure.tenders', 'closure.breakdowns.payment_methods', 'closure.breakdowns.tax_rates', 'closure.breakdowns.movements', 'closure.breakdowns.denominations' ) as $section ) {
				foreach ( $tree[ $section ]['fields'] as $field => $definition ) {
					if ( 'money' === $definition['type'] && ( 'closure' !== $section || ! preg_match( '/^(counted|expected|variance)\./', $field ) ) ) {
						$tree[ $section ]['fields'][ $field . '_display' ] = array(
							'type' => 'string',
							'label' => $definition['label'] . ' (' . __( 'Formatted', 'open-pdv-for-woocommerce' ) . ')',
						);
					}
				}
			}
		}
		if ( 'display' === $type ) {
			$tree['ledger'] = array(
				'label'  => __( 'Ledger', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'status'     => array(
						'type'  => 'string',
						'label' => __( 'Status', 'open-pdv-for-woocommerce' ),
					),
					'total'      => array(
						'type'  => 'string',
						'label' => __( 'Total', 'open-pdv-for-woocommerce' ),
					),
					'total_raw'  => array(
						'type'  => 'number',
						'label' => __( 'Total (raw)', 'open-pdv-for-woocommerce' ),
					),
					'paid'       => array(
						'type'  => 'string',
						'label' => __( 'Paid', 'open-pdv-for-woocommerce' ),
					),
					'paid_raw'   => array(
						'type'  => 'number',
						'label' => __( 'Paid (raw)', 'open-pdv-for-woocommerce' ),
					),
					'due'        => array(
						'type'  => 'string',
						'label' => __( 'Due', 'open-pdv-for-woocommerce' ),
					),
					'due_raw'    => array(
						'type'  => 'number',
						'label' => __( 'Due (raw)', 'open-pdv-for-woocommerce' ),
					),
					'change'     => array(
						'type'  => 'string',
						'label' => __( 'Change', 'open-pdv-for-woocommerce' ),
					),
					'change_raw' => array(
						'type'  => 'number',
						'label' => __( 'Change (raw)', 'open-pdv-for-woocommerce' ),
					),
				),
			);
			$tree['ledger.payments'] = array(
				'label'    => __( 'Ledger payments', 'open-pdv-for-woocommerce' ),
				'is_array' => true,
				'fields'   => array(
					'id'           => array(
						'type'  => 'string',
						'label' => __( 'ID', 'open-pdv-for-woocommerce' ),
					),
					'method'       => array(
						'type'  => 'string',
						'label' => __( 'Method', 'open-pdv-for-woocommerce' ),
					),
					'kind'         => array(
						'type'  => 'string',
						'label' => __( 'Kind', 'open-pdv-for-woocommerce' ),
					),
					'status'       => array(
						'type'  => 'string',
						'label' => __( 'Status', 'open-pdv-for-woocommerce' ),
					),
					'amount'       => array(
						'type'  => 'string',
						'label' => __( 'Amount', 'open-pdv-for-woocommerce' ),
					),
					'amount_raw'   => array(
						'type'  => 'number',
						'label' => __( 'Amount (raw)', 'open-pdv-for-woocommerce' ),
					),
					'tendered'     => array(
						'type'  => 'string',
						'label' => __( 'Tendered', 'open-pdv-for-woocommerce' ),
					),
					'tendered_raw' => array(
						'type'  => 'number',
						'label' => __( 'Tendered (raw)', 'open-pdv-for-woocommerce' ),
					),
					'change'       => array(
						'type'  => 'string',
						'label' => __( 'Change', 'open-pdv-for-woocommerce' ),
					),
					'change_raw'   => array(
						'type'  => 'number',
						'label' => __( 'Change (raw)', 'open-pdv-for-woocommerce' ),
					),
				),
			);
			$tree['assets'] = array(
				'label'  => __( 'Assets', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'url' => array(
						'type'  => 'string',
						'label' => __( 'Plugin image folder URL (example pictures)', 'open-pdv-for-woocommerce' ),
					),
				),
			);
			$tree['payment'] = array(
				'label'  => __( 'Payment', 'open-pdv-for-woocommerce' ),
				'fields' => array(
					'state'      => array(
						'type'  => 'string',
						'label' => __( 'State', 'open-pdv-for-woocommerce' ),
					),
					'message'    => array(
						'type'  => 'string',
						'label' => __( 'Message', 'open-pdv-for-woocommerce' ),
					),
				),
			);
		}
		return $tree;
	}


	/**
	 * Get field metadata for every canonical i18n receipt label.
	 *
	 * @return array<string, array{type: string, label: string}>
	 */
	private static function get_i18n_field_tree_fields(): array {
		$fields = array();

		foreach ( Receipt_I18n_Labels::get_labels() as $key => $label ) {
			$fields[ $key ] = array(
				'type'  => 'string',
				'label' => $label,
			);
		}

		return $fields;
	}

	/**
	 * Get field metadata for a semantic date section.
	 *
	 * @return array<string, array{type: string, label: string}>
	 */
	private static function get_date_field_tree_fields(): array {
		return array(
			'datetime'       => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Date & Time', 'open-pdv-for-woocommerce' ),
			),
			'date'           => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Date', 'open-pdv-for-woocommerce' ),
			),
			'time'           => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Time', 'open-pdv-for-woocommerce' ),
			),
			'datetime_short' => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Short Date & Time', 'open-pdv-for-woocommerce' ),
			),
			'datetime_long'  => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Long Date & Time', 'open-pdv-for-woocommerce' ),
			),
			'datetime_full'  => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Full Date & Time', 'open-pdv-for-woocommerce' ),
			),
			'date_short'     => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Short Date', 'open-pdv-for-woocommerce' ),
			),
			'date_long'      => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Long Date', 'open-pdv-for-woocommerce' ),
			),
			'date_full'      => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Full Date', 'open-pdv-for-woocommerce' ),
			),
			'date_ymd'       => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'YYYY-MM-DD', 'open-pdv-for-woocommerce' ),
			),
			'date_dmy'       => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'DD/MM/YYYY', 'open-pdv-for-woocommerce' ),
			),
			'date_mdy'       => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'MM/DD/YYYY', 'open-pdv-for-woocommerce' ),
			),
			'weekday_short'  => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Weekday Short', 'open-pdv-for-woocommerce' ),
			),
			'weekday_long'   => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Weekday Long', 'open-pdv-for-woocommerce' ),
			),
			'day'            => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Day', 'open-pdv-for-woocommerce' ),
			),
			'month'          => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Month Number', 'open-pdv-for-woocommerce' ),
			),
			'month_short'    => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Month Short', 'open-pdv-for-woocommerce' ),
			),
			'month_long'     => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Month Long', 'open-pdv-for-woocommerce' ),
			),
			'year'           => array(
				'type'  => 'string',
				'label' => /* translators: Label for a receipt data field in the template editor. */ __( 'Year', 'open-pdv-for-woocommerce' ),
			),
		);
	}

	/**
	 * Reuse receipt identity/date fields for tabular documents.
	 *
	 * @param array $receipt Receipt field tree.
	 * @return array Report field tree.
	 */
	private static function get_report_field_tree( array $receipt ): array {
		$tree = array_intersect_key( $receipt, array_flip( array( 'store', 'store.address', 'store.tax_ids', 'register', 'cashier', 'software', 'fiscal', 'i18n' ) ) );
		$identity = array(
			'key' => array(
				'type' => 'string',
				'label' => __( 'Key', 'open-pdv-for-woocommerce' ),
			),
			'label' => array(
				'type' => 'string',
				'label' => __( 'Label', 'open-pdv-for-woocommerce' ),
			),
		);
		$first = array(
			'type' => 'boolean',
			'label' => __( 'First entry', 'open-pdv-for-woocommerce' ),
		);
		$cells = array(
			'type' => 'array',
			'is_array' => true,
			'label' => __( 'Cells', 'open-pdv-for-woocommerce' ),
			'fields' => array(
				'key' => $identity['key'],
				'is_first' => $first,
				'label' => array(
					'type' => 'string',
					'label' => __( 'Column label', 'open-pdv-for-woocommerce' ),
				),
				'is_label' => array(
					'type' => 'boolean',
					'label' => __( 'Repeats the row heading', 'open-pdv-for-woocommerce' ),
				),
				'value' => array(
					'type' => 'string',
					'label' => __( 'Value', 'open-pdv-for-woocommerce' ),
				),
				'formatted' => array(
					'type' => 'string',
					'label' => __( 'Formatted', 'open-pdv-for-woocommerce' ),
				),
				// The column's alignment, copied onto every cell so a logic-less template
				// can align a number without knowing which column it is rendering.
				'align' => array(
					'type' => 'string',
					'label' => __( 'Alignment', 'open-pdv-for-woocommerce' ),
				),
			),
		);
		$rows = array(
			'type' => 'array',
			'is_array' => true,
			'label' => __( 'Rows', 'open-pdv-for-woocommerce' ),
			'fields' => $identity + array( 'cells' => $cells ),
		);
		$totals = array(
			'type' => 'object',
			'label' => __( 'Totals', 'open-pdv-for-woocommerce' ),
			'fields' => array( 'cells' => $cells ),
		);
		$scope = array(
			'mode' => array(
				'type' => 'string',
				'label' => __( 'Mode', 'open-pdv-for-woocommerce' ),
			),
			'label' => $identity['label'],
			'store_id' => $receipt['store']['fields']['id'],
			'register_id' => $receipt['register']['fields']['id'],
			'register_name' => $receipt['register']['fields']['name'],
			'business_day' => array(
				'type' => 'string',
				'label' => __( 'Business Day', 'open-pdv-for-woocommerce' ),
			),
			'session_id' => array(
				'type' => 'string',
				'label' => __( 'Session ID', 'open-pdv-for-woocommerce' ),
			),
			'session_number' => array(
				'type' => 'number',
				'label' => __( 'Session Number', 'open-pdv-for-woocommerce' ),
			),
		);
		foreach ( array(
			'opened_at' => __( 'Opened At', 'open-pdv-for-woocommerce' ),
			'closed_at' => __( 'Closed At', 'open-pdv-for-woocommerce' ),
			'from' => __( 'From', 'open-pdv-for-woocommerce' ),
			'to' => __( 'To', 'open-pdv-for-woocommerce' ),
		) as $key => $label ) {
			$scope[ $key ] = array(
				'type' => 'object',
				'label' => $label,
				'fields' => self::get_date_field_tree_fields(),
			);
		}
		$tree['report'] = array(
			'label' => __( 'Report', 'open-pdv-for-woocommerce' ),
			'fields' => array(
				'key' => $identity['key'],
				'title' => array(
					'type' => 'string',
					'label' => __( 'Title', 'open-pdv-for-woocommerce' ),
				),
				'subtitle' => array(
					'type' => 'string',
					'label' => __( 'Subtitle', 'open-pdv-for-woocommerce' ),
				),
				'scope' => array(
					'type' => 'object',
					'label' => __( 'Scope', 'open-pdv-for-woocommerce' ),
					'fields' => $scope,
				),
				'group_by' => array(
					'type' => 'object',
					'nullable' => true,
					'label' => __( 'Group By', 'open-pdv-for-woocommerce' ),
					'fields' => $identity,
				),
				'columns' => array(
					'type' => 'array',
					'is_array' => true,
					'label' => __( 'Columns', 'open-pdv-for-woocommerce' ),
					'fields' => $identity + array(
						'is_first' => $first,
						'type' => array(
							'type' => 'string',
							'label' => __( 'Type', 'open-pdv-for-woocommerce' ),
						),
						'align' => array(
							'type' => 'string',
							'label' => __( 'Alignment', 'open-pdv-for-woocommerce' ),
						),
					),
				),
				'column_count' => array(
					'type'  => 'number',
					'label' => __( 'Column Count', 'open-pdv-for-woocommerce' ),
				),
				'rows' => $rows,
				'groups' => array(
					'type' => 'array',
					'is_array' => true,
					'label' => __( 'Groups', 'open-pdv-for-woocommerce' ),
					'fields' => $identity + array(
						'rows' => $rows,
						'subtotal' => array_merge( $totals, array( 'label' => __( 'Subtotal', 'open-pdv-for-woocommerce' ) ) ),
					),
				),
				'totals' => $totals,
				'count' => array(
					'type' => 'number',
					'label' => __( 'Count', 'open-pdv-for-woocommerce' ),
				),
				'has_groups' => array(
					'type' => 'boolean',
					'label' => __( 'Has Groups', 'open-pdv-for-woocommerce' ),
				),
				'has_rows' => array(
					'type' => 'boolean',
					'label' => __( 'Has Rows', 'open-pdv-for-woocommerce' ),
				),
				'generated_at' => array(
					'type' => 'object',
					'label' => __( 'Generated At', 'open-pdv-for-woocommerce' ),
					'fields' => self::get_date_field_tree_fields(),
				),
				'is_partial' => array(
					'type' => 'boolean',
					'label' => __( 'Is Partial', 'open-pdv-for-woocommerce' ),
				),
				'partial_reason' => array(
					'type' => 'string',
					'label' => __( 'Partial Reason', 'open-pdv-for-woocommerce' ),
				),
			),
		);
		$tree['fiscal']['fields']['is_report_document'] = array(
			'type' => 'boolean',
			'label' => __( 'Is Report Document', 'open-pdv-for-woocommerce' ),
		);
		$core_roots = array_keys( $tree );
		foreach ( Reports_Registry::all() as $key => $report ) {
			foreach ( $report['extras'] as $path => $section ) {
				// Extras live beside the core, never redefine its schema or required fields.
				if ( ! is_array( $section ) || in_array( explode( '.', $path )[0], $core_roots, true ) ) {
					continue;
				}
				if ( ! isset( $tree[ $path ] ) ) {
					$section['label'] = $report['title'];
					$tree[ $path ] = $section;
					continue;
				}
				// Two reports sharing an extras path form the documented union rather than the
				// later one replacing the earlier. Overwriting would drop the first report's
				// fields from the picker, and -- because this tree derives the JSON schema -- a
				// field redeclared with a different type would make the schema reject the first
				// report's own documents. The incumbent field wins so the result does not depend
				// on registration order; the collision is logged so it can be sorted out.
				foreach ( (array) ( $section['fields'] ?? array() ) as $field => $definition ) {
					if ( isset( $tree[ $path ]['fields'][ $field ] ) ) {
						Logger::log(
							sprintf( 'Report "%s" extras field "%s.%s" ignored: already declared by another report', $key, $path, $field )
						);
						continue;
					}
					$tree[ $path ]['fields'][ $field ] = $definition;
				}
			}
		}
		return $tree;
	}

	/**
	 * Require all fields in the report branch; shared receipt fields stay optional.
	 *
	 * @param array $schema Report branch schema.
	 * @return array Schema with nested required lists.
	 */
	private static function require_report_fields( array $schema ): array {
		if ( isset( $schema['properties'] ) ) {
			// is_first and a cell's column label are builder decoration, not required in older producer/preview documents.
			$optional = isset( $schema['properties']['formatted'] ) ? array( 'is_first', 'label', 'is_label' ) : array( 'is_first' );
			$schema['required'] = array_values( array_diff( array_keys( $schema['properties'] ), $optional ) );
			$schema['properties'] = array_map( array( self::class, 'require_report_fields' ), $schema['properties'] );
		}
		if ( isset( $schema['items'] ) ) {
			$schema['items'] = self::require_report_fields( $schema['items'] );
		}
		return $schema;
	}

	/**
	 * Get the JSON Schema for canonical receipt_data payloads.
	 *
	 * PHP remains the source of truth in this repository. This export is used by
	 * generated TypeScript artifacts and downstream renderer/studio checks.
	 *
	 * @param string $type Document type; receipt remains the default.
	 * @return array<string, mixed> JSON-Schema-compatible document schema.
	 */
	public static function get_json_schema( string $type = 'receipt' ): array {
		if ( 'report' === $type ) {
			$schema = array(
				'$schema' => 'https://json-schema.org/draft/2020-12/schema',
				'$id' => 'https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce/schemas/report-data.schema.json',
				'title' => 'ReportDocument',
				'type' => 'object',
				'required' => array( 'report', 'store', 'register', 'software', 'fiscal', 'i18n' ),
				'properties' => array(),
			);
			foreach ( self::get_field_tree( 'report' ) as $path => $section ) {
				self::merge_field_tree_section_schema( $schema, $path, $section );
			}
			$schema['properties']['report'] = self::require_report_fields( $schema['properties']['report'] );
			$report =& $schema['properties']['report']['properties'];
			$report['count']['type'] = 'integer';
			$report['column_count']['type'] = 'integer';
			$report['scope']['required'] = array( 'mode', 'label', 'store_id', 'register_id', 'register_name', 'business_day' );
			$report['scope']['properties']['mode']['enum'] = array( 'session', 'range' );
			$report['scope']['properties']['business_day']['pattern'] = '^\\d{4}-\\d{2}-\\d{2}$';
			$report['scope']['anyOf'] = array(
				array(
					'type' => 'object',
					'properties' => array(
						'mode' => array(
							'type' => 'string',
							'enum' => array( 'session' ),
						),
					),
					'required' => array( 'session_id', 'session_number', 'opened_at', 'closed_at' ),
				),
				array(
					'type' => 'object',
					'properties' => array(
						'mode' => array(
							'type' => 'string',
							'enum' => array( 'range' ),
						),
					),
					'required' => array( 'from', 'to' ),
				),
			);
			$report['columns']['items']['properties']['type']['enum'] = array( 'text', 'number', 'money', 'percent', 'datetime' );
			$report['columns']['items']['properties']['align']['enum'] = array( 'left', 'right' );
			// The JS renderers' sanitiser drops array entries whose key starts with "_" (private
			// metadata), so a row, group or cell key may not, or it would vanish from a preview.
			$public_key = '^[^_]';
			foreach ( array( 'columns', 'rows', 'groups' ) as $collection ) {
				$report[ $collection ]['items']['properties']['key']['pattern'] = $public_key;
			}
			$report['rows']['items']['properties']['cells']['items']['properties']['key']['pattern']                          = $public_key;
			$report['groups']['items']['properties']['rows']['items']['properties']['key']['pattern']                          = $public_key;
			$report['groups']['items']['properties']['rows']['items']['properties']['cells']['items']['properties']['key']['pattern'] = $public_key;
			$report['groups']['items']['properties']['subtotal']['properties']['cells']['items']['properties']['key']['pattern']      = $public_key;
			$report['totals']['properties']['cells']['items']['properties']['key']['pattern']                                   = $public_key;
			$schema['properties']['fiscal']['required'] = array( 'document_type', 'is_report_document' );
			$schema['properties']['fiscal']['properties']['document_type']['enum'] = array( 'report' );
			$schema['properties']['fiscal']['properties']['document_type']['default'] = 'report';
			$schema['properties']['fiscal']['properties']['is_report_document']['enum'] = array( true );
			return $schema;
		}
		$schema = array(
			'$schema'              => 'https://json-schema.org/draft/2020-12/schema',
			'$id'                  => 'https://www.fredericodecastro.com.br/plugins/open-pdv-for-woocommerce/schemas/receipt-data.schema.json',
			'x-schema-version'     => self::SCHEMA_VERSION,
			'title'                => 'ReceiptData',
			'type'                 => 'object',
			'additionalProperties' => true,
			'required'             => self::REQUIRED_KEYS,
			'properties'           => array(),
		);

		foreach ( self::REQUIRED_KEYS as $key ) {
			$schema['properties'][ $key ] = self::get_default_section_schema( $key );
		}

		foreach ( self::get_field_tree() as $path => $section ) {
			self::merge_field_tree_section_schema( $schema, $path, $section );
		}

		unset( $schema['properties']['presentation_hints']['properties'] );

		return $schema;
	}

	/**
	 * Get a default schema for a top-level receipt section.
	 *
	 * @param string $key Top-level receipt data key.
	 *
	 * @return array<string, mixed>
	 */
	private static function get_default_section_schema( string $key ): array {
		if ( 'has_tax_summary' === $key ) {
			return array(
				'type'        => 'boolean',
				'description' => 'Whether tax_summary contains at least one row.',
			);
		}

		if ( \in_array( $key, array( 'lines', 'fees', 'shipping', 'discounts', 'tax_summary', 'payments', 'refunds' ), true ) ) {
			return array(
				'type'                 => 'array',
				'items'                => array(
					'type'                 => 'object',
					'additionalProperties' => true,
					'properties'           => array(),
				),
				'additionalProperties' => true,
			);
		}

		return array(
			'type'                 => 'object',
			'additionalProperties' => true,
			'properties'           => array(),
		);
	}

	/**
	 * Merge a template editor field-tree section into the JSON Schema.
	 *
	 * @param array<string, mixed> $schema  Full schema, passed by reference.
	 * @param string               $path    Dot path for the field-tree section.
	 * @param array<string, mixed> $section Field-tree section metadata.
	 *
	 * @return void
	 */
	private static function merge_field_tree_section_schema( array &$schema, string $path, array $section ): void {
		$segments = explode( '.', $path );
		$top_key  = array_shift( $segments );

		if ( ! \is_string( $top_key ) || '' === $top_key ) {
			return;
		}

		if ( ! isset( $schema['properties'][ $top_key ] ) ) {
			$schema['properties'][ $top_key ] = self::get_default_section_schema( $top_key );
		}

		$target                    =& $schema['properties'][ $top_key ];
		$target_is_collection_item = false;

		if ( 'array' === ( $target['type'] ?? null ) ) {
			$target                    =& $target['items'];
			$target_is_collection_item = true;
		}

		foreach ( $segments as $segment ) {
			if ( ! isset( $target['properties'][ $segment ] ) ) {
				$target['properties'][ $segment ] = array(
					'type'                 => 'object',
					'additionalProperties' => true,
					'properties'           => array(),
				);
			}
			$target =& $target['properties'][ $segment ];
		}

		$target['description'] = isset( $section['label'] ) ? (string) $section['label'] : $path;

		if ( isset( $section['type'] ) && empty( $section['fields'] ) && empty( $segments ) ) {
			$target = self::field_metadata_to_json_schema( $section );
			return;
		}

		if ( ! empty( $section['is_array'] ) && ! $target_is_collection_item ) {
			$target['type']  = 'array';
			$target['items'] = $target['items'] ?? array(
				'type'                 => 'object',
				'additionalProperties' => true,
				'properties'           => array(),
			);

			// Strip object-only keywords that may have been seeded by the
			// segment-walk above; they are invalid on an array schema.
			unset( $target['additionalProperties'], $target['properties'] );
		} else {
			$target['type']                 = 'object';
			$target['additionalProperties'] = true;
			$target['properties']           = $target['properties'] ?? array();
		}

		$field_target =& $target;
		if ( 'array' === ( $target['type'] ?? null ) ) {
			$field_target =& $target['items'];
		}

		foreach ( $section['fields'] ?? array() as $field_name => $field ) {
			$field_target['properties'][ $field_name ] = self::field_metadata_to_json_schema( $field );
		}
	}

	/**
	 * Convert one field-tree field to a JSON Schema property.
	 *
	 * @param array<string,mixed> $field Field metadata.
	 *
	 * @return array<string,mixed>
	 */
	private static function field_metadata_to_json_schema( array $field ): array {
		$type        = isset( $field['type'] ) ? (string) $field['type'] : 'string';
		$schema_type = self::field_type_to_json_type( $type );

		// Honor a nullable flag from the field-tree metadata: producers may
		// legitimately emit null for a field whose JSON Schema type would
		// otherwise reject it (e.g. refunds[].refunded_by_id when no user).
		if ( ! empty( $field['nullable'] ) ) {
			if ( \is_array( $schema_type ) ) {
				if ( ! \in_array( 'null', $schema_type, true ) ) {
					$schema_type[] = 'null';
				}
			} else {
				$schema_type = array( $schema_type, 'null' );
			}
		}

		$schema = array(
			'type'        => $schema_type,
			'description' => isset( $field['label'] ) ? (string) $field['label'] : '',
		);

		if ( array_key_exists( 'default', $field ) ) {
			$schema['default'] = $field['default'];
		}
		if ( 'object' === $type && ! empty( $field['fields'] ) ) {
			foreach ( $field['fields'] as $child_name => $child_field ) {
				$schema['properties'][ $child_name ] = self::field_metadata_to_json_schema( $child_field );
			}
		}

		if ( \in_array( $type, array( 'string[]', 'array' ), true ) ) {
			$schema['items'] = array( 'type' => 'string[]' === $type ? 'string' : array( 'string', 'number', 'boolean', 'object', 'array', 'null' ) );
		}

		if ( ! empty( $field['is_array'] ) && ! empty( $field['fields'] ) ) {
			$schema['type']  = 'array';
			$schema['items'] = array(
				'type'                 => 'object',
				'additionalProperties' => true,
				'properties'           => array(),
			);

			foreach ( $field['fields'] as $child_name => $child_field ) {
				$schema['items']['properties'][ $child_name ] = self::field_metadata_to_json_schema( $child_field );
			}
		}

		return $schema;
	}

	/**
	 * Map template field-tree scalar types to JSON Schema types.
	 *
	 * @param string $type Field-tree type.
	 *
	 * @return string|array<int,string>
	 */
	private static function field_type_to_json_type( string $type ) {
		switch ( $type ) {
			case 'number':
				return 'number';
			case 'boolean':
				return 'boolean';
			case 'money':
				return array( 'number', 'string' );
			case 'object':
				return 'object';
			case 'array':
			case 'string[]':
				return 'array';
			case 'string':
			default:
				return 'string';
		}
	}
}
