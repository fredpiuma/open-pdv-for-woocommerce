import * as React from 'react';

import classNames from 'classnames';

export type CalloutStatus = 'info' | 'success' | 'warning' | 'error';

export interface CalloutProps {
	/**
	 * Visual status. Drives both the colour scheme and the default icon.
	 * Defaults to `info`.
	 */
	status?: CalloutStatus;
	/**
	 * Optional bold title rendered above the body.
	 */
	title?: React.ReactNode;
	/**
	 * Optional icon override. Falls back to a status-appropriate glyph.
	 * Pass `null` to render no icon.
	 */
	icon?: React.ReactNode;
	children: React.ReactNode;
	className?: string;
}

const STATUS_CLASSES: Record<CalloutStatus, string> = {
	info: 'openpdv:bg-blue-50 openpdv:border-blue-200 openpdv:text-blue-800 openpdv:border-l-blue-500',
	success: 'openpdv:bg-green-50 openpdv:border-green-200 openpdv:text-green-800 openpdv:border-l-green-500',
	warning:
		'openpdv:bg-yellow-50 openpdv:border-yellow-200 openpdv:text-yellow-800 openpdv:border-l-yellow-500',
	error: 'openpdv:bg-red-50 openpdv:border-red-200 openpdv:text-red-800 openpdv:border-l-red-500',
};

const DEFAULT_ICONS: Record<CalloutStatus, string> = {
	info: 'i',
	success: '✓',
	warning: '!',
	error: '!',
};

/**
 * Persistent, non-dismissible inline explainer box.
 *
 * Use `Callout` for "what is this for?" context that should always stay
 * visible in a section. For transient, dismissible alerts after an action,
 * use `Notice` instead.
 */
export function Callout({ status = 'info', title, icon, children, className }: CalloutProps) {
	const resolvedIcon = icon === undefined ? DEFAULT_ICONS[status] : icon;

	return (
		<div
			className={classNames(
				'openpdv:flex openpdv:items-start openpdv:gap-2.5 openpdv:rounded-md openpdv:border openpdv:border-l-4 openpdv:px-3 openpdv:py-2.5 openpdv:text-sm',
				STATUS_CLASSES[status],
				className
			)}
		>
			{resolvedIcon !== null && (
				<span
					className="openpdv:inline-flex openpdv:items-center openpdv:justify-center openpdv:flex-shrink-0 openpdv:font-bold openpdv:leading-none openpdv:mt-0.5"
					aria-hidden="true"
				>
					{resolvedIcon}
				</span>
			)}
			<div className="openpdv:flex-1 openpdv:min-w-0">
				{title && <div className="openpdv:font-semibold openpdv:mb-0.5">{title}</div>}
				<div>{children}</div>
			</div>
		</div>
	);
}
