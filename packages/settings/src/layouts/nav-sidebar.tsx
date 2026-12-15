import { NavGroup, NavSidebar } from '@open-pdv/ui';

import { RouteNavItem } from './nav-item';
import PosIcon from '../../assets/open-pdv-icon.svg';
import { useUnreadLogCounts } from '../screens/logs/use-unread-log-counts';
import { useRegisteredPages } from '../store/use-registry';
import { t } from '../translations';

interface SettingsNavSidebarProps {
	isOpen: boolean;
	onNavItemClick?: () => void;
}

export function SettingsNavSidebar({ isOpen, onNavItemClick }: SettingsNavSidebarProps) {
	const toolsPages = useRegisteredPages('tools');
	const accountPages = useRegisteredPages('account');
	const unreadLogCounts = useUnreadLogCounts();

	return (
		<NavSidebar
			isOpen={isOpen}
			brand={
				<>
					<div className="openpdv:w-8">
						<PosIcon />
					</div>
					<span className="openpdv:text-lg openpdv:font-semibold openpdv:text-gray-900">Open PDV</span>
				</>
			}
		>
			<NavGroup heading={t('common.settings')}>
				<RouteNavItem to="/general" label={t('common.general')} onClick={onNavItemClick} />
				<RouteNavItem to="/checkout" label={t('common.checkout')} onClick={onNavItemClick} />
				<RouteNavItem
					to="/cloud-print"
					label={t('common.cloud_print', 'Cloud Print')}
					onClick={onNavItemClick}
				/>
				<RouteNavItem to="/access" label={t('common.access')} onClick={onNavItemClick} />
				<RouteNavItem to="/sessions" label={t('sessions.sessions')} onClick={onNavItemClick} />
			</NavGroup>

			<NavGroup heading={t('common.tools', 'Tools')}>
				<RouteNavItem
					to="/export-closures"
					label={t('export_closures.title', 'Export closures')}
					onClick={onNavItemClick}
				/>
				<RouteNavItem
					to="/logs"
					label={t('common.logs', 'Logs')}
					badge={unreadLogCounts}
					onClick={onNavItemClick}
				/>
				{toolsPages.map((page) => (
					<RouteNavItem
						key={page.id}
						to={`/${page.id}`}
						label={page.label}
						onClick={onNavItemClick}
					/>
				))}
			</NavGroup>

			<NavGroup heading={t('common.account', 'Account')}>
				{accountPages.map((page) => (
					<RouteNavItem
						key={page.id}
						to={`/${page.id}`}
						label={page.label}
						onClick={onNavItemClick}
					/>
				))}
			</NavGroup>
		</NavSidebar>
	);
}
