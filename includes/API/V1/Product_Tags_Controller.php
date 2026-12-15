<?php
/**
 * Product_Tags_Controller.
 *
 * @package OpenPDV
 */

namespace OpenPDV\API\V1;

\defined( 'ABSPATH' ) || die;

if ( ! class_exists( 'WC_REST_Product_Tags_Controller' ) ) {
	return;
}

use WC_REST_Product_Tags_Controller;
use WP_REST_Request;
use WP_REST_Response;

/**
 * Product Tags controller class.
 *
 * @NOTE: methods not prefixed with open_pdv_ will override WC_REST_Product_Tags_Controller methods
 */
class Product_Tags_Controller extends WC_REST_Product_Tags_Controller {
	use Traits\Term_Controller;
	use Traits\Uuid_Handler;
	use Traits\OPEN_PDV_REST_API;

	/**
	 * Taxonomy served by this controller; also builds both WC hook names.
	 */
	protected const OPEN_PDV_TAXONOMY = 'product_tag';

	/**
	 * Method registered on woocommerce_rest_prepare_product_tag.
	 */
	protected const OPEN_PDV_RESPONSE_FILTER = 'open_pdv_product_tags_response';

	/**
	 * Method registered on woocommerce_rest_product_tag_query.
	 */
	protected const OPEN_PDV_QUERY_FILTER = 'open_pdv_product_tag_query';

	/**
	 * Collection label used in bulk-ID fast-path error messages.
	 */
	protected const OPEN_PDV_ID_ERROR_LABEL = 'product tags';

	/**
	 * Endpoint namespace.
	 *
	 * @var string
	 */
	protected $namespace = 'wcpos/v1';

	/**
	 * Filter the tag response.
	 *
	 * Kept as a named method because third-party code detaches it by this exact
	 * callback tuple; the behaviour lives in Traits\Term_Controller.
	 *
	 * @param WP_REST_Response $response The response object.
	 * @param object           $item     The original term object.
	 * @param WP_REST_Request  $request  Request object.
	 *
	 * @return WP_REST_Response $response The response object.
	 */
	public function open_pdv_product_tags_response( WP_REST_Response $response, object $item, WP_REST_Request $request ): WP_REST_Response {
		return $this->open_pdv_term_response( $response, $item );
	}

	/**
	 * Filter the tag query.
	 *
	 * Kept as a named method because third-party code detaches it by this exact
	 * callback tuple; the behaviour lives in Traits\Term_Controller.
	 *
	 * @param array           $args    Query arguments.
	 * @param WP_REST_Request $request Request object.
	 *
	 * @return array
	 */
	public function open_pdv_product_tag_query( array $args, WP_REST_Request $request ): array {
		return $this->open_pdv_term_query( $args );
	}
}
