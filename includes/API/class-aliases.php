<?php
/**
 * Permanent aliases for legacy unversioned and folded v2 Open PDV REST API class names.
 *
 * Open PDV Pro and third-party extensions subclass these controllers by FQCN.
 * Keep the old names as a permanent public API while implementations live in V1.
 *
 * Loaded by includes/load-integrity.php, the package's Composer `files` entry (so
 * bundled consumers like Open PDV Pro, which load this package through
 * vendor/autoload.php and never execute open-pdv-for-woocommerce.php, still get the
 * aliases) AND required directly from the plugin bootstrap. The guard makes
 * double-loading a no-op.
 *
 * @package OpenPDV\API
 */

if ( \defined( 'OPEN_PDV_API_CLASS_ALIASES_REGISTERED' ) ) {
	return;
}
\define( 'OPEN_PDV_API_CLASS_ALIASES_REGISTERED', true );

spl_autoload_register(
	static function ( string $class ): void {
		static $aliases = array(
			'OpenPDV\API\Auth'                          => 'OpenPDV\API\V1\Auth',
			'OpenPDV\API\Bulk_ID_Fast_Path'             => 'OpenPDV\API\V1\Bulk_ID_Fast_Path',
			'OpenPDV\API\Cashier'                       => 'OpenPDV\API\V1\Cashier',
			'OpenPDV\API\Checkout_Controller'           => 'OpenPDV\API\V1\Checkout_Controller',
			'OpenPDV\API\Coupons_Controller'            => 'OpenPDV\API\V1\Coupons_Controller',
			'OpenPDV\API\Customers_Controller'          => 'OpenPDV\API\V1\Customers_Controller',
			'OpenPDV\API\Data_Order_Statuses_Controller' => 'OpenPDV\API\V1\Data_Order_Statuses_Controller',
			'OpenPDV\API\Gateway_Bootstrap_Controller'   => 'OpenPDV\API\V1\Gateway_Bootstrap_Controller',
			'OpenPDV\API\Logs'                          => 'OpenPDV\API\V1\Logs',
			'OpenPDV\API\Orders_Controller'             => 'OpenPDV\API\V1\Orders_Controller',
			'OpenPDV\API\Payment_Gateways'              => 'OpenPDV\API\V1\Payment_Gateways',
			'OpenPDV\API\Print_Jobs_Controller'         => 'OpenPDV\API\V1\Print_Jobs_Controller',
			'OpenPDV\API\Product_Brands_Controller'     => 'OpenPDV\API\V1\Product_Brands_Controller',
			'OpenPDV\API\Product_Categories_Controller' => 'OpenPDV\API\V1\Product_Categories_Controller',
			'OpenPDV\API\Product_Tags_Controller'       => 'OpenPDV\API\V1\Product_Tags_Controller',
			'OpenPDV\API\Product_Variations_Controller' => 'OpenPDV\API\V1\Product_Variations_Controller',
			'OpenPDV\API\Products_Controller'           => 'OpenPDV\API\V1\Products_Controller',
			'OpenPDV\API\Raw_Response'                  => 'OpenPDV\API\V1\Raw_Response',
			'OpenPDV\API\Receipts_Controller'           => 'OpenPDV\API\V1\Receipts_Controller',
			'OpenPDV\API\Settings'                      => 'OpenPDV\API\V1\Settings',
			'OpenPDV\API\Shipping_Methods_Controller'   => 'OpenPDV\API\V1\Shipping_Methods_Controller',
			'OpenPDV\API\Stores'                        => 'OpenPDV\API\V1\Stores',
			'OpenPDV\API\Tax_Classes_Controller'        => 'OpenPDV\API\V1\Tax_Classes_Controller',
			'OpenPDV\API\Taxes_Controller'              => 'OpenPDV\API\V1\Taxes_Controller',
			'OpenPDV\API\Templates_Controller'          => 'OpenPDV\API\V1\Templates_Controller',
			'OpenPDV\API\Traits\Product_Helpers'        => 'OpenPDV\API\V1\Traits\Product_Helpers',
			'OpenPDV\API\Traits\Uuid_Handler'           => 'OpenPDV\API\V1\Traits\Uuid_Handler',
			'OpenPDV\API\Traits\OPEN_PDV_REST_API'         => 'OpenPDV\API\V1\Traits\OPEN_PDV_REST_API',

			// The wcpos/v2 service twins were folded into Controller_Registry in 1.10.19.
			// It stamps every v2 entry, so subclasses registered through
			// open_pdv_rest_api_v2_controllers still answer under wcpos/v2.
			// Outside the registry, a subclass inherits v1 and must set its own namespace.
			'OpenPDV\API\V2\Auth'                           => 'OpenPDV\API\V1\Auth',
			'OpenPDV\API\V2\Cashier'                        => 'OpenPDV\API\V1\Cashier',
			'OpenPDV\API\V2\Checkout_Controller'            => 'OpenPDV\API\V1\Checkout_Controller',
			'OpenPDV\API\V2\Data_Order_Statuses_Controller' => 'OpenPDV\API\V1\Data_Order_Statuses_Controller',
			'OpenPDV\API\V2\Gateway_Bootstrap_Controller'   => 'OpenPDV\API\V1\Gateway_Bootstrap_Controller',
			'OpenPDV\API\V2\Logs'                           => 'OpenPDV\API\V1\Logs',
			'OpenPDV\API\V2\Payment_Gateways'               => 'OpenPDV\API\V1\Payment_Gateways',
			'OpenPDV\API\V2\Print_Jobs_Controller'          => 'OpenPDV\API\V1\Print_Jobs_Controller',
			'OpenPDV\API\V2\Receipts_Controller'            => 'OpenPDV\API\V1\Receipts_Controller',
			'OpenPDV\API\V2\Settings'                       => 'OpenPDV\API\V1\Settings',
			'OpenPDV\API\V2\Shipping_Methods_Controller'    => 'OpenPDV\API\V1\Shipping_Methods_Controller',
			'OpenPDV\API\V2\Stores'                         => 'OpenPDV\API\V1\Stores',
			'OpenPDV\API\V2\Tax_Classes_Controller'         => 'OpenPDV\API\V1\Tax_Classes_Controller',
			'OpenPDV\API\V2\Templates_Controller'           => 'OpenPDV\API\V1\Templates_Controller',
		);

		if ( isset( $aliases[ $class ] ) ) {
			class_alias( $aliases[ $class ], $class );
		}
	}
);
