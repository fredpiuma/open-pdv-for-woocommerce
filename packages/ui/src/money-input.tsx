import * as React from 'react';

import { TextInput, type TextInputProps } from './text-input';

export const MoneyInput = React.forwardRef<HTMLInputElement, TextInputProps & { symbol: string }>(
	({ symbol, className, ...props }, ref) => (
		<div className="openpdv:flex openpdv:items-stretch openpdv:rounded-md openpdv:border openpdv:border-gray-300 openpdv:shadow-xs">
			<span className="openpdv:flex openpdv:items-center openpdv:px-2.5 openpdv:bg-gray-50 openpdv:text-gray-500 openpdv:text-sm openpdv:rounded-l-md openpdv:border-r openpdv:border-gray-300">
				{symbol}
			</span>
			<TextInput
				{...props}
				ref={ref}
				inputMode="decimal"
				pattern="\d+(?:\.\d+)?"
				className={`openpdv:rounded-l-none openpdv:border-0 openpdv:shadow-none ${className ?? ''}`}
			/>
		</div>
	)
);
MoneyInput.displayName = 'MoneyInput';
