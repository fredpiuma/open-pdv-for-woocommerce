import * as React from 'react';

import classNames from 'classnames';

export type ChipVariant =
	'neutral' | 'info' | 'success' | 'warning' | 'error' | 'critical' | 'debug' | 'brand';

export type ChipShape = 'pill' | 'round';
export type ChipSize = 'sm' | 'xs';

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
	variant?: ChipVariant;
	shape?: ChipShape;
	size?: ChipSize;
	icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ChipVariant, string> = {
	neutral: 'openpdv:bg-gray-100 openpdv:text-gray-700',
	info: 'openpdv:bg-blue-50 openpdv:text-blue-700',
	success: 'openpdv:bg-green-50 openpdv:text-green-700',
	warning: 'openpdv:bg-amber-50 openpdv:text-amber-700',
	error: 'openpdv:bg-red-50 openpdv:text-red-700',
	critical: 'openpdv:bg-red-100 openpdv:text-red-800',
	debug: 'openpdv:bg-gray-100 openpdv:text-gray-600',
	brand:
		'openpdv:bg-wp-admin-theme-color openpdv:text-white openpdv:uppercase openpdv:font-semibold openpdv:tracking-wide',
};

const SIZE_CLASSES: Record<ChipSize, string> = {
	sm: 'openpdv:text-xs openpdv:px-2 openpdv:py-0.5',
	xs: 'openpdv:text-[10px] openpdv:px-1.5 openpdv:py-0.5',
};

const SHAPE_CLASSES: Record<ChipShape, string> = {
	pill: 'openpdv:rounded-full',
	round: 'openpdv:rounded-full openpdv:min-w-5 openpdv:justify-center',
};

export function Chip({
	variant = 'neutral',
	shape = 'pill',
	size = 'sm',
	icon,
	className,
	children,
	...props
}: ChipProps) {
	return (
		<span
			className={classNames(
				'openpdv:inline-flex openpdv:items-center openpdv:gap-1 openpdv:font-medium openpdv:leading-none openpdv:shrink-0',
				VARIANT_CLASSES[variant],
				SIZE_CLASSES[size],
				SHAPE_CLASSES[shape],
				className
			)}
			{...props}
		>
			{icon}
			{children}
		</span>
	);
}
