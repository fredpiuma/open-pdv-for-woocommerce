import { Footer as UIFooter } from '@open-pdv/ui';

import { t } from '../translations';

export function Footer() {
	return <UIFooter opensNewTabLabel={t('settings.opens_new_tab', '(opens in new tab)')} />;
}
