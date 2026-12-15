import * as React from 'react';

import classNames from 'classnames';

export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	error?: boolean;
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
	({ error, className, type = 'text', ...props }, ref) => {
		return (
			<input
				ref={ref}
				type={type}
				aria-invalid={error || undefined}
				className={classNames(
					'openpdv:block openpdv:w-full openpdv:rounded-md openpdv:border openpdv:px-2.5 openpdv:py-1.5 openpdv:text-sm openpdv:shadow-xs',
					'openpdv:transition-colors openpdv:duration-150',
					'openpdv:focus:outline-none openpdv:focus:ring-2 openpdv:focus:ring-offset-0',
					error
						? 'openpdv:border-red-300 openpdv:focus:border-red-500 openpdv:focus:ring-red-500'
						: 'openpdv:border-gray-300 openpdv:focus:border-wp-admin-theme-color openpdv:focus:ring-wp-admin-theme-color',
					props.disabled && 'openpdv:bg-gray-50 openpdv:text-gray-500 openpdv:cursor-not-allowed',
					className
				)}
				{...props}
			/>
		);
	}
);

TextInput.displayName = 'TextInput';
