import * as React from 'react';

import classNames from 'classnames';

import { Avatar, Chip } from '@open-pdv/ui';

import { t } from '../../translations';

export interface UserSessionData {
	user_id: number;
	username: string;
	display_name: string;
	avatar_url: string;
	session_count: number;
	last_active: number;
	sessions: unknown[];
}

interface UserListItemProps {
	user: UserSessionData;
	isSelected: boolean;
	isYou: boolean;
	isActiveNow: boolean;
	onSelect: () => void;
}

function UserListItem({ user, isSelected, isYou, isActiveNow, onSelect }: UserListItemProps) {
	return (
		<button
			type="button"
			onClick={onSelect}
			aria-pressed={isSelected}
			className={classNames(
				'openpdv:flex openpdv:w-full openpdv:items-center openpdv:gap-3 openpdv:rounded-md openpdv:border openpdv:px-3 openpdv:py-2 openpdv:text-left openpdv:transition-colors',
				isSelected
					? 'openpdv:border-wp-admin-theme-color openpdv:bg-wp-admin-theme-color-lightest'
					: 'openpdv:border-transparent openpdv:bg-white openpdv:hover:border-gray-200 openpdv:hover:bg-gray-50'
			)}
		>
			<Avatar
				name={user.display_name}
				src={user.avatar_url}
				size="md"
				status={isActiveNow ? 'active' : 'none'}
				statusLabel={t('sessions.active_now')}
			/>
			<div className="openpdv:min-w-0 openpdv:flex-1">
				<div className="openpdv:flex openpdv:items-center openpdv:gap-1.5">
					<span className="openpdv:truncate openpdv:text-sm openpdv:font-medium openpdv:text-gray-900">
						{user.display_name}
					</span>
					{isYou && (
						<Chip variant="brand" size="xs" shape="pill">
							{t('sessions.you')}
						</Chip>
					)}
				</div>
				<div className="openpdv:flex openpdv:items-center openpdv:gap-1 openpdv:text-xs openpdv:text-gray-600">
					<span className="openpdv:truncate">@{user.username}</span>
				</div>
			</div>
			<Chip variant="neutral" size="xs" shape="round">
				{user.session_count}
			</Chip>
		</button>
	);
}

export default UserListItem;
