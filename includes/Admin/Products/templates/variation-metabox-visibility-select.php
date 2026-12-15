<?php
/**
 * Admin View: Variation Metabox.
 *
 * @package OpenPDV
 */

if ( ! \defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

// phpcs:disable Squiz.Commenting.FileComment.Missing -- Template file.
/**
 * Variation metabox visibility select template.
 *
 * @var \WP_Post $variation
 * @var \OpenPDV\Admin\Products\Single_Product $this
 * @var string $selected
 */
?>

<div>
	<p class="form-row form-row-full">
		<label
			for="variable_pos_visibility[<?php echo esc_attr( (string) $variation->ID ); ?>]"><?php /* translators: Product POS visibility label in WooCommerce admin. */ esc_html_e( 'POS visibility', 'open-pdv-for-woocommerce' ); ?></label>
		<select name="variable_pos_visibility[<?php echo esc_attr( (string) $variation->ID ); ?>]">
			<?php
			foreach ( $this->options as $open_pdv_value => $open_pdv_label ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- template variables. @phpstan-ignore-line
				$open_pdv_select = $open_pdv_value == $selected ? 'selected="selected"' : ''; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- template variable.
				?>
				<option value="<?php echo esc_attr( $open_pdv_value ); ?>" <?php echo esc_attr( $open_pdv_select ); ?>> <?php echo esc_html( $open_pdv_label ); ?> </option>
			<?php } ?>
		</select>
	</p>
</div>
