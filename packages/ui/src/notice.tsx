import * as React from 'react';

import classNames from 'classnames';

export type NoticeStatus = 'info' | 'warning' | 'error' | 'success';

export interface NoticeProps {
	status?: NoticeStatus;
	onRemove?: () => void;
	children: React.ReactNode;
	isDismissible?: boolean;
	className?: string;
	/**
	 * Accessible label for the dismiss button. Consumers should pass a
	 * translated string. Defaults to "Dismiss" if not provided.
	 */
	dismissLabel?: string;
}

const statusClasses: Record<NoticeStatus, string> = {
	info: 'openpdv:bg-blue-50 openpdv:border-blue-200 openpdv:text-blue-800 openpdv:border-l-blue-500',
	warning:
		'openpdv:bg-yellow-50 openpdv:border-yellow-200 openpdv:text-yellow-800 openpdv:border-l-yellow-500',
	error: 'openpdv:bg-red-50 openpdv:border-red-200 openpdv:text-red-800 openpdv:border-l-red-500',
	success: 'openpdv:bg-green-50 openpdv:border-green-200 openpdv:text-green-800 openpdv:border-l-green-500',
};

function CloseIcon() {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 20 20"
			fill="currentColor"
			className="openpdv:h-4 openpdv:w-4"
			aria-hidden="true"
		>
			<path
				fillRule="evenodd"
				d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
				clipRule="evenodd"
			/>
		</svg>
	);
}

export function Notice({
	status = 'info',
	children,
	onRemove,
	isDismissible = true,
	className,
	dismissLabel = 'Dismiss',
}: NoticeProps) {
	return (
		<div
			className={classNames(
				'openpdv:flex openpdv:items-start openpdv:gap-2 openpdv:rounded-md openpdv:border openpdv:border-l-4 openpdv:px-3 openpdv:py-2.5 openpdv:text-sm',
				statusClasses[status],
				className
			)}
		>
			<div className="openpdv:flex-1">{children}</div>
			{isDismissible && onRemove && (
				<button
					type="button"
					aria-label={dismissLabel}
					onClick={onRemove}
					className="openpdv:shrink-0 openpdv:bg-transparent openpdv:border-0 openpdv:cursor-pointer openpdv:p-0.5 openpdv:rounded openpdv:hover:bg-black/5"
				>
					<CloseIcon />
				</button>
			)}
		</div>
	);
}
