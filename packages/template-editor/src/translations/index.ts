import { createI18nInstance } from '@open-pdv/i18n';

import en from './locales/en/wp-admin-template-editor.json';

const { i18n, i18nPromise, t, Trans } = createI18nInstance({
	namespace: 'wp-admin-template-editor',
	project: 'open-pdv-for-woocommerce',
	resources: {
		en: { 'wp-admin-template-editor': en },
	},
});

export { t, Trans, i18nPromise, i18n };
