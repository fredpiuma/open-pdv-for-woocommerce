<?php
/**
 * Provides a PIX Payment Gateway.
 *
 * @package OpenPDV
 */

namespace OpenPDV\Gateways;

use OpenPDV\Payments\Mapped_Manual_Gateway;

/**
 * PIX taken at the till, reported under the store's mapped WooCommerce gateway.
 */
class Pix extends Mapped_Manual_Gateway {
	/**
	 * Constructor for the gateway.
	 */
	public function __construct() {
		$this->setup_pos_gateway( 'pos_pix', /* translators: POS payment gateway label shown during checkout. */ __( 'PIX', 'open-pdv-for-woocommerce' ) );
	}
}
