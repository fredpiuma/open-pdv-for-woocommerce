import { createElement, type ComponentProps, type ReactElement } from 'react';

import i18n, { i18n as I18nInstance } from 'i18next';
import { initReactI18next, Trans as ReactTrans } from 'react-i18next';

import localesData from './locales.json';

// The locale the bundled `en` strings are written in.
const SOURCE_LOCALE = 'en_US';

export interface Locale {
	name: string;
	nativeName?: string;
	code: string;
	locale: string;
}

export interface Locales {
	[key: string]: Locale;
}

export interface CreateI18nOptions {
	namespace: string;
	project?: string;
	resources?: Record<string, Record<string, Record<string, string>>>;
}

declare global {
	/**
	 * The `window.openpdv` boot global. Each package declares the fields it reads;
	 * declarations merge, so every package must type `Window.openpdv` as this interface.
	 */
	interface Open_PdvGlobal {
	}

	interface Window {
		openpdv?: Open_PdvGlobal;
	}
}

const locales: Locales = localesData;

type TransProps = Omit<ComponentProps<typeof ReactTrans>, 'i18n' | 'ns'>;

/**
 * Detect the current locale from the HTML lang attribute.
 */
export function detectLocale(): string {
	const htmlElement = document.documentElement;
	const lang = htmlElement.getAttribute('lang') || 'en';
	const match = locales[lang.toLowerCase()] || locales[lang.split('-')[0]] || locales['en'];
	return match?.locale || 'en_US';
}

/**
 * Create a configured i18next instance for Open PDV.
 */
export function createI18nInstance({ namespace, resources }: CreateI18nOptions): {
	i18n: I18nInstance;
	i18nPromise: Promise<I18nInstance>;
	t: I18nInstance['t'];
	Trans: (props: TransProps) => ReactElement;
} {
	const instance = i18n.createInstance();
	const locale = detectLocale();
	const bundled = resources ?? {};

	// Every translation ships inside the bundle: nothing is fetched at runtime.
	// Resolve pt_BR -> pt_BR, pt-BR, pt, then English.
	const candidates = [locale, locale.replace('_', '-'), locale.split('_')[0]];
	const language = candidates.find((candidate) => candidate in bundled) ?? 'en';

	const i18nPromise = instance
		.use(initReactI18next)
		.init({
			lng: language,
			fallbackLng: 'en',
			ns: [namespace],
			defaultNS: namespace,
			keySeparator: false,
			nsSeparator: false,
			interpolation: {
				escapeValue: false,
				prefix: '{',
				suffix: '}',
			},
			resources: bundled,
		})
		.then(() => instance);

	const BoundTrans = (props: TransProps): ReactElement =>
		createElement(ReactTrans, {
			...props,
			i18n: instance,
			ns: namespace,
		});

	return {
		i18n: instance,
		i18nPromise,
		t: instance.t.bind(instance),
		Trans: BoundTrans,
	};
}

export { ReactTrans as Trans, locales };
