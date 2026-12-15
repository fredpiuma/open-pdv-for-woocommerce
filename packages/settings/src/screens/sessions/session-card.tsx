import * as React from 'react';

import classNames from 'classnames';

import { Chip } from '@open-pdv/ui';

import DeviceIcon from './device-icon';
import { Button } from '../../components/ui';
import { t } from '../../translations';

export interface Session {
	jti: string;
	created: number;
	last_active: number;
	expires: number;
	ip_address: string;
	user_agent: string;
	device_info: {
		device_type: string;
		browser: string;
		browser_version: string;
		os: string;
		app_type?: string; // web, ios_app, android_app, electron_app
	};
	is_current?: boolean;
}

function getAppTypeLabel(appType?: string) {
	switch (appType) {
		case 'ios_app':
			return t('sessions.ios_application');
		case 'android_app':
			return t('sessions.android_application');
		case 'electron_app':
			return t('sessions.desktop_application');
		case 'web':
		default:
			return t('sessions.web_application');
	}
}

function formatTimestamp(timestamp: number) {
	try {
		return new Date(timestamp * 1000).toLocaleString(undefined, {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
		});
	} catch {
		return 'N/A';
	}
}

function getTimeAgo(timestamp: number) {
	const now = Math.floor(Date.now() / 1000);
	const diff = now - timestamp;
	if (diff < 60) return t('sessions.just_now');
	if (diff < 3600) return t('sessions.minutes_ago', { minutes: Math.floor(diff / 60) });
	if (diff < 86400) return t('sessions.hours_ago', { hours: Math.floor(diff / 3600) });
	return t('sessions.days_ago', { days: Math.floor(diff / 86400) });
}

function SessionCard({
	session,
	onDelete,
	isDeleting,
}: {
	session: Session;
	onDelete: () => void;
	isDeleting: boolean;
}) {
	return (
		<div
			className={classNames(
				'openpdv:rounded-md openpdv:border openpdv:bg-white openpdv:p-3 openpdv:transition-colors',
				session.is_current
					? 'openpdv:border-wp-admin-theme-color openpdv:ring-1 openpdv:ring-wp-admin-theme-color/30'
					: 'openpdv:border-gray-200 openpdv:hover:border-gray-300'
			)}
		>
			<div className="openpdv:flex openpdv:items-start openpdv:gap-3">
				<div
					className={classNames(
						'openpdv:shrink-0 openpdv:flex openpdv:h-10 openpdv:w-10 openpdv:items-center openpdv:justify-center openpdv:rounded-md',
						session.is_current
							? 'openpdv:bg-wp-admin-theme-color-lightest openpdv:text-wp-admin-theme-color'
							: 'openpdv:bg-gray-100 openpdv:text-gray-500'
					)}
				>
					<DeviceIcon deviceInfo={session.device_info} className="openpdv:h-5 openpdv:w-5" />
				</div>

				<div className="openpdv:min-w-0 openpdv:flex-1">
					<div className="openpdv:flex openpdv:items-start openpdv:justify-between openpdv:gap-2">
						<div className="openpdv:min-w-0 openpdv:flex-1">
							<div className="openpdv:flex openpdv:items-center openpdv:gap-2">
								<h4 className="openpdv:text-sm openpdv:font-semibold openpdv:text-gray-900 openpdv:leading-tight openpdv:truncate">
									{getAppTypeLabel(session.device_info.app_type)}
									{session.device_info.browser_version && (
										<span className="openpdv:ml-1 openpdv:text-xs openpdv:font-normal openpdv:text-gray-500">
											{session.device_info.browser_version}
										</span>
									)}
								</h4>
								{session.is_current && (
									<Chip variant="brand" size="xs" shape="pill">
										{t('sessions.current_device')}
									</Chip>
								)}
							</div>
							<p className="openpdv:mt-0.5 openpdv:text-xs openpdv:text-gray-600 openpdv:truncate">
								{session.device_info.browser} &middot; {session.device_info.os}
							</p>
						</div>

						<Button
							variant="ghost-destructive"
							onClick={onDelete}
							disabled={isDeleting}
							className="openpdv:shrink-0 openpdv:px-2 openpdv:py-1 openpdv:text-xs"
						>
							{t('sessions.terminate')}
						</Button>
					</div>

					<div className="openpdv:mt-2 openpdv:grid openpdv:grid-cols-2 openpdv:gap-x-4 openpdv:gap-y-1 openpdv:rounded openpdv:bg-gray-50 openpdv:px-2 openpdv:py-1.5 openpdv:text-xs">
						<div className="openpdv:flex openpdv:justify-between openpdv:gap-2">
							<span className="openpdv:text-gray-500">{t('sessions.last_active')}</span>
							<span className="openpdv:text-gray-900">{getTimeAgo(session.last_active)}</span>
						</div>
						<div className="openpdv:flex openpdv:justify-between openpdv:gap-2">
							<span className="openpdv:text-gray-500">{t('sessions.ip')}</span>
							<span className="openpdv:text-gray-900">{session.ip_address || 'N/A'}</span>
						</div>
						<div className="openpdv:flex openpdv:justify-between openpdv:gap-2">
							<span className="openpdv:text-gray-500">{t('sessions.created')}</span>
							<span className="openpdv:text-gray-900">{formatTimestamp(session.created)}</span>
						</div>
						<div className="openpdv:flex openpdv:justify-between openpdv:gap-2">
							<span className="openpdv:text-gray-500">{t('sessions.expires')}</span>
							<span className="openpdv:text-gray-900">{formatTimestamp(session.expires)}</span>
						</div>
					</div>

					{session.user_agent && (
						<details className="openpdv:mt-2 openpdv:group">
							<summary className="openpdv:flex openpdv:cursor-pointer openpdv:select-none openpdv:items-center openpdv:gap-1 openpdv:text-[11px] openpdv:text-gray-500 openpdv:hover:text-gray-700">
								<span className="openpdv:text-[8px] openpdv:transition-transform openpdv:group-open:rotate-90">
									&#9654;
								</span>
								{t('sessions.user_agent')}
							</summary>
							<div className="openpdv:mt-1 openpdv:rounded openpdv:border openpdv:border-gray-200 openpdv:bg-gray-50 openpdv:p-1.5">
								<p className="openpdv:break-all openpdv:font-mono openpdv:text-[10px] openpdv:leading-tight openpdv:text-gray-700">
									{session.user_agent}
								</p>
							</div>
						</details>
					)}
				</div>
			</div>
		</div>
	);
}

export default SessionCard;
