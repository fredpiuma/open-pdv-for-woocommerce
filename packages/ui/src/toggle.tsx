import * as React from 'react';

import classNames from 'classnames';

type ToggleA11yProps =
	{ label: string; 'aria-label'?: never } | { label?: undefined; 'aria-label': string };

export type ToggleProps = {
	checked: boolean;
	onChange: (checked: boolean) => void;
	description?: string;
	disabled?: boolean;
	className?: string;
	/**
	 * Override the default label styling. The default is
	 * `text-sm font-medium text-gray-900`. Use to render a smaller/muted
	 * label (e.g. `text-xs font-normal text-gray-500`). With a `description`
	 * the switch is top-aligned to a 20px label line, so a smaller label
	 * sits about 1px off; no consumer combines the two today.
	 */
	labelClassName?: string;
} & ToggleA11yProps;

export function Toggle({
	checked,
	onChange,
	label,
	description,
	disabled,
	className,
	labelClassName,
	'aria-label': ariaLabel,
}: ToggleProps) {
	const generatedId = React.useId();
	const labelId = label ? `${generatedId}-label` : undefined;
	const descriptionId = description ? `${generatedId}-description` : undefined;
	const handleToggle = React.useCallback(() => {
		if (!disabled) {
			onChange(!checked);
		}
	}, [checked, disabled, onChange]);

	return (
		<div
			className={classNames(
				// With a description the switch lines up with the label (both 20px tall)
				// instead of floating between the label and its help line.
				'openpdv:flex openpdv:gap-3',
				description ? 'openpdv:items-start' : 'openpdv:items-center',
				className
			)}
		>
			<button
				type="button"
				role="switch"
				aria-checked={checked}
				aria-label={!label ? ariaLabel : undefined}
				aria-labelledby={labelId}
				aria-describedby={descriptionId}
				disabled={disabled}
				onClick={handleToggle}
				className={classNames(
					// Layout + sizing. `items-center` centers the knob vertically;
					// `p-0`/`m-0`/`align-middle` neutralize user-agent and WP-admin
					// button defaults so the component does not depend on the host
					// loading Tailwind preflight. The transparent border is
					// intentional: with the default `background-clip: border-box`
					// the colored fill extends through it, giving the 16px knob
					// 2px of vertical breathing room inside the 20px visible track.
					'openpdv:relative openpdv:inline-flex openpdv:items-center openpdv:h-5 openpdv:w-9 openpdv:shrink-0 openpdv:rounded-full openpdv:border-2 openpdv:border-transparent openpdv:p-0 openpdv:m-0 openpdv:align-middle openpdv:transition-colors openpdv:duration-200 openpdv:ease-in-out openpdv:focus:outline-none openpdv:focus:ring-2 openpdv:focus:ring-wp-admin-theme-color openpdv:focus:ring-offset-2',
					checked ? 'openpdv:bg-wp-admin-theme-color' : 'openpdv:bg-gray-200',
					disabled ? 'openpdv:opacity-50 openpdv:cursor-not-allowed' : 'openpdv:cursor-pointer'
				)}
			>
				<span
					className={classNames(
						'openpdv:pointer-events-none openpdv:block openpdv:h-4 openpdv:w-4 openpdv:transform openpdv:rounded-full openpdv:bg-white openpdv:shadow openpdv:ring-0 openpdv:transition openpdv:duration-200 openpdv:ease-in-out',
						checked ? 'openpdv:translate-x-4' : 'openpdv:translate-x-0'
					)}
				/>
			</button>
			{label && (
				<div onClick={handleToggle}>
					<label
						id={labelId}
						className={classNames(
							disabled ? 'openpdv:cursor-not-allowed' : 'openpdv:cursor-pointer',
							labelClassName ?? 'openpdv:text-sm openpdv:font-medium openpdv:text-gray-900'
						)}
					>
						{label}
					</label>
					{description && (
						<p
							id={descriptionId}
							// Same help-line style as FormRow's description; `m-0` strips the
							// 1em wp-admin paragraph margin that pushed it away from the label.
							className="openpdv:m-0 openpdv:mt-1 openpdv:text-xs openpdv:text-gray-500"
						>
							{description}
						</p>
					)}
				</div>
			)}
		</div>
	);
}
