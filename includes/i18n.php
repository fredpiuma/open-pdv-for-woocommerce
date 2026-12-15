<?php
/**
 * Define the internationalization functionality.
 *
 * Translations ship inside the plugin (the `languages` folder). Nothing is
 * downloaded: the plugin never contacts a translation server.
 *
 * Original work by Paul Kilmurray (WCPOS), GPL-3.0-or-later.
 *
 * @package WCPOS\WooCommercePOS
 */

namespace WCPOS\WooCommercePOS;

/**
 * I18n class.
 */
class i18n { // phpcs:ignore PEAR.NamingConventions.ValidClassName.StartWithCapital, Generic.Classes.OpeningBraceSameLine.ContentAfterBrace

	/**
	 * Text domain for the plugin.
	 *
	 * @var string
	 */
	protected string $text_domain = 'woocommerce-pos';

	/**
	 * Path to the plugin's languages folder.
	 *
	 * @var string
	 */
	protected string $languages_path;

	/**
	 * Load the bundled translation for the current locale.
	 *
	 * @param string|null $text_domain    Optional text domain override.
	 * @param string|null $version        Unused; kept for call compatibility.
	 * @param string|null $languages_path Optional languages path override.
	 */
	public function __construct( ?string $text_domain = null, ?string $version = null, ?string $languages_path = null ) {
		$this->text_domain    = $text_domain ?? 'woocommerce-pos';
		$this->languages_path = $languages_path ?? trailingslashit( \dirname( __DIR__ ) ) . 'languages/';

		$this->load_translation();
	}

	/**
	 * Load the translation for the current locale from the bundled folder.
	 *
	 * Tries the exact locale (pt_BR) and then its language (pt). WordPress
	 * prefers a `.l10n.php` file next to the `.mo` when it exists.
	 */
	protected function load_translation(): void {
		$locale = determine_locale();
		if ( '' === $locale || 'en_US' === $locale ) {
			return;
		}

		foreach ( $this->get_locale_candidates( $locale ) as $candidate ) {
			$mo = $this->languages_path . $this->text_domain . '-' . $candidate . '.mo';
			if ( file_exists( $mo ) && load_textdomain( $this->text_domain, $mo, $locale ) ) {
				return;
			}
		}
	}

	/**
	 * Locale fallbacks, most specific first.
	 *
	 * @param string $locale Locale such as pt_BR.
	 *
	 * @return string[]
	 */
	protected function get_locale_candidates( string $locale ): array {
		$candidates = array( $locale );
		$base       = strstr( $locale, '_', true );
		if ( false !== $base && $base !== $locale ) {
			$candidates[] = $base;
		}

		return $candidates;
	}
}
