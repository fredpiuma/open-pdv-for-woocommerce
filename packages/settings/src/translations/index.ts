import { createI18nInstance } from '@open-pdv/i18n';

import en from './locales/en/wp-admin-settings.json';

const { i18n, i18nPromise, t, Trans } = createI18nInstance({
	namespace: 'wp-admin-settings',
	project: 'open-pdv-for-woocommerce',
	resources: {
		en: { 'wp-admin-settings': en },
	},
});

export { t, Trans, i18nPromise, i18n };
