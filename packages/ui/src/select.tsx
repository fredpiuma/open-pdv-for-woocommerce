import * as React from 'react';

import classNames from 'classnames';

export interface OptionProps extends Record<string, unknown> {
	value: string | number;
	label: string;
	disabled?: boolean;
}

export interface SelectProps extends Omit<
	React.SelectHTMLAttributes<HTMLSelectElement>,
	'value' | 'onChange'
> {
	value: string | number;
	options: OptionProps[];
	onChange: (value: OptionProps) => void;
	placeholder?: string;
	/**
	 * Render the control sized to its content rather than filling its parent.
	 * The Tailwind layer is imported with `important`, so the default
	 * `openpdv:w-full` becomes `width: 100% !important` and would otherwise beat
	 * any `className`/`style` width a caller supplies. When `inline` is set we
	 * drop the width utility entirely so a caller's `style={{ width }}` wins —
	 * useful for the sentence-style auto-print rules.
	 */
	inline?: boolean;
}

export function Select({
	value,
	options,
	onChange,
	placeholder,
	disabled,
	className,
	inline,
	...props
}: SelectProps) {
	return (
		<select
			value={String(value)}
			onChange={(event) => {
				const selected = options.find((option) => String(option.value) === event.target.value);
				if (selected) onChange(selected);
			}}
			disabled={disabled}
			// pr-6 (24px): wp-admin's forms.css draws a 16px chevron at `right 8px`
			// and pads native selects `0 24px 0 12px`; less right padding lets long
			// option text run under the chevron.
			className={classNames(
				inline ? 'openpdv:inline-block' : 'openpdv:block openpdv:w-full',
				'openpdv:rounded-md openpdv:border openpdv:border-gray-300 openpdv:bg-white openpdv:pl-2.5 openpdv:pr-6 openpdv:py-1.5 openpdv:text-sm openpdv:shadow-xs',
				'openpdv:focus:outline-none openpdv:focus:ring-2 openpdv:focus:ring-wp-admin-theme-color openpdv:focus:border-wp-admin-theme-color',
				disabled && 'openpdv:bg-gray-50 openpdv:text-gray-500 openpdv:cursor-not-allowed',
				className
			)}
			{...props}
		>
			{placeholder && (
				<option value="" disabled>
					{placeholder}
				</option>
			)}
			{options.map((option) => (
				<option
					key={String(option.value)}
					value={String(option.value)}
					disabled={Boolean(option.disabled)}
				>
					{option.label}
				</option>
			))}
		</select>
	);
}
