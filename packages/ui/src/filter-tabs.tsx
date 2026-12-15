import * as React from 'react';

import classNames from 'classnames';

export interface FilterTabItem {
	key: string;
	label: React.ReactNode;
	disabled?: boolean;
}

export interface FilterTabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
	items: readonly FilterTabItem[];
	value: string;
	onChange: (value: string) => void;
}

interface IndicatorRect {
	left: number;
	width: number;
}

export function FilterTabs({ items, value, onChange, className, ...props }: FilterTabsProps) {
	const containerRef = React.useRef<HTMLDivElement | null>(null);
	const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());
	const [indicator, setIndicator] = React.useState<IndicatorRect | null>(null);

	const measure = React.useCallback(() => {
		const container = containerRef.current;
		const tab = tabRefs.current.get(value);
		if (!container || !tab) {
			setIndicator(null);
			return;
		}

		const containerRect = container.getBoundingClientRect();
		const tabRect = tab.getBoundingClientRect();

		setIndicator({
			left: tabRect.left - containerRect.left,
			width: tabRect.width,
		});
	}, [value]);

	React.useLayoutEffect(() => {
		measure();
	}, [measure, items]);

	React.useEffect(() => {
		const container = containerRef.current;
		if (!container || typeof ResizeObserver === 'undefined') return;

		const observer = new ResizeObserver(() => measure());
		observer.observe(container);
		return () => observer.disconnect();
	}, [measure]);

	const setTabRef = (key: string) => (node: HTMLButtonElement | null) => {
		if (node) {
			tabRefs.current.set(key, node);
		} else {
			tabRefs.current.delete(key);
		}
	};

	return (
		<div
			ref={containerRef}
			className={classNames(
				'openpdv:relative openpdv:inline-flex openpdv:items-center openpdv:gap-1 openpdv:rounded-full openpdv:bg-gray-100 openpdv:p-1',
				className
			)}
			{...props}
		>
			{indicator && (
				<div
					data-testid="filter-tabs-indicator"
					aria-hidden="true"
					className="openpdv:absolute openpdv:top-1 openpdv:bottom-1 openpdv:rounded-full openpdv:bg-wp-admin-theme-color openpdv:transition-all openpdv:duration-200 openpdv:ease-out"
					// Offset by container's 4px (`p-1`) padding so the indicator aligns
					// with the active tab's left edge.
					style={{ transform: `translateX(${indicator.left - 4}px)`, width: indicator.width }}
				/>
			)}
			{items.map((item) => {
				const isActive = value === item.key;
				return (
					<button
						key={item.key}
						ref={setTabRef(item.key)}
						type="button"
						disabled={item.disabled}
						aria-pressed={isActive}
						onClick={() => onChange(item.key)}
						className={classNames(
							'openpdv:relative openpdv:z-10 openpdv:px-3 openpdv:py-1 openpdv:rounded-full openpdv:text-sm openpdv:font-medium openpdv:transition-colors openpdv:bg-transparent openpdv:border-0',
							item.disabled ? 'openpdv:cursor-not-allowed openpdv:opacity-50' : 'openpdv:cursor-pointer',
							isActive ? 'openpdv:text-white' : 'openpdv:text-gray-600 openpdv:hover:text-gray-900'
						)}
					>
						{item.label}
					</button>
				);
			})}
		</div>
	);
}
