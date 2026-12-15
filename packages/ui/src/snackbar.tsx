import * as React from 'react';

import classNames from 'classnames';

export type SnackbarStatus = 'saving' | 'success' | 'error' | 'info';

export interface SnackbarProps {
	id: string;
	message: string;
	status?: SnackbarStatus;
	onRemove?: () => void;
	/** Defaults to `false` when `actions` or `dismissible` is given, otherwise `true`. */
	timeout?: boolean;
	/** Rendered as text buttons after the message. */
	actions?: { label: string; onClick: () => void }[];
	/** Renders an × (only when `onRemove` is given) that slides the bar out, then calls `onRemove`. */
	dismissible?: boolean;
	/** Accessible label for the dismiss control. */
	dismissLabel?: string;
	/** Changes on every addSnackbar for this id; resets the slide-in and any pending removal. */
	revision?: number;
}

const statusClasses: Record<SnackbarStatus, string> = {
	saving: 'openpdv:bg-gray-900 openpdv:text-white',
	success: 'openpdv:bg-green-600 openpdv:text-white',
	error: 'openpdv:bg-red-600 openpdv:text-white',
	info: 'openpdv:bg-gray-700 openpdv:text-white',
};

export function Snackbar({
	message,
	revision,
	status = 'saving',
	onRemove,
	timeout,
	actions,
	dismissible = false,
	dismissLabel = 'Dismiss',
}: SnackbarProps) {
	// A snackbar the user can act on stays until they do.
	const autoDismiss = timeout ?? !((actions?.length ?? 0) > 0 || dismissible);
	const [visible, setVisible] = React.useState(false);
	const removeTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	// Slide in on mount, and again when the provider reuses this instance
	// under the same id with a new message or revision: that drops any pending removal.
	React.useEffect(() => {
		clearTimeout(removeTimer.current);
		if (!message) return;
		const frame = requestAnimationFrame(() => setVisible(true));
		return () => cancelAnimationFrame(frame);
	}, [message, revision]);

	// The provider passes a new onRemove on every render; reading it through a
	// ref keeps `dismiss` stable so those renders do not restart the timer.
	const onRemoveRef = React.useRef(onRemove);
	React.useLayoutEffect(() => {
		onRemoveRef.current = onRemove;
	});

	// Slide out, then remove once the 300ms transition has finished.
	const dismiss = React.useCallback(() => {
		setVisible(false);
		clearTimeout(removeTimer.current);
		removeTimer.current = setTimeout(() => onRemoveRef.current?.(), 300);
	}, []);

	// Never call onRemove after unmount.
	React.useEffect(() => () => clearTimeout(removeTimer.current), []);

	// Auto-dismiss.
	// "saving" status never auto-dismisses — it's meant to be replaced by a
	// terminal status (success/error) when the operation completes.
	React.useEffect(() => {
		if (!message || status === 'saving' || !autoDismiss) return;
		const timer = setTimeout(dismiss, 2000);
		return () => clearTimeout(timer);
	}, [message, revision, status, dismiss, autoDismiss]);

	if (!message) return null;

	return (
		<div
			className={classNames(
				'openpdv:w-full openpdv:px-4 openpdv:py-2 openpdv:text-sm openpdv:text-center openpdv:transition-all openpdv:duration-300 openpdv:ease-out',
				statusClasses[status],
				visible
					? 'openpdv:translate-y-0 openpdv:opacity-100'
					: 'openpdv:-translate-y-full openpdv:opacity-0'
			)}
		>
			<div className="openpdv:flex openpdv:items-center openpdv:justify-center openpdv:gap-4">
				<span>{message}</span>
				{actions?.map((action, index) => (
					<button
						key={index}
						type="button"
						onClick={action.onClick}
						className="openpdv:shrink-0 openpdv:whitespace-nowrap openpdv:cursor-pointer openpdv:font-semibold openpdv:underline openpdv:underline-offset-2"
					>
						{action.label}
					</button>
				))}
				{dismissible && onRemove && (
					<button
						type="button"
						aria-label={dismissLabel}
						onClick={dismiss}
						className="openpdv:shrink-0 openpdv:cursor-pointer openpdv:px-1 openpdv:leading-none openpdv:hover:opacity-80"
					>
						&times;
					</button>
				)}
			</div>
		</div>
	);
}
