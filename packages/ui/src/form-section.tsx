import * as React from 'react';

import classNames from 'classnames';

export interface FormSectionProps {
	title?: string;
	/**
	 * Helper text rendered under the title. Accepts a string or ReactNode so
	 * inline links (e.g. "Learn more") can be embedded.
	 */
	description?: React.ReactNode;
	/**
	 * Optional content rendered to the right of the title row — useful for
	 * inline controls like reset links, counts, or toggles.
	 */
	headerRight?: React.ReactNode;
	/**
	 * When true, adds a bottom border so stacked sections get a visible separator
	 * without consumers adding it themselves. Spacing is the same either way, so a
	 * page's first heading sits at the same height and the section after a divider
	 * starts clear of the line.
	 */
	divider?: boolean;
	children: React.ReactNode;
	className?: string;
}

export function FormSection({
	title,
	description,
	headerRight,
	divider,
	children,
	className,
}: FormSectionProps) {
	const hasHeading = Boolean(title || description);
	// Treat any renderable ReactNode as present — including numeric `0` (e.g. a "0 selected" count).
	// Only null/undefined/false are skipped, since React renders all three as nothing.
	const hasHeaderRight = headerRight !== null && headerRight !== undefined && headerRight !== false;
	const showHeader = hasHeading || hasHeaderRight;

	return (
		<div
			className={classNames(
				'openpdv:pt-4 openpdv:pb-6',
				divider && 'openpdv:border-b openpdv:border-gray-200',
				className
			)}
		>
			{showHeader && (
				<div
					className={classNames(
						'openpdv:mb-3',
						hasHeaderRight &&
							classNames(
								'openpdv:flex openpdv:items-center',
								hasHeading ? 'openpdv:justify-between' : 'openpdv:justify-end'
							)
					)}
				>
					{hasHeading && (
						<div>
							{title && (
								<h3 className="openpdv:text-base openpdv:font-semibold openpdv:text-gray-900 openpdv:m-0">
									{title}
								</h3>
							)}
							{description && (
								<p
									className={classNames('openpdv:text-sm openpdv:text-gray-500', title && 'openpdv:mt-1')}
								>
									{description}
								</p>
							)}
						</div>
					)}
					{hasHeaderRight && <div className="openpdv:flex-shrink-0">{headerRight}</div>}
				</div>
			)}
			<div>{children}</div>
		</div>
	);
}
