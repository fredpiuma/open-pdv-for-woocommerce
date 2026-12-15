<?php
/**
 * Edition and history reach boundary for server reports.
 *
 * @package OpenPDV\Services
 */

namespace OpenPDV\Services;

use DateTimeImmutable;
use DateTimeZone;
use WP_Error;

/** Validates the report scope and the history window. */
final class Report_Scope_Gate {

	/**
	 * Check validated scope facts before any producer runs.
	 *
	 * @param array     $scope Scope context with the store-resolved timezone.
	 * @return true|WP_Error
	 */
	public static function check( array $scope ) {
		$today = new DateTimeImmutable( 'today', new DateTimeZone( $scope['timezone'] ) );
		$day = $today->format( 'Y-m-d' );
		if ( 'range' === $scope['mode'] ) {
			if ( $scope['to'] < $scope['from'] ) {
				return new WP_Error( 'rest_invalid_param', __( 'The end day must not precede the start day.', 'open-pdv-for-woocommerce' ), array( 'status' => 400 ) );
			}
			if ( $scope['from'] < $today->modify( '-' . Reports_Registry::HISTORY_DAYS . ' days' )->format( 'Y-m-d' ) ) {
				return self::locked( __( 'This range is beyond the report history limit.', 'open-pdv-for-woocommerce' ) );
			}
		}
		return true;
	}

	/**
	 * A visible edition boundary, not a concealed record lookup.
	 *
	 * @param string $message Locked scope explanation.
	 */
	private static function locked( string $message ): WP_Error {
		return new WP_Error( 'open_pdv_report_scope_locked', $message, array( 'status' => 403 ) );
	}
}
