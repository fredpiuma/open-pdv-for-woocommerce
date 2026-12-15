<?php
/**
 * Receipt output adapter factory.
 *
 * @package OpenPDV\Services
 */

namespace OpenPDV\Services;

use InvalidArgumentException;
use OpenPDV\Interfaces\Receipt_Output_Adapter_Interface;
use OpenPDV\Templates\Adapters\Cpcl_Output_Adapter;
use OpenPDV\Templates\Adapters\Epos_Xml_Output_Adapter;
use OpenPDV\Templates\Adapters\Escpos_Output_Adapter;
use OpenPDV\Templates\Adapters\Html_Output_Adapter;
use OpenPDV\Templates\Adapters\Tspl_Output_Adapter;
use OpenPDV\Templates\Adapters\Zpl_Output_Adapter;

/**
 * Receipt_Output_Adapter_Factory class.
 */
class Receipt_Output_Adapter_Factory {
	/**
	 * Create output adapter by type.
	 *
	 * @param string $output_type Output type.
	 *
	 * @throws InvalidArgumentException If output type is unsupported.
	 *
	 * @return Receipt_Output_Adapter_Interface
	 */
	public function create( string $output_type ): Receipt_Output_Adapter_Interface {
		switch ( $output_type ) {
			case 'html':
				return new Html_Output_Adapter();
			case 'escpos':
				return new Escpos_Output_Adapter();
			case 'epos-xml':
				return new Epos_Xml_Output_Adapter();
			case 'zpl':
				return new Zpl_Output_Adapter();
			case 'cpcl':
				return new Cpcl_Output_Adapter();
			case 'tspl':
				return new Tspl_Output_Adapter();
			default:
				throw new InvalidArgumentException( 'Unsupported receipt output type: ' . esc_html( $output_type ) );
		}
	}
}
