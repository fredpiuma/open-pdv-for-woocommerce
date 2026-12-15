import * as React from 'react';

import classNames from 'classnames';

export type ButtonVariant =
	| 'primary'
	| 'secondary'
	| 'destructive'
	| 'outline'
	| 'ghost'
	| 'ghost-destructive'
	| 'text'
	| /** @deprecated Use 'destructive' instead. */ 'danger';

type CanonicalButtonVariant = Exclude<ButtonVariant, 'danger'>;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	loading?: boolean;
}

const variantClasses: Record<CanonicalButtonVariant, string> = {
	primary:
		'openpdv:bg-wp-admin-theme-color openpdv:text-white openpdv:hover:bg-wp-admin-theme-color-darker-10 openpdv:focus:ring-wp-admin-theme-color',
	secondary:
		'openpdv:bg-white openpdv:text-gray-700 openpdv:border openpdv:border-gray-300 openpdv:hover:bg-gray-50 openpdv:focus:ring-wp-admin-theme-color',
	destructive: 'openpdv:bg-red-600 openpdv:text-white openpdv:hover:bg-red-700 openpdv:focus:ring-red-500',
	outline:
		'openpdv:bg-transparent openpdv:text-wp-admin-theme-color openpdv:border openpdv:border-wp-admin-theme-color openpdv:hover:bg-wp-admin-theme-color-lightest openpdv:focus:ring-wp-admin-theme-color',
	ghost:
		'openpdv:bg-transparent openpdv:text-gray-700 openpdv:hover:bg-gray-100 openpdv:focus:ring-wp-admin-theme-color',
	'ghost-destructive':
		'openpdv:bg-transparent openpdv:text-red-600 openpdv:hover:bg-red-50 openpdv:focus:ring-red-500',
	text: 'openpdv:bg-transparent openpdv:text-wp-admin-theme-color openpdv:hover:underline openpdv:focus:ring-wp-admin-theme-color',
};

function normalizeVariant(variant: ButtonVariant): CanonicalButtonVariant {
	return variant === 'danger' ? 'destructive' : variant;
}

function buttonClasses(variant: ButtonVariant, disabled: boolean, className?: string): string {
	const normalizedVariant = normalizeVariant(variant);
	const sizeClasses =
		normalizedVariant === 'text' ? 'openpdv:px-0 openpdv:py-0' : 'openpdv:px-3 openpdv:py-1.5';

	return classNames(
		'openpdv:inline-flex openpdv:items-center openpdv:justify-center openpdv:rounded-md openpdv:text-sm openpdv:font-medium openpdv:transition-colors openpdv:duration-150',
		'openpdv:focus:outline-none openpdv:focus:ring-2 openpdv:focus:ring-offset-2',
		sizeClasses,
		variantClasses[normalizedVariant],
		disabled ? 'openpdv:opacity-50 openpdv:cursor-not-allowed' : 'openpdv:cursor-pointer',
		className
	);
}

export function Button({
	variant = 'secondary',
	loading = false,
	disabled,
	className,
	children,
	type = 'button',
	...props
}: ButtonProps) {
	const isDisabled = disabled || loading;

	return (
		<button
			type={type}
			disabled={isDisabled}
			className={buttonClasses(variant, isDisabled, className)}
			{...props}
		>
			{loading && (
				<svg
					aria-hidden="true"
					focusable="false"
					className="openpdv:mr-2 openpdv:h-4 openpdv:w-4 openpdv:animate-spin"
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
				>
					<circle
						className="openpdv:opacity-25"
						cx="12"
						cy="12"
						r="10"
						stroke="currentColor"
						strokeWidth="4"
					/>
					<path
						className="openpdv:opacity-75"
						fill="currentColor"
						d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
					/>
				</svg>
			)}
			{children}
		</button>
	);
}

export interface LinkButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
	variant?: ButtonVariant;
	href: string;
}

/**
 * An anchor styled exactly like `Button`, for navigation that should look like
 * an action (e.g. "Manage stores" linking to another admin screen). Navigation
 * only: there is no disabled state, use `Button` for an action that can be off.
 */
export function LinkButton({
	variant = 'secondary',
	className,
	children,
	...props
}: LinkButtonProps) {
	return (
		<a
			// wp-admin underlines every anchor; the button look has none.
			className={buttonClasses(variant, false, classNames('openpdv:no-underline', className))}
			{...props}
		>
			{children}
		</a>
	);
}
