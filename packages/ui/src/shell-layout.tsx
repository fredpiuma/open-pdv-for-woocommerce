import type { ReactNode } from 'react';

export interface ShellLayoutProps {
	/** A `<NavSidebar>`. */
	sidebar: ReactNode;
	/**
	 * Title-bar content, rendered right after the hamburger in a wrapping flex
	 * row. A consumer with more than a heading lays out its own bar in here.
	 */
	title: ReactNode;
	mobileNavOpen: boolean;
	onToggleMobileNav: () => void;
	footer?: ReactNode;
	/**
	 * Accessible label for the hamburger. Consumers should pass a translated
	 * string. Defaults to "Open main menu".
	 */
	menuLabel?: string;
	/** Main content. */
	children: ReactNode;
}

export function ShellLayout({
	sidebar,
	title,
	mobileNavOpen,
	onToggleMobileNav,
	footer,
	menuLabel = 'Open main menu',
	children,
}: ShellLayoutProps) {
	return (
		<div className="openpdv:flex-1 openpdv:flex openpdv:bg-white">
			{sidebar}

			<div className="openpdv:flex-1 openpdv:flex openpdv:flex-col openpdv:min-w-0">
				{/* Title bar */}
				<div className="openpdv:flex openpdv:items-center openpdv:px-6 openpdv:border-b openpdv:border-gray-200 openpdv:shrink-0 openpdv:min-h-12 openpdv:flex-wrap">
					<button
						type="button"
						aria-label={menuLabel}
						aria-expanded={mobileNavOpen}
						onClick={onToggleMobileNav}
						className="openpdv:lg:hidden openpdv:p-2 openpdv:mr-2 openpdv:rounded-md openpdv:text-gray-600 openpdv:hover:bg-gray-100"
					>
						<svg
							className="openpdv:h-5 openpdv:w-5"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M4 6h16M4 12h16M4 18h16"
							/>
						</svg>
					</button>
					{title}
				</div>

				<main className="openpdv:flex-1 openpdv:px-6 openpdv:py-6">{children}</main>

				{footer}
			</div>
		</div>
	);
}
