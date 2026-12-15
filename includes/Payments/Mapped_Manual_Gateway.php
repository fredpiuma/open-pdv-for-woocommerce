<?php
/**
 * Base class for manual POS gateways that report under another WooCommerce gateway.
 *
 * @package OpenPDV\Payments
 */

namespace OpenPDV\Payments;

\defined( 'ABSPATH' ) || die;

use WC_Order;
use OpenPDV\Services\Settings\Payment_Gateways_Section;
use WP_REST_Request;

/**
 * A till payment taken outside WooCommerce (for example PIX or a debit card on the
 * shop's own terminal). When the store maps it to one of its WooCommerce gateways, the
 * order is saved with that gateway's id and title, so WooCommerce reports group the
 * sale with the same method used at the online checkout.
 */
abstract class Mapped_Manual_Gateway extends Abstract_POS_Gateway {
	/**
	 * Order meta that keeps the POS gateway the sale was taken with.
	 */
	const META_POS_GATEWAY = '_pos_payment_gateway';

	/**
	 * The method id and title an order is saved under: the mapped WooCommerce gateway when the
	 * till gateway is mapped to an installed one, otherwise the values given.
	 *
	 * @param string $pos_id Till gateway id, for example `pos_pix`.
	 * @param string $title  Title the order would carry.
	 * @param WC_Order|null $order Order that keeps the till gateway in its meta.
	 * @return array{0:string,1:string}
	 */
	public static function reporting_method( string $pos_id, string $title, ?WC_Order $order = null ): array {
		$target_id = Payment_Gateways_Section::mapped_gateway_id( $pos_id );
		if ( '' === $target_id || $target_id === $pos_id || ! \function_exists( 'WC' ) || ! WC()->payment_gateways() ) {
			return array( $pos_id, $title );
		}
		$target = WC()->payment_gateways()->payment_gateways()[ $target_id ] ?? null;
		if ( ! $target instanceof \WC_Payment_Gateway ) {
			return array( $pos_id, $title );
		}
		if ( $order ) {
			$order->update_meta_data( self::META_POS_GATEWAY, $pos_id );
		}
		// A split sale keeps its combined title; a single method takes the mapped gateway's.
		return array( $target->id, false === strpos( $title, ' + ' ) ? $target->get_title() : $title );
	}

	/**
	 * Shared gateway setup.
	 *
	 * @param string $id    Gateway id.
	 * @param string $title Default title.
	 */
	protected function setup_pos_gateway( string $id, string $title ): void {
		$this->id          = $id;
		$this->title       = $title;
		$this->description = '';
		$this->icon        = '';
		$this->has_fields  = false;
		$this->enabled     = 'no';
		$this->supports    = array( 'products', 'refunds' );

		$this->register_pos_gateway_contract_hooks();
	}

	/**
	 * Nothing to collect at the till: the payment is taken on the shop's own terminal.
	 */
	public function payment_fields(): void {
		if ( $this->description ) {
			echo '<p>' . wp_kses_post( $this->description ) . '</p>';
		}
	}

	/**
	 * Process the payment.
	 *
	 * @param int $order_id Order ID.
	 *
	 * @return array
	 */
	public function process_payment( $order_id ) {
		$order = wc_get_order( $order_id );
		$this->apply_payment( $order );

		return array(
			'result'   => 'success',
			'redirect' => $this->get_return_url( $order ),
		);
	}

	/**
	 * Record the refund; no money is sent.
	 *
	 * @param int        $order_id Order ID.
	 * @param float|null $amount   Refund amount.
	 * @param string     $reason   Refund reason.
	 *
	 * @return bool
	 */
	public function process_refund( $order_id, $amount = null, $reason = '' ) {
		$this->add_recorded_refund_note( $order_id, $amount );
		return true;
	}

	/**
	 * Provider family identifier.
	 *
	 * @param WP_REST_Request|null $request Request object.
	 */
	public function get_pos_provider( ?WP_REST_Request $request = null ): string {
		return 'wcpos';
	}

	/**
	 * Process a POS checkout action.
	 *
	 * @param array                $state        Checkout state.
	 * @param string               $action       Checkout action.
	 * @param array                $payment_data Payment data.
	 * @param WC_Order             $order        Order object.
	 * @param WP_REST_Request|null $request      Request object.
	 *
	 * @return array|\WP_Error
	 */
	public function process_pos_checkout_action( array $state, string $action, array $payment_data, WC_Order $order, ?WP_REST_Request $request = null ) {
		if ( 'cancel' === $action ) {
			$state['status'] = 'cancelled';
			return $state;
		}

		if ( 'start' !== $action ) {
			return $state;
		}

		$this->apply_payment( $order );
		$state['status']        = 'completed';
		$state['provider_data'] = array(
			'mapped_gateway' => $order->get_payment_method(),
		);

		return $state;
	}

	/**
	 * Save the payment on the order, under the mapped WooCommerce gateway when there is one.
	 *
	 * @param WC_Order|false $order Order object.
	 */
	protected function apply_payment( $order ): void {
		if ( ! $order instanceof WC_Order ) {
			return;
		}

		$method_id    = $this->id;
		$method_title = $this->title;

		$target = $this->mapped_gateway();
		if ( null !== $target ) {
			$method_id    = $target->id;
			$method_title = $target->get_title();
		}

		$order->update_meta_data( self::META_POS_GATEWAY, $this->id );
		$order->set_payment_method( $method_id );
		$order->set_payment_method_title( $method_title );
		$order->payment_complete();
	}

	/**
	 * The WooCommerce gateway this POS gateway is mapped to, when it is installed.
	 *
	 * @return \WC_Payment_Gateway|null
	 */
	protected function mapped_gateway(): ?\WC_Payment_Gateway {
		$target_id = Payment_Gateways_Section::mapped_gateway_id( $this->id );
		if ( '' === $target_id || $target_id === $this->id ) {
			return null;
		}

		$installed = WC()->payment_gateways()->payment_gateways();
		$target    = $installed[ $target_id ] ?? null;

		return $target instanceof \WC_Payment_Gateway ? $target : null;
	}
}
