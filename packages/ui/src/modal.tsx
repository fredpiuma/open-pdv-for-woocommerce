import * as React from 'react';

import classNames from 'classnames';

export interface ModalProps {
	open: boolean;
	onClose: (value: boolean) => void;
	title?: string;
	'aria-label'?: string;
	description?: string;
	children: React.ReactNode;
	className?: string;
}

export function Modal({
	open,
	onClose,
	title,
	'aria-label': ariaLabel,
	description,
	children,
	className,
}: ModalProps) {
	const titleId = React.useId();
	const descriptionId = React.useId();

	React.useEffect(() => {
		if (!open) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose(false);
			}
		};

		document.addEventListener('keydown', handleKeyDown);

		return () => {
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [open, onClose]);

	if (!open) return null;

	return (
		<div className="openpdv:relative openpdv:z-50">
			<div className="openpdv:fixed openpdv:inset-0 openpdv:bg-black/30" aria-hidden="true" />
			<div
				className="openpdv:fixed openpdv:inset-0 openpdv:flex openpdv:items-center openpdv:justify-center openpdv:p-4"
				onClick={() => onClose(false)}
			>
				<div
					role="dialog"
					aria-modal="true"
					aria-labelledby={title ? titleId : undefined}
					aria-label={!title ? ariaLabel : undefined}
					aria-describedby={description ? descriptionId : undefined}
					onClick={(event) => event.stopPropagation()}
					className={classNames(
						'openpdv:mx-auto openpdv:max-w-lg openpdv:w-full openpdv:rounded-lg openpdv:bg-white openpdv:p-6 openpdv:shadow-xl',
						className
					)}
				>
					{title && (
						<h2
							id={titleId}
							className="openpdv:text-lg openpdv:font-semibold openpdv:text-gray-900 openpdv:mb-2"
						>
							{title}
						</h2>
					)}
					{description && (
						<p id={descriptionId} className="openpdv:text-sm openpdv:text-gray-500 openpdv:mb-4">
							{description}
						</p>
					)}
					{children}
				</div>
			</div>
		</div>
	);
}
