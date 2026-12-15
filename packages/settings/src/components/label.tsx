import * as React from 'react';

import { Tooltip } from './ui/tooltip';
import HelpIcon from '../../assets/comment-question.svg';

interface LabelProps {
	children: React.ReactNode;
	tip?: string;
}

function Label({ children, tip }: LabelProps) {
	return (
		<div className="openpdv:flex openpdv:items-center openpdv:gap-2">
			{children}
			{tip && (
				<Tooltip text={tip}>
					<span className="openpdv:inline-flex openpdv:text-gray-300">
						<HelpIcon className="openpdv:h-4 openpdv:w-4" fill="currentColor" />
					</span>
				</Tooltip>
			)}
		</div>
	);
}

export default Label;
