import * as React from 'react';

import { Avatar, Chip } from '@open-pdv/ui';

import SessionCard, { Session } from './session-card';
import { Button } from '../../components/ui';
import { t } from '../../translations';

export interface UserSessionData {
	user_id: number;
	username: string;
	display_name: string;
	avatar_url: string;
	session_count: number;
	last_active: number;
	sessions: Session[];
}

interface SessionListProps {
	user: UserSessionData;
	isYou: boolean;
	isActiveNow: boolean;
	isDeleting: boolean;
	onDeleteSession: (jti: string) => void;
	onDeleteAll: (exceptCurrent: boolean) => void;
}

function SessionList({
	user,
	isYou,
	isActiveNow,
	isDeleting,
	onDeleteSession,
	onDeleteAll,
}: SessionListProps) {
	const hasCurrent = user.sessions.some((s) => s.is_current);
	const sortedSessions = React.useMemo(
		() =>
			[...user.sessions].sort((a, b) => {
				if (a.is_current && !b.is_current) return -1;
				if (!a.is_current && b.is_current) return 1;
				return b.last_active - a.last_active;
			}),
		[user.sessions]
	);

	return (
		<div className="openpdv:flex openpdv:h-full openpdv:flex-col">
			<div className="openpdv:mb-3 openpdv:flex openpdv:items-center openpdv:gap-3 openpdv:border-b openpdv:border-gray-200 openpdv:pb-3">
				<Avatar
					name={user.display_name}
					src={user.avatar_url}
					size="lg"
					status={isActiveNow ? 'active' : 'none'}
					statusLabel={t('sessions.active_now')}
				/>
				<div className="openpdv:min-w-0 openpdv:flex-1">
					<div className="openpdv:flex openpdv:items-center openpdv:gap-2">
						<h3 className="openpdv:truncate openpdv:text-base openpdv:font-semibold openpdv:text-gray-900">
							{user.display_name}
						</h3>
						{isYou && (
							<Chip variant="brand" size="xs" shape="pill">
								{t('sessions.you')}
							</Chip>
						)}
						{isActiveNow && (
							<Chip variant="success" size="xs" shape="pill">
								{t('sessions.active_now')}
							</Chip>
						)}
					</div>
					<p className="openpdv:truncate openpdv:text-xs openpdv:text-gray-600">
						@{user.username} &middot; {t('sessions.session_count', { count: user.session_count })}
					</p>
				</div>
				<div className="openpdv:flex openpdv:shrink-0 openpdv:gap-2">
					{hasCurrent && user.sessions.length > 1 && (
						<Button
							variant="outline"
							onClick={() => onDeleteAll(true)}
							disabled={isDeleting}
							className="openpdv:text-xs"
						>
							{t('sessions.logout_other_devices')}
						</Button>
					)}
					{user.sessions.length > 0 && (
						<Button
							variant="destructive"
							onClick={() => onDeleteAll(false)}
							disabled={isDeleting}
							className="openpdv:text-xs"
						>
							{t('sessions.logout_all')}
						</Button>
					)}
				</div>
			</div>

			<div className="openpdv:flex-1 openpdv:space-y-2 openpdv:overflow-y-auto">
				{sortedSessions.map((session) => (
					<SessionCard
						key={session.jti}
						session={session}
						onDelete={() => onDeleteSession(session.jti)}
						isDeleting={isDeleting}
					/>
				))}
			</div>
		</div>
	);
}

export default SessionList;
