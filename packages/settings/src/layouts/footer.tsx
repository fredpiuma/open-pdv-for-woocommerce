import { Footer as UIFooter } from '@open-pdv/ui';

import { t } from '../translations';

export function Footer() {
	return <UIFooter needHelpLabel={t('settings.need_help')} />;
}
