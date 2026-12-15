import { useNavigate } from '@tanstack/react-router';
import classnames from 'classnames';

import { t } from '../translations';

const tabs = [
	{ id: 'receipt', labelKey: 'tabs.receipts', enabled: true },
	{ id: 'report', labelKey: 'tabs.reports', enabled: true },
	{ id: 'closure', labelKey: 'tabs.closures', enabled: true },
	{ id: 'display', labelKey: 'tabs.display', enabled: true },
	{ id: 'email', labelKey: 'tabs.email', enabled: false },
] as const;

interface TypeTabsProps {
	activeType: string;
}

export function TypeTabs({ activeType }: TypeTabsProps) {
	const navigate = useNavigate();

	return (
		<div className="openpdv:flex openpdv:gap-1 openpdv:border-b openpdv:border-gray-200 openpdv:mb-4">
			{tabs.map((tab) => (
				<button
					key={tab.id}
					type="button"
					disabled={!tab.enabled}
					onClick={() => {
						if (tab.enabled) navigate({ to: '/', search: { type: tab.id } });
					}}
					className={classnames(
						'openpdv:px-4 openpdv:py-2 openpdv:text-sm openpdv:font-medium openpdv:border-b-2 openpdv:-mb-px openpdv:bg-transparent openpdv:cursor-pointer',
						tab.id === activeType
							? 'openpdv:border-wp-admin-theme-color openpdv:text-wp-admin-theme-color'
							: 'openpdv:border-transparent openpdv:text-gray-500',
						!tab.enabled && 'openpdv:opacity-50 openpdv:cursor-not-allowed'
					)}
				>
					{t(tab.labelKey)}
					{!tab.enabled && (
						<span className="openpdv:ml-1 openpdv:text-xs openpdv:bg-gray-100 openpdv:text-gray-500 openpdv:rounded openpdv:px-1">
							{t('tabs.soon')}
						</span>
					)}
				</button>
			))}
		</div>
	);
}
