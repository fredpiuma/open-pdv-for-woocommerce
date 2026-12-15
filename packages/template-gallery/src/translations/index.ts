import { createI18nInstance } from '@open-pdv/i18n';

import en from './locales/en/wp-admin-template-gallery.json';
import ptBR from './locales/pt_BR/wp-admin-template-gallery.json';
import esES from './locales/es_ES/wp-admin-template-gallery.json';
import frFR from './locales/fr_FR/wp-admin-template-gallery.json';
import deDE from './locales/de_DE/wp-admin-template-gallery.json';
import itIT from './locales/it_IT/wp-admin-template-gallery.json';

const { i18n, i18nPromise, t, Trans } = createI18nInstance({
	namespace: 'wp-admin-template-gallery',
	resources: {
		en: { 'wp-admin-template-gallery': en },
		pt_BR: { 'wp-admin-template-gallery': ptBR },
		es_ES: { 'wp-admin-template-gallery': esES },
		fr_FR: { 'wp-admin-template-gallery': frFR },
		de_DE: { 'wp-admin-template-gallery': deDE },
		it_IT: { 'wp-admin-template-gallery': itIT },
	},
});

export { t, Trans, i18nPromise, i18n };
