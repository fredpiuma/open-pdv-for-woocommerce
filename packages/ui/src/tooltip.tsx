import * as React from 'react';

import classNames from 'classnames';
import * as ReactDOM from 'react-dom';

export interface TooltipProps {
	text: string;
	children: React.ReactNode;
	className?: string;
}

export function Tooltip({ text, children, className }: TooltipProps) {
	const triggerRef = React.useRef<HTMLSpanElement>(null);
	const [visible, setVisible] = React.useState(false);
	const [coords, setCoords] = React.useState({ top: 0, left: 0 });
	const tooltipId = React.useId();

	const updatePosition = React.useCallback(() => {
		if (!triggerRef.current) return;
		const rect = triggerRef.current.getBoundingClientRect();
		setCoords({ top: rect.top - 4, left: rect.left + rect.width / 2 });
	}, []);

	const show = React.useCallback(() => {
		updatePosition();
		setVisible(true);
	}, [updatePosition]);

	const hide = React.useCallback(() => setVisible(false), []);

	React.useEffect(() => {
		if (!visible) return;
		window.addEventListener('scroll', updatePosition, true);
		window.addEventListener('resize', updatePosition);
		return () => {
			window.removeEventListener('scroll', updatePosition, true);
			window.removeEventListener('resize', updatePosition);
		};
	}, [visible, updatePosition]);

	return (
		<>
			<span
				ref={triggerRef}
				className={classNames('openpdv:inline-flex', className)}
				onMouseEnter={show}
				onMouseLeave={hide}
				onFocus={show}
				onBlur={hide}
				aria-describedby={visible ? tooltipId : undefined}
				tabIndex={0}
			>
				{children}
			</span>
			{visible &&
				ReactDOM.createPortal(
					<span
						id={tooltipId}
						role="tooltip"
						className="openpdv:fixed openpdv:z-[99999] openpdv:whitespace-nowrap openpdv:rounded openpdv:bg-gray-900 openpdv:px-2 openpdv:py-1 openpdv:text-xs openpdv:text-white openpdv:shadow-lg openpdv:pointer-events-none openpdv:-translate-x-1/2 openpdv:-translate-y-full"
						style={{ top: coords.top, left: coords.left }}
					>
						{text}
					</span>,
					document.body
				)}
		</>
	);
}
