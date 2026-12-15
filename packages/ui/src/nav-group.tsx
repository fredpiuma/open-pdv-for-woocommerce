import type { ReactNode } from 'react';

export interface NavGroupProps {
	heading: string;
	children: ReactNode;
}

export function NavGroup({ heading, children }: NavGroupProps) {
	return (
		<div className="openpdv:mb-4">
			<h3 className="openpdv:px-4 openpdv:mt-3 openpdv:mb-1 openpdv:text-xs openpdv:font-semibold openpdv:uppercase openpdv:tracking-wider openpdv:text-gray-400">
				{heading}
			</h3>
			<nav>{children}</nav>
		</div>
	);
}
