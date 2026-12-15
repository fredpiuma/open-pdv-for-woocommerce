import * as React from 'react';

import UserListItem, { UserSessionData } from './user-list-item';
import SearchIcon from '../../../assets/search.svg';
import { TextInput } from '../../components/ui';
import { t } from '../../translations';

interface UserListProps {
	users: UserSessionData[];
	selectedUserId: number | null;
	currentUserId: number | null;
	nowSeconds: number;
	activeNowThresholdSeconds: number;
	onSelect: (userId: number) => void;
}

function UserList({
	users,
	selectedUserId,
	currentUserId,
	nowSeconds,
	activeNowThresholdSeconds,
	onSelect,
}: UserListProps) {
	const [filter, setFilter] = React.useState('');

	const filtered = React.useMemo(() => {
		const needle = filter.trim().toLowerCase();
		if (!needle) return users;
		return users.filter(
			(u) =>
				u.display_name.toLowerCase().includes(needle) || u.username.toLowerCase().includes(needle)
		);
	}, [users, filter]);

	return (
		<div className="openpdv:flex openpdv:h-full openpdv:flex-col">
			<div className="openpdv:relative openpdv:mb-2">
				<SearchIcon
					className="openpdv:pointer-events-none openpdv:absolute openpdv:left-2 openpdv:top-1/2 openpdv:h-4 openpdv:w-4 openpdv:-translate-y-1/2 openpdv:fill-current openpdv:text-gray-400"
					aria-hidden="true"
					focusable="false"
				/>
				<TextInput
					value={filter}
					onChange={(event) => setFilter(event.target.value)}
					placeholder={t('sessions.filter_users')}
					aria-label={t('sessions.filter_users')}
					className="openpdv:pl-8"
				/>
			</div>
			<div className="openpdv:flex-1 openpdv:overflow-y-auto openpdv:space-y-1 openpdv:pr-1">
				{filtered.length === 0 ? (
					<div className="openpdv:py-6 openpdv:text-center openpdv:text-xs openpdv:text-gray-500">
						{filter.trim() ? t('sessions.no_users_match') : t('sessions.no_other_users')}
					</div>
				) : (
					filtered.map((user) => {
						const isActiveNow = nowSeconds - user.last_active <= activeNowThresholdSeconds;
						return (
							<UserListItem
								key={user.user_id}
								user={user}
								isSelected={user.user_id === selectedUserId}
								isYou={currentUserId !== null && user.user_id === currentUserId}
								isActiveNow={isActiveNow}
								onSelect={() => onSelect(user.user_id)}
							/>
						);
					})
				)}
			</div>
		</div>
	);
}

export default UserList;
