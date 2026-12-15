<?php
/**
 * Provides a Debit Card Payment Gateway.
 *
 * @package WCPOS\WooCommercePOS
 */

namespace WCPOS\WooCommercePOS\Gateways;

use WCPOS\WooCommercePOS\Payments\Mapped_Manual_Gateway;

/**
 * Debit card taken at the till, reported under the store's mapped WooCommerce gateway.
 */
class Debit extends Mapped_Manual_Gateway {
	/**
	 * Constructor for the gateway.
	 */
	public function __construct() {
		$this->setup_pos_gateway( 'pos_debit', /* translators: POS payment gateway label shown during checkout. */ __( 'Debit card', 'woocommerce-pos' ) );
	}
}
