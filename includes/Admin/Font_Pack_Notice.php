<?php
/**
 * Receipt font installation failure notice.
 *
 * @package OpenPDV\Admin
 */

namespace OpenPDV\Admin;

use OpenPDV\Services\Font_Pack_Loader;

/** Show cached font failures to store administrators. */
class Font_Pack_Notice {
	/** Queue on admin_init so the notice exists before Notices renders on admin_notices. */
	public function __construct() {
		add_action( 'admin_init', array( $this, 'admin_init' ), 20 );
	}

	/** Warn store managers when the pack is missing and the last install failed. */
	public function admin_init(): void {
		if ( ! current_user_can( 'manage_woocommerce' ) ) {
			return;
		}
		$loader = new Font_Pack_Loader();
		if ( ! $loader->installed() && $loader->failed() ) {
			$message = get_transient( 'open_pdv_font_pack_failed_map' )
				? __( 'Open PDV could not publish its receipt font map. Receipts will use a basic Latin-only font until the installation succeeds. Open PDV retries automatically every hour. Check that the uploads directory is writable.', 'open-pdv-for-woocommerce' )
				: __( 'Open PDV could not install its bundled receipt fonts. Receipts will use a basic Latin-only font until the installation succeeds. Open PDV retries automatically every hour. Check that the uploads directory is writable.', 'open-pdv-for-woocommerce' );
			Notices::add(
				$message,
				'warning'
			);
		}
	}
}
