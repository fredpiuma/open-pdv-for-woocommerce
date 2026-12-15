import type { ReactNode } from 'react';

export interface NavSidebarProps {
	/** Drawer state below `lg`; the sidebar is always shown at `lg` and up. */
	isOpen: boolean;
	/** The brand row content (icon + word). The caller owns any SVG import. */
	brand: ReactNode;
	/** The nav groups. */
	children: ReactNode;
	/** Pinned below the scroll area, e.g. a "Move store to Trash" link. */
	foot?: ReactNode;
	/** When given, renders a close control in the brand row below `lg`. */
	onClose?: () => void;
	/** Accessible name for the `<aside>`. Consumers should pass a translated string. */
	ariaLabel?: string;
	/**
	 * Accessible label for the close control. Consumers should pass a
	 * translated string. Defaults to "Close menu" if not provided.
	 */
	closeLabel?: string;
	/**
	 * Below `lg`, the open sidebar floats over the page under the WP admin bar,
	 * with a backdrop that calls `onClose`, instead of pushing the content
	 * aside. Both stack above the WP admin menu (z-index 9990) and below the
	 * admin bar (99999). When closed it is `invisible` below `lg` in place of
	 * `inert`, which cannot be scoped to a breakpoint: that keeps its links out
	 * of the tab order. At `lg` and up it is the static sidebar either way.
	 * Defaults to `false`.
	 */
	overlay?: boolean;
}

export function NavSidebar({
	isOpen,
	brand,
	children,
	foot,
	onClose,
	ariaLabel,
	closeLabel = 'Close menu',
	overlay = false,
}: NavSidebarProps) {
	const aside = (
		<aside
			aria-label={ariaLabel}
			className={[
				'openpdv:w-56 openpdv:shrink-0 openpdv:border-r openpdv:border-gray-200 openpdv:bg-gray-50 openpdv:flex openpdv:flex-col',
				// Visibility flips after the slide-out, so a closed overlay leaves the tab order.
				overlay ? 'openpdv:transition-[margin,visibility]' : 'openpdv:transition-[margin]',
				'openpdv:duration-300 openpdv:ease-in-out',
				'openpdv:lg:ml-0',
				isOpen ? 'openpdv:ml-0' : 'openpdv:-ml-56',
				overlay &&
					'openpdv:fixed openpdv:top-[var(--wp-admin--admin-bar--height,0px)] openpdv:bottom-0 openpdv:left-0 openpdv:z-[9992] openpdv:lg:static openpdv:lg:top-auto openpdv:lg:z-auto',
				overlay && !isOpen && 'openpdv:invisible openpdv:lg:visible',
			]
				.filter(Boolean)
				.join(' ')}
		>
			{/* Logo + title */}
			<div className="openpdv:flex openpdv:items-center openpdv:gap-3 openpdv:px-4 openpdv:border-b openpdv:border-gray-200 openpdv:h-12">
				{brand}
				{onClose && (
					<button
						type="button"
						aria-label={closeLabel}
						onClick={onClose}
						className="openpdv:lg:hidden openpdv:ml-auto openpdv:p-2 openpdv:rounded-md openpdv:text-lg openpdv:leading-none openpdv:text-gray-600 openpdv:hover:bg-gray-100"
					>
						&times;
					</button>
				)}
			</div>

			{/* Nav groups */}
			<div className="openpdv:flex-1 openpdv:overflow-y-auto openpdv:py-2">{children}</div>

			{foot && (
				<div className="openpdv:border-t openpdv:border-gray-200 openpdv:px-4 openpdv:py-3">{foot}</div>
			)}
		</aside>
	);

	if (!overlay) return aside;

	return (
		<>
			{aside}
			{isOpen && onClose && (
				// Pointer-only: the × in the brand row is the accessible close control.
				<div
					aria-hidden="true"
					data-testid="nav-backdrop"
					onClick={onClose}
					className="openpdv:fixed openpdv:inset-0 openpdv:z-[9991] openpdv:bg-black/40 openpdv:lg:hidden"
				/>
			)}
		</>
	);
}
