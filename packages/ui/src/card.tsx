import * as React from 'react';

import classNames from 'classnames';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * Highlight the card with a themed ring/border (used for "active" states
	 * like the currently-active template in the gallery).
	 */
	active?: boolean;
}

export interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * Remove the default padding (useful when the body content needs to bleed
	 * to the card edges, e.g. a thumbnail image).
	 */
	noPadding?: boolean;
}

export type CardFooterProps = React.HTMLAttributes<HTMLDivElement>;

function Card({ active = false, className, children, ...props }: CardProps) {
	return (
		<div
			className={classNames(
				'openpdv:bg-white openpdv:border openpdv:rounded-lg openpdv:overflow-hidden openpdv:flex openpdv:flex-col',
				active
					? 'openpdv:border-wp-admin-theme-color openpdv:ring-1 openpdv:ring-wp-admin-theme-color'
					: 'openpdv:border-gray-200',
				className
			)}
			{...props}
		>
			{children}
		</div>
	);
}

function CardBody({ noPadding = false, className, children, ...props }: CardBodyProps) {
	return (
		<div className={classNames('openpdv:flex-1', !noPadding && 'openpdv:p-4', className)} {...props}>
			{children}
		</div>
	);
}

function CardFooter({ className, children, ...props }: CardFooterProps) {
	return (
		<div
			className={classNames(
				'openpdv:border-t openpdv:border-gray-200 openpdv:bg-gray-50 openpdv:px-4 openpdv:py-2.5',
				className
			)}
			{...props}
		>
			{children}
		</div>
	);
}

Card.Body = CardBody;
Card.Footer = CardFooter;

export { Card, CardBody, CardFooter };
