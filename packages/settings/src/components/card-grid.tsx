import * as React from 'react';

interface CardGridProps extends React.HTMLAttributes<HTMLDivElement> {
	children: React.ReactNode;
}

export function CardGrid({ children, className = '', ...props }: CardGridProps) {
	return (
		<div
			className={`openpdv:grid openpdv:grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] openpdv:gap-4 ${className}`}
			{...props}
		>
			{children}
		</div>
	);
}
