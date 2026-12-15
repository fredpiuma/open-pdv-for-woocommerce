import * as React from 'react';

import classNames from 'classnames';
import * as ReactDOM from 'react-dom';

export interface DropdownMenuProps {
	/** Element that opens the menu when clicked. */
	trigger: React.ReactNode;
	/** Menu items (use DropdownMenuItem). */
	children: React.ReactNode;
	/** Horizontal alignment of the menu relative to the trigger. */
	align?: 'start' | 'end';
	/** Pixel gap between trigger and menu. */
	offset?: number;
	/** Optional className applied to the trigger wrapper. */
	className?: string;
	/** Optional aria-label for the menu. */
	label?: string;
}

export interface DropdownMenuItemProps {
	children: React.ReactNode;
	onSelect?: () => void;
	href?: string;
	disabled?: boolean;
	target?: string;
	rel?: string;
	/** Style the item as a destructive action (red text + red hover). */
	destructive?: boolean;
}

interface MenuContextValue {
	close: () => void;
}

const MenuContext = React.createContext<MenuContextValue | null>(null);

export function DropdownMenu({
	trigger,
	children,
	align = 'end',
	offset = 4,
	className,
	label,
}: DropdownMenuProps) {
	const triggerRef = React.useRef<HTMLSpanElement>(null);
	const menuRef = React.useRef<HTMLDivElement>(null);
	const [open, setOpen] = React.useState(false);
	const [coords, setCoords] = React.useState({ top: 0, left: 0 });
	const menuId = React.useId();

	const updatePosition = React.useCallback(() => {
		if (!triggerRef.current) return;
		const rect = triggerRef.current.getBoundingClientRect();
		const menuWidth = menuRef.current?.offsetWidth ?? 0;
		const left = align === 'end' ? rect.right - menuWidth : rect.left;
		setCoords({ top: rect.bottom + offset, left });
	}, [align, offset]);

	const close = React.useCallback(() => setOpen(false), []);

	const toggle = React.useCallback(() => {
		setOpen((prev) => !prev);
	}, []);

	React.useLayoutEffect(() => {
		if (!open) return;
		updatePosition();
	}, [open, updatePosition]);

	React.useEffect(() => {
		if (!open) return;

		const handleClickOutside = (event: MouseEvent) => {
			const target = event.target as Node;
			if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
				return;
			}
			close();
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				close();
				triggerRef.current?.focus();
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		document.addEventListener('keydown', handleKeyDown);
		window.addEventListener('scroll', updatePosition, true);
		window.addEventListener('resize', updatePosition);

		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
			document.removeEventListener('keydown', handleKeyDown);
			window.removeEventListener('scroll', updatePosition, true);
			window.removeEventListener('resize', updatePosition);
		};
	}, [open, close, updatePosition]);

	const contextValue = React.useMemo(() => ({ close }), [close]);

	return (
		<>
			<span
				ref={triggerRef}
				className={classNames('openpdv:inline-flex', className)}
				onClick={toggle}
				onKeyDown={(event) => {
					if (event.key === 'Enter' || event.key === ' ') {
						event.preventDefault();
						toggle();
					}
				}}
				role="button"
				tabIndex={0}
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={open ? menuId : undefined}
			>
				{trigger}
			</span>
			{open &&
				ReactDOM.createPortal(
					<div
						ref={menuRef}
						id={menuId}
						role="menu"
						aria-label={label}
						className="openpdv:fixed openpdv:z-[99999] openpdv:min-w-[180px] openpdv:rounded-md openpdv:border openpdv:border-gray-200 openpdv:bg-white openpdv:py-1 openpdv:shadow-lg"
						style={{ top: coords.top, left: coords.left }}
					>
						<MenuContext.Provider value={contextValue}>{children}</MenuContext.Provider>
					</div>,
					document.body
				)}
		</>
	);
}

export function DropdownMenuItem({
	children,
	onSelect,
	href,
	disabled,
	target,
	rel,
	destructive,
}: DropdownMenuItemProps) {
	const menu = React.useContext(MenuContext);

	const baseClasses =
		'openpdv:flex openpdv:w-full openpdv:items-center openpdv:px-3 openpdv:py-1.5 openpdv:text-sm openpdv:text-left openpdv:no-underline openpdv:bg-transparent openpdv:border-0 openpdv:cursor-pointer openpdv:focus:outline-none';
	const toneClasses = destructive
		? 'openpdv:text-red-600 openpdv:hover:bg-red-50 openpdv:focus:bg-red-50'
		: 'openpdv:text-gray-700 openpdv:hover:bg-gray-100 openpdv:focus:bg-gray-100';
	const disabledClasses = 'openpdv:opacity-50 openpdv:cursor-not-allowed openpdv:hover:bg-transparent';
	const className = classNames(baseClasses, toneClasses, disabled && disabledClasses);

	const handleSelect = (event: React.SyntheticEvent) => {
		if (disabled) {
			event.preventDefault();
			return;
		}
		onSelect?.();
		menu?.close();
	};

	if (href) {
		return (
			<a
				href={disabled ? undefined : href}
				target={target}
				rel={rel}
				role="menuitem"
				className={className}
				aria-disabled={disabled}
				onClick={handleSelect}
			>
				{children}
			</a>
		);
	}

	return (
		<button
			type="button"
			role="menuitem"
			className={className}
			disabled={disabled}
			onClick={handleSelect}
		>
			{children}
		</button>
	);
}

DropdownMenu.Item = DropdownMenuItem;
