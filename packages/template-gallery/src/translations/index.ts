import { createI18nInstance } from '@open-pdv/i18n';

import en from './locales/en/wp-admin-template-gallery.json';

const { i18n, i18nPromise, t, Trans } = createI18nInstance({
	namespace: 'wp-admin-template-gallery',
	project: 'open-pdv-for-woocommerce',
	resources: {
		en: { 'wp-admin-template-gallery': en },
	},
});

export { t, Trans, i18nPromise, i18n };
