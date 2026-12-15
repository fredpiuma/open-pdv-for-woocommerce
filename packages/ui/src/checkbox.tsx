import * as React from 'react';

import classNames from 'classnames';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
	label?: string;
	/**
	 * Renders the native mixed state, e.g. a group toggle where only some of
	 * the members are selected. Ignored while `checked` is true.
	 */
	indeterminate?: boolean;
}

export function Checkbox({
	label,
	className,
	id,
	disabled,
	indeterminate,
	...props
}: CheckboxProps) {
	const generatedId = React.useId();
	const inputId = id || generatedId;
	const inputRef = React.useRef<HTMLInputElement>(null);

	/**
	 * `indeterminate` is a DOM property with no HTML attribute, so it has to be
	 * set imperatively after every render that can change it.
	 */
	React.useEffect(() => {
		if (inputRef.current) {
			inputRef.current.indeterminate = Boolean(indeterminate) && !props.checked;
		}
	}, [indeterminate, props.checked]);

	return (
		<div className={classNames('openpdv:flex openpdv:items-center openpdv:gap-2', className)}>
			<input
				ref={inputRef}
				id={inputId}
				type="checkbox"
				className={classNames(
					// `open-pdv-checkbox` is the hook for the phone-width tick fix in wp-admin-reset.css.
					'open-pdv-checkbox openpdv:h-4 openpdv:w-4 openpdv:rounded openpdv:border-gray-300 openpdv:text-wp-admin-theme-color openpdv:focus:ring-wp-admin-theme-color',
					disabled ? 'openpdv:opacity-50 openpdv:cursor-not-allowed' : 'openpdv:cursor-pointer'
				)}
				disabled={disabled}
				{...props}
			/>
			{label && (
				<label
					htmlFor={inputId}
					className={classNames(
						'openpdv:text-sm openpdv:text-gray-700',
						disabled ? 'openpdv:opacity-50 openpdv:cursor-not-allowed' : 'openpdv:cursor-pointer'
					)}
				>
					{label}
				</label>
			)}
		</div>
	);
}
