import * as React from 'react';

import classNames from 'classnames';

export type PreviewPaperWidth = 'a4' | '58mm' | '80mm' | 'screen' | 'phone';

export const PREVIEW_ZOOM_STEPS = [
	10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200,
] as const;

export type PreviewZoom = (typeof PREVIEW_ZOOM_STEPS)[number];

const CANVAS_PAD_PX = 16;

interface ContentSize {
	width: number;
	height: number;
}

/**
 * True paper dimensions in CSS px. Used as the preview size until the rendered
 * document has been measured — the measured content size takes over once known.
 */
export const PAPER_DIMENSIONS: Record<PreviewPaperWidth, ContentSize> = {
	a4: { width: 794, height: 1123 },
	screen: { width: 1280, height: 800 },
	phone: { width: 390, height: 844 },
	'58mm': { width: 219, height: 520 },
	'80mm': { width: 302, height: 520 },
};

export interface PreviewViewportProps extends Omit<
	React.HTMLAttributes<HTMLDivElement>,
	'children'
> {
	children: React.ReactNode;
	paperWidth?: PreviewPaperWidth;
	zoomInLabel: string;
	zoomOutLabel: string;
	contentClassName?: string;
}

function pickAutoFitZoom(
	paperW: number,
	paperH: number,
	availW: number,
	availH: number
): PreviewZoom {
	if (availW <= 0 || availH <= 0) return 100;
	const candidates = PREVIEW_ZOOM_STEPS.filter((z) => z <= 100)
		.slice()
		.reverse();
	for (const z of candidates) {
		const s = z / 100;
		if (paperW * s <= availW && paperH * s <= availH) return z;
	}
	return candidates[candidates.length - 1];
}

export function PreviewViewport({
	children,
	paperWidth = 'a4',
	zoomInLabel,
	zoomOutLabel,
	className,
	contentClassName,
	...props
}: PreviewViewportProps) {
	const scrollAreaRef = React.useRef<HTMLDivElement>(null);
	const canvasRef = React.useRef<HTMLDivElement>(null);
	const fallback = PAPER_DIMENSIONS[paperWidth];
	// A screen or phone preview is a device frame: the document inside fills it and may scroll,
	// so its scroll size must not drive the canvas (a wide template would snap the frame back
	// to desktop width). Paper previews keep tracking the rendered document.
	const isDeviceFrame = paperWidth === 'screen' || paperWidth === 'phone';
	const [contentSize, setContentSize] = React.useState<ContentSize | null>(null);
	const canvasW = (isDeviceFrame ? null : contentSize?.width) ?? fallback.width;
	const canvasH = (isDeviceFrame ? null : contentSize?.height) ?? fallback.height;
	const [zoom, setZoom] = React.useState<PreviewZoom>(100);
	const [userPicked, setUserPicked] = React.useState(false);

	// Paper size changed (e.g. a different template) — drop the stale
	// measurement and re-enable auto-fit until the new frame is measured.
	const [measuredPaperWidth, setMeasuredPaperWidth] = React.useState(paperWidth);
	if (measuredPaperWidth !== paperWidth) {
		setMeasuredPaperWidth(paperWidth);
		setContentSize(null);
		setUserPicked(false);
	}

	// Measure the wrapped iframe so the canvas tracks the rendered document
	// instead of the fixed paper dimensions. srcDoc previews are same-origin and
	// measurable; a cross-origin `src` falls back to the paper dimensions.
	React.useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas || isDeviceFrame) return;

		let iframe: HTMLIFrameElement | null = null;
		let resizeObserver: ResizeObserver | null = null;

		const measure = () => {
			let body: HTMLElement | null = null;
			try {
				body = iframe?.contentDocument?.body ?? null;
			} catch {
				return; // cross-origin document — not measurable from the host
			}
			if (!body) return;
			const width = body.scrollWidth;
			const height = body.scrollHeight;
			if (width <= 0 || height <= 0) return;
			setContentSize((prev) =>
				prev && prev.width === width && prev.height === height ? prev : { width, height }
			);
		};

		const handleLoad = () => {
			let doc: Document | null = null;
			try {
				doc = iframe?.contentDocument ?? null;
			} catch {
				doc = null;
			}
			resizeObserver?.disconnect();
			resizeObserver = null;
			if (!doc?.body) {
				setContentSize((prev) => (prev === null ? prev : null));
				return;
			}
			// Zero the UA body margin and hide overflow so the measurement
			// reflects the document itself, not a transient scrollbar.
			if (!doc.getElementById('open-pdv-preview-reset')) {
				const style = doc.createElement('style');
				style.id = 'open-pdv-preview-reset';
				style.textContent = 'html,body{margin:0;padding:0;overflow:hidden;}';
				doc.head?.appendChild(style);
			}
			measure();
			if (typeof ResizeObserver !== 'undefined') {
				resizeObserver = new ResizeObserver(measure);
				resizeObserver.observe(doc.body);
			}
		};

		const attach = () => {
			const next = canvas.querySelector('iframe');
			if (next === iframe) return;
			iframe?.removeEventListener('load', handleLoad);
			resizeObserver?.disconnect();
			resizeObserver = null;
			iframe = next;
			if (!iframe) return;
			iframe.addEventListener('load', handleLoad);
			// srcDoc content can already be parsed by the time we attach.
			try {
				if (iframe.contentDocument?.readyState === 'complete') handleLoad();
			} catch {
				// cross-origin — leave it to the paper-dimension fallback
				setContentSize((prev) => (prev === null ? prev : null));
			}
		};

		attach();
		// The iframe element can be swapped out (e.g. a keyed remount), so watch
		// the canvas subtree and re-attach when that happens.
		const mutationObserver = new MutationObserver(attach);
		mutationObserver.observe(canvas, { childList: true, subtree: true });

		return () => {
			mutationObserver.disconnect();
			iframe?.removeEventListener('load', handleLoad);
			resizeObserver?.disconnect();
		};
	}, [isDeviceFrame]);

	// Auto-fit the preview to the viewport until the user picks a zoom; re-runs
	// when the measured content size changes so a freshly measured frame is
	// fitted, and observes the scroll area so a modal that lays out at 0×0 first
	// is still fitted once it has real dimensions. The scroll area, not the whole
	// viewport, is measured so the zoom toolbar's row is not counted as space.
	React.useLayoutEffect(() => {
		if (userPicked) return;
		const el = scrollAreaRef.current;
		if (!el) return;
		const applyAutoFit = () => {
			if (userPicked) return;
			const availW = el.clientWidth - CANVAS_PAD_PX * 2;
			const availH = el.clientHeight - CANVAS_PAD_PX * 2;
			if (availW <= 0 || availH <= 0) return;
			setZoom(pickAutoFitZoom(canvasW, canvasH, availW, availH));
		};

		applyAutoFit();
		if (typeof ResizeObserver === 'undefined') return;

		const resizeObserver = new ResizeObserver(applyAutoFit);
		resizeObserver.observe(el);
		return () => resizeObserver.disconnect();
	}, [canvasW, canvasH, userPicked]);

	const scale = zoom / 100;
	const currentIndex = PREVIEW_ZOOM_STEPS.indexOf(zoom);
	const canZoomOut = currentIndex > 0;
	const canZoomIn = currentIndex < PREVIEW_ZOOM_STEPS.length - 1;
	const stepZoom = (delta: number) => {
		const next = Math.max(0, Math.min(PREVIEW_ZOOM_STEPS.length - 1, currentIndex + delta));
		setUserPicked(true);
		setZoom(PREVIEW_ZOOM_STEPS[next]);
	};

	const buttonClass =
		'openpdv:flex openpdv:h-7 openpdv:w-7 openpdv:cursor-pointer openpdv:items-center openpdv:justify-center openpdv:border-0 openpdv:bg-transparent openpdv:text-base openpdv:leading-none openpdv:text-gray-700 openpdv:hover:bg-gray-100 openpdv:disabled:cursor-default openpdv:disabled:text-gray-300 openpdv:disabled:hover:bg-transparent';

	return (
		<div
			className={classNames(
				'openpdv:relative openpdv:flex openpdv:min-h-0 openpdv:flex-1 openpdv:flex-col openpdv:rounded openpdv:border openpdv:border-gray-200 openpdv:bg-gray-100',
				className
			)}
			{...props}
		>
			{/* A row of its own, so the controls never sit over the paper's corner. */}
			<div className="openpdv:flex openpdv:shrink-0 openpdv:justify-end openpdv:px-2 openpdv:pt-2">
				<div
					data-testid="preview-viewport-zoom-controls"
					className="openpdv:inline-flex openpdv:items-stretch openpdv:overflow-hidden openpdv:rounded-md openpdv:border openpdv:border-gray-300 openpdv:bg-white/95 openpdv:shadow-sm"
				>
					<button
						type="button"
						aria-label={zoomOutLabel}
						title={zoomOutLabel}
						disabled={!canZoomOut}
						onClick={() => stepZoom(-1)}
						className={buttonClass}
					>
						&minus;
					</button>
					<span
						data-testid="preview-viewport-zoom-value"
						className="openpdv:inline-flex openpdv:min-w-[44px] openpdv:items-center openpdv:justify-center openpdv:border-l openpdv:border-r openpdv:border-gray-200 openpdv:px-2 openpdv:text-xs openpdv:tabular-nums openpdv:text-gray-700"
						role="status"
						aria-label={`Zoom ${zoom}%`}
						aria-live="polite"
					>
						{zoom}%
					</span>
					<button
						type="button"
						aria-label={zoomInLabel}
						title={zoomInLabel}
						disabled={!canZoomIn}
						onClick={() => stepZoom(1)}
						className={buttonClass}
					>
						+
					</button>
				</div>
			</div>
			<div
				ref={scrollAreaRef}
				data-testid="preview-viewport-scroll-area"
				className="openpdv:min-h-0 openpdv:flex-1 openpdv:overflow-auto openpdv:p-4"
			>
				<div
					data-testid="preview-viewport-canvas-frame"
					className="openpdv:mx-auto openpdv:overflow-hidden"
					style={{
						width: canvasW * scale,
						height: canvasH * scale,
					}}
				>
					<div
						ref={canvasRef}
						data-testid="preview-viewport-canvas"
						className={contentClassName}
						style={{
							width: canvasW,
							height: canvasH,
							transform: `scale(${scale})`,
							transformOrigin: 'top left',
						}}
					>
						{children}
					</div>
				</div>
			</div>
		</div>
	);
}
