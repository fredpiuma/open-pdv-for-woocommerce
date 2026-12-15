<?php
/**
 * Product_Helpers.
 *
 * @package OpenPDV
 */

namespace OpenPDV\API\V1\Traits;

use WC_Product;
use WC_Product_Variation;
use OpenPDV\Services\Barcode_Field;
use OpenPDV\Services\Settings;

trait Product_Helpers {
	/**
	 * Get custom barcode postmeta.
	 *
	 * Thin delegate to {@see Barcode_Field}, THE owner of the barcode-key
	 * decision. Kept as a public trait method because Pro subclasses inherit it.
	 *
	 * @param WC_Product|WC_Product_Variation $object The product object.
	 *
	 * @return string
	 */
	public function open_pdv_get_barcode( $object ) {
		return Barcode_Field::read( $object );
	}

	/**
	 * Whether the POS-only products feature is enabled.
	 *
	 * @return bool
	 */
	public function open_pdv_pos_only_products_enabled() {
		return Settings::instance()->pos_only_products_enabled();
	}
}
