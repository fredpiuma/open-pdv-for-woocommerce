import { createI18nInstance } from '@open-pdv/i18n';

import en from './locales/en/wp-admin-settings.json';
import ptBR from './locales/pt_BR/wp-admin-settings.json';
import esES from './locales/es_ES/wp-admin-settings.json';
import frFR from './locales/fr_FR/wp-admin-settings.json';
import deDE from './locales/de_DE/wp-admin-settings.json';
import itIT from './locales/it_IT/wp-admin-settings.json';

const { i18n, i18nPromise, t, Trans } = createI18nInstance({
	namespace: 'wp-admin-settings',
	resources: {
		en: { 'wp-admin-settings': en },
		pt_BR: { 'wp-admin-settings': ptBR },
		es_ES: { 'wp-admin-settings': esES },
		fr_FR: { 'wp-admin-settings': frFR },
		de_DE: { 'wp-admin-settings': deDE },
		it_IT: { 'wp-admin-settings': itIT },
	},
});

export { t, Trans, i18nPromise, i18n };
