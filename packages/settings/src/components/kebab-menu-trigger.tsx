import * as React from 'react';

import MoreVerticalIcon from '../../assets/more-vertical-icon.svg';

interface KebabMenuTriggerProps {
	label: string;
	testId?: string;
}

export function KebabMenuTrigger({ label, testId }: KebabMenuTriggerProps) {
	return (
		<span
			className="openpdv:inline-flex openpdv:items-center openpdv:justify-center openpdv:w-7 openpdv:h-7 openpdv:rounded-md openpdv:text-gray-500 openpdv:hover:bg-gray-100 openpdv:hover:text-gray-700 openpdv:cursor-pointer"
			data-testid={testId}
			aria-label={label}
		>
			<MoreVerticalIcon className="openpdv:w-4 openpdv:h-4 openpdv:fill-current" />
		</span>
	);
}
