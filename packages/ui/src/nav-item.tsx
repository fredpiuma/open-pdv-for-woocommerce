import * as React from 'react';

import classNames from 'classnames';

export interface NavItemProps extends Omit<
	React.AnchorHTMLAttributes<HTMLAnchorElement>,
	'children'
> {
	label: string;
	active: boolean;
	/** Rendered after the label, e.g. a `<Chip>`. The caller owns hide-on-zero. */
	badge?: React.ReactNode;
}

/** Forwards its ref to the `<a>`, so router link props (which carry a ref) spread straight in. */
export const NavItem = React.forwardRef<HTMLAnchorElement, NavItemProps>(function NavItem(
	{ label, active, badge, ...rest },
	ref
) {
	return (
		<a
			{...rest}
			ref={ref}
			aria-current={active ? 'page' : undefined}
			className={classNames(
				'openpdv:flex openpdv:items-center openpdv:justify-between openpdv:px-4 openpdv:py-2 openpdv:text-sm openpdv:no-underline openpdv:border-l-3 openpdv:transition-colors openpdv:hover:bg-gray-100 openpdv:focus-visible:outline-none openpdv:focus-visible:bg-gray-100',
				active
					? 'openpdv:border-wp-admin-theme-color openpdv:bg-wp-admin-theme-color-lightest openpdv:text-gray-900 openpdv:font-semibold'
					: 'openpdv:border-transparent openpdv:text-gray-600 openpdv:hover:text-gray-900 openpdv:hover:bg-gray-50',
				rest.className
			)}
		>
			{label}
			{badge}
		</a>
	);
});
