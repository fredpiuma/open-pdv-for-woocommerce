import * as React from 'react';

import classNames from 'classnames';

export interface FormRowProps {
	label?: string;
	htmlFor?: string;
	description?: string;
	children: React.ReactNode;
	className?: string;
}

export function FormRow({ label, htmlFor, description, children, className }: FormRowProps) {
	return (
		<div
			className={classNames(
				'openpdv:flex openpdv:flex-col openpdv:sm:flex-row openpdv:sm:items-start openpdv:gap-1 openpdv:sm:gap-3 openpdv:py-2.5',
				className
			)}
		>
			{label && (
				<div className="openpdv:sm:w-[30%] openpdv:sm:max-w-[200px] openpdv:shrink-0 openpdv:sm:pt-0.5">
					<label htmlFor={htmlFor} className="openpdv:text-sm openpdv:font-medium openpdv:text-gray-700">
						{label}
					</label>
				</div>
			)}
			<div className="openpdv:flex-1 openpdv:min-w-0">
				{children}
				{description && (
					<p
						// `m-0` strips wp-admin's 1em paragraph margin so rows with a help
						// line are not taller at the bottom than rows without one.
						className="openpdv:m-0 openpdv:mt-1 openpdv:text-xs openpdv:text-gray-500"
					>
						{description}
					</p>
				)}
			</div>
		</div>
	);
}
