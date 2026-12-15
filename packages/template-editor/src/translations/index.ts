import { createI18nInstance } from '@open-pdv/i18n';

import en from './locales/en/wp-admin-template-editor.json';
import ptBR from './locales/pt_BR/wp-admin-template-editor.json';
import esES from './locales/es_ES/wp-admin-template-editor.json';
import frFR from './locales/fr_FR/wp-admin-template-editor.json';
import deDE from './locales/de_DE/wp-admin-template-editor.json';
import itIT from './locales/it_IT/wp-admin-template-editor.json';

const { i18n, i18nPromise, t, Trans } = createI18nInstance({
	namespace: 'wp-admin-template-editor',
	resources: {
		en: { 'wp-admin-template-editor': en },
		pt_BR: { 'wp-admin-template-editor': ptBR },
		es_ES: { 'wp-admin-template-editor': esES },
		fr_FR: { 'wp-admin-template-editor': frFR },
		de_DE: { 'wp-admin-template-editor': deDE },
		it_IT: { 'wp-admin-template-editor': itIT },
	},
});

export { t, Trans, i18nPromise, i18n };
