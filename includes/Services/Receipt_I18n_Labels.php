<?php
/**
 * Receipt i18n label dictionary.
 *
 * Provides translated label strings for receipt templates.
 * Used by Receipt_Data_Builder and Preview_Receipt_Builder to populate
 * the i18n section of receipt data, and by the gallery install step
 * to translate interpolated strings at copy-time.
 *
 * @package OpenPDV\Services
 */

namespace OpenPDV\Services;

use OpenPDV\i18n;

/**
 * Receipt_I18n_Labels class.
 */
class Receipt_I18n_Labels {

	/**
	 * Get all standalone receipt labels, translated for the current locale.
	 *
	 * These are referenced in templates as {{i18n.key}}.
	 *
	 * @param string $locale Optional locale to use while resolving labels.
	 *
	 * @return array<string, string> Map of label key => translated string.
	 */
	public static function get_labels( string $locale = '' ): array {
		if ( '' !== $locale && get_locale() !== $locale && function_exists( 'switch_to_locale' ) && switch_to_locale( $locale ) ) {
			try {
				new i18n();

				return self::get_labels();
			} finally {
				restore_previous_locale();
			}
		}

		return array(
			// Closure headings and row labels.
			'discounts' => __( 'Discounts', 'open-pdv-for-woocommerce' ),
			'items_sold' => __( 'Items sold', 'open-pdv-for-woocommerce' ),
			'average_sale' => __( 'Average sale', 'open-pdv-for-woocommerce' ),
			'drawer_openings' => __( 'Drawer openings', 'open-pdv-for-woocommerce' ),
			'variance_note' => __( 'Difference note', 'open-pdv-for-woocommerce' ),
			'denominations' => __( 'Count by denomination', 'open-pdv-for-woocommerce' ),
			'pieces' => __( 'Pieces', 'open-pdv-for-woocommerce' ),
			'closure_subtitle' => /* translators: Line printed below the numbered closure title. */ __( 'Session closed · totals reset', 'open-pdv-for-woocommerce' ),
			'x_report_subtitle' => /* translators: Tells the cashier this interim print does not close the session. */ __( 'Interim report · not a closure · totals continue', 'open-pdv-for-woocommerce' ),
			'management_report' => /* translators: Legal footer for non-fiscal management prints, including Poland and Italy. */ __( 'Management report, not a fiscal document', 'open-pdv-for-woocommerce' ),
			'record_hash' => __( 'Open PDV record hash', 'open-pdv-for-woocommerce' ),
			'cashier_signature' => __( 'Cashier signature', 'open-pdv-for-woocommerce' ),
			'manager_signature' => __( 'Manager signature', 'open-pdv-for-woocommerce' ),
			'count_slip' => __( 'Count slip', 'open-pdv-for-woocommerce' ),
			'counters' => __( 'Counters', 'open-pdv-for-woocommerce' ),
			'net_sales' => __( 'Net sales', 'open-pdv-for-woocommerce' ),
			'cash' => __( 'Cash', 'open-pdv-for-woocommerce' ),
			'handover_slip' => __( 'Hand-over slip', 'open-pdv-for-woocommerce' ),
			'handover_subtitle' => __( 'Drawer handed over · session continues', 'open-pdv-for-woocommerce' ),
			'handed_over_by' => __( 'Handed over by', 'open-pdv-for-woocommerce' ),
			'taken_over_by' => __( 'Taken over by', 'open-pdv-for-woocommerce' ),
			'x_report' => __( 'X-report', 'open-pdv-for-woocommerce' ),
			'closure' => __( 'Closure', 'open-pdv-for-woocommerce' ),
			'opened' => __( 'Opened', 'open-pdv-for-woocommerce' ),
			'closed' => __( 'Closed', 'open-pdv-for-woocommerce' ),
			'approver' => __( 'Approver', 'open-pdv-for-woocommerce' ),
			'opening_float' => __( 'Opening float', 'open-pdv-for-woocommerce' ),
			'expected' => __( 'Expected', 'open-pdv-for-woocommerce' ),
			'counted' => __( 'Counted', 'open-pdv-for-woocommerce' ),
			'variance' => __( 'Variance', 'open-pdv-for-woocommerce' ),
			'tenders' => __( 'Tenders', 'open-pdv-for-woocommerce' ),
			'tender' => __( 'Tender', 'open-pdv-for-woocommerce' ),
			'cash_movements' => __( 'Cash movements', 'open-pdv-for-woocommerce' ),
			'time' => __( 'Time', 'open-pdv-for-woocommerce' ),
			'type' => __( 'Type', 'open-pdv-for-woocommerce' ),
			'reason' => __( 'Reason', 'open-pdv-for-woocommerce' ),
			'sales' => __( 'Sales', 'open-pdv-for-woocommerce' ),
			'period_sales' => __( 'Period sales', 'open-pdv-for-woocommerce' ),
			'period_refunds' => __( 'Period refunds', 'open-pdv-for-woocommerce' ),
			'transactions' => __( 'Transactions', 'open-pdv-for-woocommerce' ),
			'refunds' => __( 'Refunds', 'open-pdv-for-woocommerce' ),
			'corrections' => __( 'Corrections', 'open-pdv-for-woocommerce' ),
			'payment_method' => __( 'Payment method', 'open-pdv-for-woocommerce' ),
			'cashiers' => __( 'Cashiers', 'open-pdv-for-woocommerce' ),
			'tax_rates' => __( 'Tax rates', 'open-pdv-for-woocommerce' ),
			'tax_rate' => __( 'Tax rate', 'open-pdv-for-woocommerce' ),
			'net' => __( 'Net', 'open-pdv-for-woocommerce' ),
			'gross' => __( 'Gross', 'open-pdv-for-woocommerce' ),
			'perpetual_totals' => __( 'Perpetual totals', 'open-pdv-for-woocommerce' ),
			'perpetual_sales' => __( 'Perpetual sales', 'open-pdv-for-woocommerce' ),
			'perpetual_refunds' => __( 'Perpetual refunds', 'open-pdv-for-woocommerce' ),
			'unsynced_sales' => __( 'sales not yet on the server', 'open-pdv-for-woocommerce' ),
			'short' => __( 'Short', 'open-pdv-for-woocommerce' ),
			'over' => __( 'Over', 'open-pdv-for-woocommerce' ),
			'exact' => __( 'Exact', 'open-pdv-for-woocommerce' ),
			'voided' => __( 'Voided', 'open-pdv-for-woocommerce' ),
			'paid_in' => __( 'Paid in', 'open-pdv-for-woocommerce' ),
			'paid_out' => __( 'Paid out', 'open-pdv-for-woocommerce' ),
			'no_sale' => __( 'No sale', 'open-pdv-for-woocommerce' ),
			'void' => __( 'Void', 'open-pdv-for-woocommerce' ),

			'generated' => __( 'Generated', 'open-pdv-for-woocommerce' ),

			// Order meta.
			'order'                  => /* translators: Receipt label for the order number or order reference. */ __( 'Order', 'open-pdv-for-woocommerce' ),
			'date'                   => /* translators: Receipt label for the sale/order date. */ __( 'Date', 'open-pdv-for-woocommerce' ),
			'invoice_no'             => /* translators: Receipt label for an invoice number. */ __( 'Invoice No.', 'open-pdv-for-woocommerce' ),
			'reference'              => /* translators: Receipt label for a reference code, transaction reference, or document reference. */ __( 'Reference', 'open-pdv-for-woocommerce' ),

			// People.
			'cashier'                => /* translators: Receipt label for the POS cashier/operator who served the customer. */ __( 'Cashier', 'open-pdv-for-woocommerce' ),
			'customer'               => /* translators: Receipt label for the customer name or customer details. */ __( 'Customer', 'open-pdv-for-woocommerce' ),
			'customer_tax_id'        => /* translators: Receipt label for one customer tax/VAT/GST identification number. */ __( 'Customer Tax ID', 'open-pdv-for-woocommerce' ),
			'customer_tax_ids'       => /* translators: Receipt section label for multiple customer tax/VAT/GST identification numbers. */ __( 'Customer Tax IDs', 'open-pdv-for-woocommerce' ),
			'tax_id_eu_vat'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'VAT Number', 'open-pdv-for-woocommerce' ),
			'tax_id_gb_vat'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'VAT Number', 'open-pdv-for-woocommerce' ),
			'tax_id_sa_vat'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'VAT Number', 'open-pdv-for-woocommerce' ),
			'tax_id_au_abn'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'ABN', 'open-pdv-for-woocommerce' ),
			'tax_id_br_cpf'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'CPF', 'open-pdv-for-woocommerce' ),
			'tax_id_br_cnpj'         => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'CNPJ', 'open-pdv-for-woocommerce' ),
			'tax_id_in_gst'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'GSTIN', 'open-pdv-for-woocommerce' ),
			'tax_id_it_cf'           => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'Codice Fiscale', 'open-pdv-for-woocommerce' ),
			'tax_id_it_piva'         => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'Partita IVA', 'open-pdv-for-woocommerce' ),
			'tax_id_es_nif'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'NIF', 'open-pdv-for-woocommerce' ),
			'tax_id_ar_cuit'         => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'CUIT', 'open-pdv-for-woocommerce' ),
			'tax_id_ca_gst_hst'      => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'GST/HST', 'open-pdv-for-woocommerce' ),
			'tax_id_us_ein'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'EIN', 'open-pdv-for-woocommerce' ),
			'tax_id_other'           => /* translators: Receipt label for a store tax/VAT/GST/business identification number. */ __( 'Tax ID', 'open-pdv-for-woocommerce' ),

			// Store tax IDs.
			'store_tax_ids'                      => /* translators: Receipt section label for store tax/VAT/GST/business identification numbers. */ __( 'Tax IDs', 'open-pdv-for-woocommerce' ),
			// Store tax-ID per-type labels (separate namespace from customer-side
			// tax_id_<type> keys added in PR #850 — same type can need different
			// display copy on the store line vs the customer line per locale).
			'store_tax_id_label_eu_vat'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'VAT ID', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_gb_vat'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'VAT No.', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_sa_vat'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'VAT No.', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_au_abn'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'ABN', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_br_cpf'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'CPF', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_br_cnpj'         => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'CNPJ', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_in_gst'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'GSTIN', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_it_cf'           => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'Codice Fiscale', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_it_piva'         => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'P.IVA', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_es_nif'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'NIF', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_ar_cuit'         => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'CUIT', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_ca_gst_hst'      => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'GST/HST No.', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_us_ein'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'EIN', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_de_ust_id'       => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'USt-IdNr.', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_de_steuernummer' => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'Steuernummer', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_de_hrb'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'HRB', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_nl_kvk'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'KVK', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_fr_siret'        => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'SIRET', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_fr_siren'        => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'SIREN', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_gb_company'      => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'Company No.', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_ch_uid'          => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'UID', 'open-pdv-for-woocommerce' ),
			'store_tax_id_label_other'           => /* translators: Receipt label for a store tax/VAT/GST/business identification number of this type. */ __( 'Tax ID', 'open-pdv-for-woocommerce' ),

			// Customer tax-ID labels — mirror the store-side keys so customer.tax_ids[]
			// renders with the same per-type labels (ABN, VAT ID, NIF, GSTIN, etc.) the
			// receipt header uses for the store. Resolved by Receipt_Data_Builder via
			// the shared tax-id-label helper. Stores in the wild may want to translate
			// these differently for the bill-to block (e.g. "Customer ABN") — splitting
			// the namespace lets them.
			'customer_tax_id_label_eu_vat'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'VAT ID', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_gb_vat'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'VAT No.', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_sa_vat'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'VAT No.', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_au_abn'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'ABN', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_br_cpf'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'CPF', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_br_cnpj'         => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'CNPJ', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_in_gst'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'GSTIN', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_it_cf'           => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'Codice Fiscale', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_it_piva'         => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'P.IVA', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_es_nif'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'NIF', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_ar_cuit'         => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'CUIT', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_ca_gst_hst'      => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'GST/HST No.', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_us_ein'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'EIN', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_de_ust_id'       => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'USt-IdNr.', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_de_steuernummer' => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'Steuernummer', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_de_hrb'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'HRB', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_nl_kvk'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'KVK', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_fr_siret'        => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'SIRET', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_fr_siren'        => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'SIREN', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_gb_company'      => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'Company No.', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_ch_uid'          => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'UID', 'open-pdv-for-woocommerce' ),
			'customer_tax_id_label_other'           => /* translators: Receipt label for a customer tax/VAT/GST/business identification number of this type. */ __( 'Tax ID', 'open-pdv-for-woocommerce' ),

			'prepared_for'           => /* translators: Receipt/quote label for the customer or recipient the document was prepared for. */ __( 'Prepared For', 'open-pdv-for-woocommerce' ),
			'processed_by'           => /* translators: Receipt label for the staff member/cashier who processed the order. */ __( 'Processed by', 'open-pdv-for-woocommerce' ),

			// Addresses.
			'bill_to'                => /* translators: Receipt/invoice address heading for the billing customer. */ __( 'Bill To', 'open-pdv-for-woocommerce' ),
			'ship_to'                => /* translators: Receipt/invoice address heading for the shipping recipient. */ __( 'Ship To', 'open-pdv-for-woocommerce' ),
			'billed_to'              => /* translators: Receipt/invoice address heading for the customer being billed. */ __( 'Billed To', 'open-pdv-for-woocommerce' ),
			'billing_address'        => /* translators: Receipt/invoice address heading for the billing address. */ __( 'Billing Address', 'open-pdv-for-woocommerce' ),

			// Table headers.
			'item'                   => /* translators: Receipt table column heading for product/item name. */ __( 'Item', 'open-pdv-for-woocommerce' ),
			'sku'                    => /* translators: Receipt table column heading for product SKU/reference code. */ __( 'SKU', 'open-pdv-for-woocommerce' ),
			'qty'                    => /* translators: Receipt table column heading for quantity. */ __( 'Qty', 'open-pdv-for-woocommerce' ),
			'unit_price'             => /* translators: Receipt table column heading for unit price. */ __( 'Unit Price', 'open-pdv-for-woocommerce' ),
			'regular_price'          => /* translators: Receipt label for the original or regular product price. */ __( 'Regular price', 'open-pdv-for-woocommerce' ),
			'selling_price'          => /* translators: Receipt label for the product selling price before coupons. */ __( 'Selling price', 'open-pdv-for-woocommerce' ),
			'savings'                => /* translators: Receipt label for money saved from the regular price. */ __( 'Savings', 'open-pdv-for-woocommerce' ),
			'total_saved'            => /* translators: Receipt total-row label for coupon discounts plus savings from regular prices. */ __( 'Total saved', 'open-pdv-for-woocommerce' ),
			'unit_excl'              => /* translators: Receipt table column heading for unit price excluding tax/VAT/GST. */ __( 'Unit (excl.)', 'open-pdv-for-woocommerce' ),
			'total_excl'             => /* translators: Receipt table column heading for line total excluding tax/VAT/GST. */ __( 'Total (excl.)', 'open-pdv-for-woocommerce' ),
			'discount'               => /* translators: Receipt label for discount amount or discount line. */ __( 'Discount', 'open-pdv-for-woocommerce' ),
			'packed'                 => /* translators: Packing slip label indicating an item/order has been packed. */ __( 'Packed', 'open-pdv-for-woocommerce' ),
			'packed_by'              => /* translators: Standalone label used in printed receipt templates — heading above a signature block where the warehouse picker signs/dates the slip. */ __( 'Packed By', 'open-pdv-for-woocommerce' ),
			'signed_name'            => /* translators: Standalone label used in printed receipt templates — sublabel under a blank signature line indicating the printed name field. */ __( 'Name', 'open-pdv-for-woocommerce' ),

			// Short receipt table headers.
			'item_short'             => /* translators: Short receipt table header for product/item name. Keep very short, ideally 3–8 characters. */ _x( 'Item', 'short receipt table header', 'open-pdv-for-woocommerce' ),
			'sku_short'              => /* translators: Short receipt table header for SKU/reference/product code. Keep very short. */ _x( 'SKU', 'short receipt table header', 'open-pdv-for-woocommerce' ),
			'qty_short'              => /* translators: Short receipt table header for quantity. Keep very short. */ _x( 'Qty', 'short receipt table header', 'open-pdv-for-woocommerce' ),
			'unit_excl_short'        => /* translators: Short receipt table header for unit price excluding tax/VAT/GST. Keep compact for narrow receipt columns. */ _x( 'Unit excl.', 'short receipt table header', 'open-pdv-for-woocommerce' ),
			'tax_rate_short'         => /* translators: Short receipt table header for tax/VAT/GST rate percentage, not tax amount. Keep compact for narrow receipt columns. */ _x( 'Tax %', 'short receipt table header: tax rate percentage', 'open-pdv-for-woocommerce' ),
			'tax_amount_short'       => /* translators: Short receipt table header for tax/VAT/GST amount, not tax rate. Keep compact for narrow receipt columns. */ _x( 'Tax', 'short receipt table header: tax amount', 'open-pdv-for-woocommerce' ),
			'total_incl_tax_short'   => /* translators: Short receipt table header for line total including tax/VAT/GST. Keep compact for narrow receipt columns. */ _x( 'Total incl.', 'short receipt table header', 'open-pdv-for-woocommerce' ),
			'taxable_excl_short'     => /* translators: Short receipt table header for taxable amount excluding tax/VAT/GST. Keep compact for narrow receipt columns. */ _x( 'Taxable excl.', 'short receipt table header', 'open-pdv-for-woocommerce' ),
			'taxable_incl_short'     => /* translators: Short receipt table header for taxable amount including tax/VAT/GST. Keep compact for narrow receipt columns. */ _x( 'Taxable incl.', 'short receipt table header', 'open-pdv-for-woocommerce' ),

			// Totals.
			'subtotal'               => /* translators: Receipt total-row label for the order subtotal before final total adjustments. */ __( 'Subtotal', 'open-pdv-for-woocommerce' ),
			'subtotal_excl_tax'      => /* translators: Receipt total-row label for the subtotal excluding tax/VAT/GST. */ __( 'Subtotal (excl. tax)', 'open-pdv-for-woocommerce' ),
			'total'                  => /* translators: Receipt total-row label for the final amount due/paid for the order. */ __( 'Total', 'open-pdv-for-woocommerce' ),
			'total_tax'              => /* translators: Receipt total-row label for the total tax/VAT/GST amount. */ __( 'Total Tax', 'open-pdv-for-woocommerce' ),
			'included_tax'           => /* translators: Standalone label used in printed receipt templates for tax amounts already included in displayed prices. */ __( 'Tax included', 'open-pdv-for-woocommerce' ),
			'total_incl_tax'         => /* translators: Receipt total-row label for the order total including tax/VAT/GST. */ __( 'Total (incl. tax)', 'open-pdv-for-woocommerce' ),
			'grand_total_incl_tax'   => /* translators: Receipt total-row label for the grand total including tax/VAT/GST. */ __( 'Grand Total (incl. tax)', 'open-pdv-for-woocommerce' ),
			'tax'                    => /* translators: Receipt label for tax/VAT/GST amount, not a tax rate percentage. */ __( 'Tax', 'open-pdv-for-woocommerce' ),
			'paid'                   => /* translators: Receipt payment-section heading for amounts already paid by the customer. */ __( 'Paid', 'open-pdv-for-woocommerce' ),
			'paid_via'               => /* translators: Receipt label prefix shown before a payment method, for example "Paid via Cash". */ __( 'Paid via', 'open-pdv-for-woocommerce' ),
			'tendered'               => /* translators: Standalone receipt/payment label meaning money received from the customer at checkout. Use the target-language equivalent of "Received" as a concise label; do not use wording that means "Amount paid/deposited", and do not use procurement tender/bid language. */ __( 'Tendered', 'open-pdv-for-woocommerce' ),
			'change'                 => /* translators: Receipt/payment label for cash returned to the customer when the received amount is greater than the total; not "change" meaning modify. */ __( 'Change', 'open-pdv-for-woocommerce' ),

			// Tax summary.
			'tax_summary'            => /* translators: Receipt section heading for the tax/VAT/GST breakdown. */ __( 'Tax Summary', 'open-pdv-for-woocommerce' ),
			'taxable_excl'           => /* translators: Receipt tax summary label for taxable amount excluding tax/VAT/GST. */ __( 'Taxable (excl.)', 'open-pdv-for-woocommerce' ),
			'tax_amount'             => /* translators: Receipt tax summary label for tax/VAT/GST amount, not a tax rate percentage. */ __( 'Tax Amount', 'open-pdv-for-woocommerce' ),
			'taxable_incl'           => /* translators: Receipt tax summary label for taxable amount including tax/VAT/GST. */ __( 'Taxable (incl.)', 'open-pdv-for-woocommerce' ),

			// Document titles.
			'invoice'                => /* translators: Document title printed at the top of an invoice template. */ __( 'Invoice', 'open-pdv-for-woocommerce' ),
			'tax_invoice'            => /* translators: Document title printed at the top of a tax invoice/VAT invoice template. */ __( 'Tax Invoice', 'open-pdv-for-woocommerce' ),
			'quote'                  => /* translators: Document title for a quotation/estimate, not a receipt or completed purchase. */ __( 'Quote', 'open-pdv-for-woocommerce' ),
			'receipt'                => /* translators: Document title printed at the top of a completed sale receipt. */ __( 'Receipt', 'open-pdv-for-woocommerce' ),
			'gift_receipt'           => /* translators: Document title for a gift receipt that usually hides prices. */ __( 'Gift Receipt', 'open-pdv-for-woocommerce' ),
			'credit_note'            => /* translators: Document title for a credit note/refund document. */ __( 'Credit Note', 'open-pdv-for-woocommerce' ),
			'packing_slip'           => /* translators: Document title for a packing slip used to pick/pack shipped items. */ __( 'Packing Slip', 'open-pdv-for-woocommerce' ),

			// Returned items.
			'returned_items'         => /* translators: Receipt section heading for products returned/refunded from the order. */ __( 'Returned Items', 'open-pdv-for-woocommerce' ),
			'amount'                 => /* translators: Generic receipt column/field label for a monetary amount. */ __( 'Amount', 'open-pdv-for-woocommerce' ),
			'total_refunded'         => /* translators: Receipt total-row label for the total amount refunded to the customer. */ __( 'Total Refunded', 'open-pdv-for-woocommerce' ),
			'refunded'               => /* translators: Receipt label for an amount refunded to the customer. */ __( 'Refunded', 'open-pdv-for-woocommerce' ),
			'net_total'              => /* translators: Receipt total-row label for total after subtracting refunds. */ __( 'Net Total', 'open-pdv-for-woocommerce' ),

			// Section labels.
			'customer_note'          => /* translators: Receipt section heading for a note/message supplied by or about the customer. */ __( 'Customer Note', 'open-pdv-for-woocommerce' ),
			'terms_and_conditions'   => /* translators: Receipt section heading for sale terms and conditions text. */ __( 'Terms & Conditions', 'open-pdv-for-woocommerce' ),
			'a_message_for_you'      => /* translators: Receipt section heading for a short merchant message to the customer. */ __( 'A message for you', 'open-pdv-for-woocommerce' ),
			'details'                => /* translators: Standalone label used in printed receipt templates — column heading for invoice meta (issued date, cashier, currency). */ __( 'Details', 'open-pdv-for-woocommerce' ),
			'issued'                 => /* translators: Standalone label used in printed receipt templates — date the invoice was issued. */ __( 'Issued', 'open-pdv-for-woocommerce' ),

			// Payment instructions — used by the Invoice template to render a
			// "How to pay" panel guarded by {{#order.needs_payment}}.
			'amount_due'             => /* translators: Standalone label used in printed receipt templates — large amount-due heading on unpaid invoices. */ __( 'Amount due', 'open-pdv-for-woocommerce' ),
			'how_to_pay'             => /* translators: Standalone label used in printed receipt templates — section heading for payment instructions on unpaid invoices. */ __( 'How to pay', 'open-pdv-for-woocommerce' ),
			'bank_transfer'          => /* translators: Standalone label used in printed receipt templates — subheading for the bank-transfer column under "How to pay". */ __( 'Bank transfer', 'open-pdv-for-woocommerce' ),
			'pay_online'             => /* translators: Standalone label used in printed receipt templates — subheading for the online-payment column under "How to pay". */ __( 'Pay online', 'open-pdv-for-woocommerce' ),
			'scan_qr_or_visit'       => /* translators: Standalone label used in printed receipt templates — instruction shown next to a pay-now QR code, followed by the payment URL. */ __( 'Scan the QR code, or visit:', 'open-pdv-for-woocommerce' ),
			'account'                => /* translators: Standalone label used in printed receipt templates — bank-transfer field label for the account name. */ __( 'Account', 'open-pdv-for-woocommerce' ),

			// Footers.
			'thank_you'              => /* translators: Short receipt footer message thanking the customer. */ __( 'Thank you!', 'open-pdv-for-woocommerce' ),
			'thank_you_purchase'     => /* translators: Receipt footer message thanking the customer for a completed purchase. */ __( 'Thank you for your purchase!', 'open-pdv-for-woocommerce' ),
			'thank_you_shopping'     => /* translators: Receipt footer message thanking the customer for shopping at the store. */ __( 'Thank you for shopping with us!', 'open-pdv-for-woocommerce' ),
			'thank_you_business'     => /* translators: Receipt footer message thanking the customer for their business. */ __( 'Thank you for your business.', 'open-pdv-for-woocommerce' ),
			'gift_return_policy'     => /* translators: Gift receipt footer explaining the return/exchange period. */ __( 'Items may be returned or exchanged within 30 days with this receipt.', 'open-pdv-for-woocommerce' ),
			'quote_validity'         => /* translators: Quote document footer explaining validity period and that the quote is not a receipt. */ __( 'This quote is valid for 30 days from the date of issue. Prices are subject to change after the validity period. This is not a receipt or confirmation of purchase.', 'open-pdv-for-woocommerce' ),
			'quote_not_receipt'      => /* translators: Quote document notice clarifying it is not a completed-sale receipt. */ __( 'This is a quote, not a receipt', 'open-pdv-for-woocommerce' ),
			'return_retain_receipt'  => /* translators: Receipt footer asking the customer to keep the receipt for returns/records. */ __( 'Please retain this receipt for your records.', 'open-pdv-for-woocommerce' ),

			// Thermal / kitchen.
			'kitchen'                => /* translators: Kitchen ticket document label for food/drink preparation; keep concise and uppercase if natural in the target language. */ __( 'KITCHEN', 'open-pdv-for-woocommerce' ),

			// Fiscal.
			'signature'              => /* translators: Receipt label for a customer or staff signature line. */ __( 'Signature', 'open-pdv-for-woocommerce' ),
			'document_type'          => /* translators: Fiscal receipt label for document type/category. */ __( 'Document Type', 'open-pdv-for-woocommerce' ),
			'copy'                   => /* translators: Fiscal receipt label for a printed copy of a document. */ __( 'COPY', 'open-pdv-for-woocommerce' ),
			'copy_number'            => /* translators: Fiscal receipt label for copy number/sequence. */ __( 'Copy No.', 'open-pdv-for-woocommerce' ),
			'reprint'                => /* translators: Fiscal receipt label marking a document printed again after the original. */ __( 'Reprint', 'open-pdv-for-woocommerce' ),
			'register'               => /* translators: Fiscal receipt label for the till (register) that rang the sale. */ __( 'Register', 'open-pdv-for-woocommerce' ),
			'sale_time'              => /* translators: Fiscal receipt label for the time the sale was rung at the till, in the till's own zone. */ __( 'Sale time', 'open-pdv-for-woocommerce' ),
			'document_refund'        => /* translators: Fiscal receipt heading for a refund document (credit note). */ __( 'Refund', 'open-pdv-for-woocommerce' ),
			'corrects'               => /* translators: Receipt label preceding the identity of the sale corrected by a refund. */ __( 'Corrects', 'open-pdv-for-woocommerce' ),
			'refunded_to'            => /* translators: Refund receipt payment-section heading identifying where money was returned. */ __( 'Refunded to', 'open-pdv-for-woocommerce' ),
			'document_void'          => /* translators: Fiscal receipt heading for a void document (a sale cancelled before completion). */ __( 'Void', 'open-pdv-for-woocommerce' ),
			'document_cancellation'  => /* translators: Fiscal receipt heading for a cancellation document (a completed sale later cancelled). */ __( 'Cancelled', 'open-pdv-for-woocommerce' ),
			'software'               => /* translators: Fiscal receipt label preceding the software name and version that produced the receipt. */ __( 'Software', 'open-pdv-for-woocommerce' ),

			// Order meta + footer (used by detailed-receipt header / order column / footer).
			'status'                 => /* translators: Receipt label for order/document status. */ __( 'Status', 'open-pdv-for-woocommerce' ),
			'completed'              => /* translators: Receipt status value meaning the order/document is completed. */ __( 'Completed', 'open-pdv-for-woocommerce' ),
			'printed'                => /* translators: Receipt status value meaning the document has been printed. */ __( 'Printed', 'open-pdv-for-woocommerce' ),
			'opening_hours'          => /* translators: Receipt label for the store business opening hours. */ __( 'Opening Hours', 'open-pdv-for-woocommerce' ),

			// Customer display.
			'welcome'            => /* translators: Customer-facing display label welcoming the customer. */ __(
				'Welcome',
				'open-pdv-for-woocommerce'
			),
			'greeting'           => /* translators: Customer-facing display label used before the first name, as in "Hi {first name}!". */ __(
				'Hi',
				'open-pdv-for-woocommerce'
			),
			'your_items'         => /* translators: Customer-facing display label heading the item list. */ __(
				'Your items',
				'open-pdv-for-woocommerce'
			),
			'items_appear_here'  => /* translators: Customer-facing display label for an empty item list. */ __(
				'Your items will appear here',
				'open-pdv-for-woocommerce'
			),
			'you_saved'          => /* translators: Customer-facing display label before the savings amount, as in "You saved $15.00". */ __(
				'You saved',
				'open-pdv-for-woocommerce'
			),
			'paid_so_far'        => /* translators: Customer-facing display label for the amount already paid. */ __(
				'Paid so far',
				'open-pdv-for-woocommerce'
			),
			'present_card'       => /* translators: Customer-facing display label prompting card presentation. */ __(
				'Please present your card',
				'open-pdv-for-woocommerce'
			),
			'approved'           => /* translators: Customer-facing display label for an approved payment. */ __(
				'Approved',
				'open-pdv-for-woocommerce'
			),
			'declined'           => /* translators: Customer-facing display label for a declined payment. */ __(
				'Declined',
				'open-pdv-for-woocommerce'
			),
			'try_another_card'   => /* translators: Customer-facing display label after a declined payment. */ __(
				'Please try another card or ask staff',
				'open-pdv-for-woocommerce'
			),
			'paid_in_full'       => /* translators: Customer-facing display label confirming full payment. */ __(
				'Paid in full',
				'open-pdv-for-woocommerce'
			),
		);
	}

	/**
	 * Get interpolated phrases for copy-time translation.
	 *
	 * Each entry maps the English phrase (as it appears in gallery templates,
	 * with Mustache variables intact) to a translatable format string.
	 * At copy-time, the format string is translated via __() and %s placeholders
	 * are replaced with the original Mustache variable(s).
	 *
	 * Structure: 'English phrase with {{var}}' => array(
	 *     'format'       => 'English phrase with %s',
	 *     'variables'    => array( '{{var}}' ),
	 * )
	 *
	 * @return array<string, array{format: string, variables: string[]}> Interpolated phrase map.
	 */
	public static function get_interpolated_phrases(): array {
		return array(
			'Tax ID: {{store.tax_id}}'         => array(
				/* translators: %s: store tax identification number */
				'format'    => __( 'Tax ID: %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{store.tax_id}}' ),
			),
			'Phone: {{store.phone}}'           => array(
				/* translators: %s: store phone number */
				'format'    => __( 'Phone: %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{store.phone}}' ),
			),
			'Email: {{store.email}}'           => array(
				/* translators: %s: store email address */
				'format'    => __( 'Email: %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{store.email}}' ),
			),
			'Paid via {{method_title}}'        => array(
				/* translators: %s: payment method name */
				'format'    => __( 'Paid via %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{method_title}}' ),
			),
			'Refunded via {{method_title}}'    => array(
				/* translators: %s: payment method name */
				'format'    => __( 'Refunded via %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{method_title}}' ),
			),
			'Served by {{cashier.name}}'       => array(
				/* translators: %s: cashier name */
				'format'    => __( 'Served by %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{cashier.name}}' ),
			),
			'Customer: {{customer.name}}'      => array(
				/* translators: %s: customer name */
				'format'    => __( 'Customer: %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{customer.name}}' ),
			),
			'Thank you, {{customer.name}}!'    => array(
				/* translators: %s: customer name */
				'format'    => __( 'Thank you, %s!', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{customer.name}}' ),
			),
			'Ref: {{transaction_id}}'          => array(
				/* translators: %s: payment transaction ID */
				'format'    => __( 'Ref: %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{transaction_id}}' ),
			),
			'Ref: #{{order.number}}'          => array(
				/* translators: %s: order number with # prefix */
				'format'    => __( 'Ref: %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '#{{order.number}}' ),
			),
			'Order #{{order.number}}'         => array(
				/* translators: %s: order number with # prefix */
				'format'    => __( 'Order %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '#{{order.number}}' ),
			),
			'SKU: {{sku}}'                     => array(
				/* translators: %s: product SKU */
				'format'    => __( 'SKU: %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{sku}}' ),
			),
			'Subtotal: {{line_subtotal_incl}}' => array(
				/* translators: %s: line subtotal amount */
				'format'    => __( 'Subtotal: %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{line_subtotal_incl}}' ),
			),
			'Discount: -{{discounts_incl}}'    => array(
				/* translators: %s: discount amount with minus sign */
				'format'    => __( 'Discount: %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '-{{discounts_incl}}' ),
			),
			'Taxable: {{taxable_amount_excl}}' => array(
				/* translators: %s: taxable amount */
				'format'    => __( 'Taxable: %s', 'open-pdv-for-woocommerce' ),
				'variables' => array( '{{taxable_amount_excl}}' ),
			),
		);
	}

	/**
	 * Translate interpolated phrases in template content.
	 *
	 * Replaces English phrases containing Mustache variables with
	 * their translated equivalents, preserving the Mustache variables.
	 *
	 * @param string $content Template content with English phrases.
	 *
	 * @return string Content with interpolated phrases translated.
	 */
	public static function translate_interpolated_phrases( string $content ): string {
		$phrases = self::get_interpolated_phrases();

		// Sort by key length descending to prevent substring replacement issues.
		uksort(
			$phrases,
			function ( $a, $b ) {
				return strlen( $b ) - strlen( $a );
			}
		);

		foreach ( $phrases as $english => $config ) {
			if ( false === strpos( $content, $english ) ) {
				continue;
			}

			// Build the translated string with Mustache variables re-inserted.
			// Handle both %s and %1$s numbered placeholders that translators may use.
			$translated = $config['format'];
			foreach ( $config['variables'] as $index => $variable ) {
				$numbered   = '%' . ( $index + 1 ) . '$s';
				$translated = str_replace( $numbered, $variable, $translated );
			}
			// Replace any remaining positional %s (single-variable case).
			if ( 1 === count( $config['variables'] ) ) {
				$translated = str_replace( '%s', $config['variables'][0], $translated );
			}
			$translated = self::normalize_contact_label_phrase( $english, $translated );

			$content = str_replace( $english, $translated, $content );
		}

		return $content;
	}

	/**
	 * Keep receipt contact labels consistent after copy-time translation.
	 *
	 * @param string $english    Source phrase.
	 * @param string $translated Translated phrase.
	 * @return string
	 */
	private static function normalize_contact_label_phrase( string $english, string $translated ): string {
		if ( 'Email: {{store.email}}' === $english ) {
			return preg_replace( '/\s*:\s*/', ': ', $translated, 1 ) ?? $translated;
		}

		if ( 'Phone: {{store.phone}}' === $english ) {
			return preg_replace( '/\s*:\s*/', ': ', $translated, 1 ) ?? $translated;
		}

		return $translated;
	}
}
