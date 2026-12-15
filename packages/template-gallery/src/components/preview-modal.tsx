import * as React from 'react';

import { addQueryArgs } from '@wordpress/url';

import {
	buildPreviewFrameHtml,
	renderLogiclessPreview,
	renderThermalPreview,
} from '@open-pdv/thermal-utils';
import { Button, PAPER_DIMENSIONS, PreviewViewport, type PreviewPaperWidth } from '@open-pdv/ui';

import { usePreview } from '../hooks/use-preview';
import { getGalleryPreviewSrc } from '../preview-assets';
import { t } from '../translations';
import { PreviewToggle } from './preview-toggle';

import type { PreviewResponse } from '../types';

interface PreviewModalProps {
	templateType: 'receipt' | 'display' | 'closure' | 'report';
	templateId: number | string;
	templateName: string;
	templateDescription?: string;
	isGallery: boolean;
	onClose: () => void;
	onActivate?: () => void;
	/** Label for the primary action on an installed template; defaults to Activate. */
	activateLabel?: string;
	/** Hide the primary action, e.g. a disabled display cannot be set Live. */
	canActivate?: boolean;
	onCustomize?: () => void;
}

function buildRenderedPreviewFrame(preview: PreviewResponse): string {
	if (preview.engine === 'thermal' && preview.template_content != null && preview.receipt_data) {
		return buildPreviewFrameHtml({
			bodyHtml: renderThermalPreview(preview.template_content, preview.receipt_data),
			paperWidth: preview.paper_width,
		});
	}

	if (preview.engine === 'logicless' && preview.template_content != null && preview.receipt_data) {
		return buildPreviewFrameHtml({
			bodyHtml: renderLogiclessPreview(preview.template_content, {
				t: true,
				...preview.receipt_data,
			}),
			paperWidth: 'a4',
		});
	}

	return '';
}

function getPreviewPaperWidth(preview: PreviewResponse): PreviewPaperWidth {
	if (preview.paper_width === '58mm') return '58mm';
	if (preview.paper_width === '80mm') return '80mm';
	return 'a4';
}

const PREVIEW_IFRAME_CLASS = 'openpdv:block openpdv:h-full openpdv:w-full openpdv:border-0 openpdv:bg-white';

function PreviewFrameContent({
	preview,
	templateName,
}: {
	preview: PreviewResponse;
	templateName: string;
}) {
	const srcdoc = React.useMemo(() => {
		try {
			return buildPreviewModalSrcDoc(preview);
		} catch {
			return buildPreviewFrameHtml({
				bodyHtml: `<div style="color:red;padding:16px;">${t('modal.render_error')}</div>`,
				paperWidth: preview.paper_width ?? 'a4',
			});
		}
	}, [preview]);

	if (!srcdoc) {
		return null;
	}

	return (
		<PreviewViewport
			paperWidth={getPreviewPaperWidth(preview)}
			zoomInLabel={t('modal.zoom_in')}
			zoomOutLabel={t('modal.zoom_out')}
		>
			<iframe
				srcDoc={srcdoc}
				title={t('modal.preview_title', { templateName })}
				className={PREVIEW_IFRAME_CLASS}
				sandbox="allow-same-origin"
			/>
		</PreviewViewport>
	);
}

export function buildPreviewModalSrcDoc(preview: PreviewResponse): string {
	const renderedFrame = buildRenderedPreviewFrame(preview);
	if (renderedFrame) {
		return renderedFrame;
	}

	if (preview.preview_html) {
		return isFullHtmlDocument(preview.preview_html)
			? preview.preview_html
			: buildPreviewFrameHtml({
					bodyHtml: preview.preview_html,
					paperWidth: preview.paper_width ?? 'a4',
				});
	}

	return '';
}

function isFullHtmlDocument(html: string): boolean {
	const h = html.trimStart().toLowerCase();
	return h.startsWith('<!doctype') || h.startsWith('<html');
}

export function buildDisplayPreviewUrl(
	base: string,
	{ state, ...target }: { state: string; gallery?: string; template?: number | string }
): string {
	return addQueryArgs(base, { preview: state, ...target });
}

export function PreviewModal(props: PreviewModalProps) {
	return props.templateType === 'display' ? (
		<PreviewModalContent {...props} />
	) : (
		<ReceiptPreviewModal {...props} />
	);
}

function ReceiptPreviewModal(props: PreviewModalProps) {
	const hasPosOrders = Boolean((window as any).openpdv?.templateGallery?.hasPosOrders);
	const isDocument = props.templateType === 'closure' || props.templateType === 'report';
	const [selectedSource, setSource] = React.useState<'sample' | 'order'>(
		hasPosOrders ? 'order' : 'sample'
	);
	const source = isDocument ? 'sample' : selectedSource;
	const orderId = source === 'order' ? 'latest' : undefined;
	const {
		data: preview,
		isFetching,
		isError,
	} = usePreview(props.templateId, orderId, props.templateType);

	// Let the errored order observer mount and retry before falling back.
	React.useEffect(() => {
		if (!isError || isFetching || source !== 'order') return;

		const fallbackTimer = window.setTimeout(() => setSource('sample'), 0);
		return () => window.clearTimeout(fallbackTimer);
	}, [isError, isFetching, source]);

	return (
		<PreviewModalContent
			{...props}
			preview={preview}
			isFetching={isFetching}
			controls={
				!isDocument && (
					<PreviewToggle source={source} disabled={!hasPosOrders} onToggle={setSource} />
				)
			}
		/>
	);
}

// The seven display states in the order a sale happens, grouped the way a cashier thinks
// about them. Each row of the strip is a live thumbnail of that state.
const DISPLAY_STATE_GROUPS: readonly { group: string; states: readonly string[] }[] = [
	{ group: 'between_sales', states: ['idle'] },
	{ group: 'during_sale', states: ['cart.empty', 'cart'] },
	{
		group: 'paying',
		states: ['payment.started', 'payment.approved', 'payment.declined', 'payment.complete'],
	},
];
const THUMB_SCALE = 96 / PAPER_DIMENSIONS.screen.width;

function DisplayStateStrip({
	state,
	onChange,
	urlFor,
}: {
	state: string;
	onChange: (state: string) => void;
	urlFor: (state: string) => string;
}) {
	const order = DISPLAY_STATE_GROUPS.flatMap((group) => group.states);
	const stripRef = React.useRef<HTMLDivElement>(null);
	// One tab stop for the whole strip; arrow keys walk the states in sale order.
	const onKeyDown = (event: React.KeyboardEvent) => {
		const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
		if (!step) return;
		event.preventDefault();
		const next = order[(order.indexOf(state) + step + order.length) % order.length];
		onChange(next);
		stripRef.current?.querySelector<HTMLElement>(`[data-state="${next}"]`)?.focus();
	};
	return (
		<div
			ref={stripRef}
			role="radiogroup"
			aria-label={t('modal.display_state')}
			data-testid="display-state-strip"
			onKeyDown={onKeyDown}
			className="openpdv:w-60 openpdv:shrink-0 openpdv:overflow-y-auto openpdv:pr-1 openpdv:flex openpdv:flex-col openpdv:gap-1"
		>
			{DISPLAY_STATE_GROUPS.map(({ group, states }) => (
				<React.Fragment key={group}>
					<div
						role="presentation"
						className="openpdv:text-[11px] openpdv:font-semibold openpdv:uppercase openpdv:tracking-wider openpdv:text-gray-500 openpdv:px-1.5 openpdv:pt-2 openpdv:pb-0.5"
					>
						{t(`modal.state_group_${group}`)}
					</div>
					{states.map((value) => {
						const key = value.replace('.', '_');
						const selected = state === value;
						return (
							<div
								key={value}
								role="radio"
								aria-checked={selected}
								aria-label={t(`modal.state_${key}`)}
								tabIndex={selected ? 0 : -1}
								data-state={value}
								onClick={() => onChange(value)}
								className={`openpdv:flex openpdv:items-center openpdv:gap-2.5 openpdv:w-full openpdv:text-left openpdv:rounded-md openpdv:border-2 openpdv:p-1 openpdv:cursor-pointer openpdv:bg-transparent ${selected ? 'openpdv:border-wp-admin-theme-color openpdv:bg-blue-50' : 'openpdv:border-transparent openpdv:hover:bg-gray-100'}`}
							>
								<div
									className="openpdv:relative openpdv:shrink-0 openpdv:overflow-hidden openpdv:rounded openpdv:bg-white openpdv:shadow-sm"
									style={{ width: 96, height: PAPER_DIMENSIONS.screen.height * THUMB_SCALE }}
								>
									<iframe
										src={urlFor(value)}
										loading="lazy"
										tabIndex={-1}
										aria-hidden="true"
										title={t(`modal.state_${key}`)}
										className="openpdv:border-0 openpdv:pointer-events-none"
										style={{
											width: PAPER_DIMENSIONS.screen.width,
											height: PAPER_DIMENSIONS.screen.height,
											transform: `scale(${THUMB_SCALE})`,
											transformOrigin: 'top left',
										}}
									/>
								</div>
								<div className="openpdv:min-w-0 openpdv:leading-tight">
									<div className="openpdv:text-[13px] openpdv:font-medium openpdv:text-gray-900">
										{t(`modal.state_${key}`)}
									</div>
									<div className="openpdv:text-[11px] openpdv:text-gray-500 openpdv:mt-0.5">
										{t(`modal.state_desc_${key}`)}
									</div>
								</div>
							</div>
						);
					})}
				</React.Fragment>
			))}
		</div>
	);
}

function PreviewModalContent({
	templateType,
	templateId,
	templateName,
	templateDescription,
	isGallery,
	onClose,
	onActivate,
	activateLabel,
	canActivate = true,
	onCustomize,
	preview,
	isFetching,
	controls,
}: PreviewModalProps & {
	preview?: PreviewResponse;
	isFetching?: boolean;
	controls?: React.ReactNode;
}) {
	const [state, setState] = React.useState('cart');
	const [viewport, setViewport] = React.useState<'screen' | 'phone'>('screen');
	const { isProActive, displayPreviewUrl } = (window as any).openpdv?.templateGallery ?? {};
	const isDisplay = templateType === 'display';
	const imageSrc = isDisplay && isGallery ? getGalleryPreviewSrc(String(templateId)) : undefined;
	const dialogRef = React.useRef<HTMLDivElement>(null);
	const closeButtonRef = React.useRef<HTMLButtonElement>(null);
	const previousFocusedElementRef = React.useRef<HTMLElement | null>(null);
	const titleId = React.useId();
	const canRenderFrame = Boolean(
		preview &&
		(preview.engine === 'thermal' || preview.engine === 'logicless') &&
		((preview.template_content != null && preview.receipt_data) || preview.preview_html)
	);

	React.useEffect(() => {
		previousFocusedElementRef.current =
			document.activeElement instanceof HTMLElement ? document.activeElement : null;

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		closeButtonRef.current?.focus();

		const handler = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onClose();
				return;
			}

			if (e.key !== 'Tab') return;
			const dialog = dialogRef.current;
			if (!dialog) return;

			const focusableElements = dialog.querySelectorAll<HTMLElement>(
				'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
			);
			if (focusableElements.length === 0) {
				e.preventDefault();
				return;
			}

			const first = focusableElements[0];
			const last = focusableElements[focusableElements.length - 1];
			const active = document.activeElement as HTMLElement | null;

			if (e.shiftKey) {
				if (active === first || !dialog.contains(active)) {
					e.preventDefault();
					last.focus();
				}
				return;
			}

			if (active === last) {
				e.preventDefault();
				first.focus();
			}
		};

		document.addEventListener('keydown', handler);

		return () => {
			document.removeEventListener('keydown', handler);
			document.body.style.overflow = previousOverflow;
			previousFocusedElementRef.current?.focus();
		};
	}, [onClose]);

	return (
		<div
			className="openpdv:fixed openpdv:inset-0 openpdv:z-50 openpdv:flex openpdv:items-center openpdv:justify-center openpdv:bg-black/50"
			onClick={onClose}
			role="dialog"
			aria-modal="true"
			aria-labelledby={titleId}
		>
			<div
				ref={dialogRef}
				tabIndex={-1}
				className="openpdv:bg-white openpdv:rounded-lg openpdv:shadow-xl openpdv:max-w-4xl openpdv:w-full openpdv:h-[90vh] openpdv:flex openpdv:flex-col openpdv:m-4"
				onClick={(e) => e.stopPropagation()}
			>
				{/* Header */}
				<div className="openpdv:flex openpdv:items-center openpdv:justify-between openpdv:p-4 openpdv:border-b openpdv:border-gray-200">
					<div className="openpdv:min-w-0">
						<h2 id={titleId} className="openpdv:text-lg openpdv:font-semibold openpdv:m-0">
							{templateName}
						</h2>
						{templateDescription && (
							<p className="openpdv:text-sm openpdv:text-gray-500 openpdv:m-0 openpdv:mt-1">
								{templateDescription}
							</p>
						)}
					</div>
					<div className="openpdv:flex openpdv:items-center openpdv:gap-2 openpdv:shrink-0">
						{controls}
						{isDisplay && isProActive && (
							<>
								<div
									role="radiogroup"
									aria-label={t('modal.viewport')}
									className="openpdv:flex openpdv:bg-slate-100 openpdv:rounded openpdv:border openpdv:border-slate-200 openpdv:overflow-hidden"
								>
									{(['screen', 'phone'] as const).map((value) => (
										<button
											key={value}
											type="button"
											role="radio"
											aria-checked={viewport === value}
											onClick={() => setViewport(value)}
											className={`openpdv:px-2.5 openpdv:py-1 openpdv:text-xs openpdv:font-medium openpdv:transition-colors ${viewport === value ? 'openpdv:text-white' : 'openpdv:text-slate-500 openpdv:cursor-pointer'}`}
											style={
												viewport === value
													? { backgroundColor: 'var(--wp-admin-theme-color, #007cba)' }
													: undefined
											}
										>
											{t(`modal.viewport_${value}`)}
										</button>
									))}
								</div>
							</>
						)}
						<button
							ref={closeButtonRef}
							type="button"
							onClick={onClose}
							className="openpdv:text-gray-400 openpdv:hover:text-gray-600 openpdv:text-2xl openpdv:leading-none openpdv:bg-transparent openpdv:border-0 openpdv:cursor-pointer openpdv:p-1"
							aria-label={t('modal.close')}
						>
							&times;
						</button>
					</div>
				</div>

				{/* Preview iframe */}
				<div className="openpdv:flex-1 openpdv:min-h-0 openpdv:flex openpdv:flex-col openpdv:p-4 openpdv:bg-gray-50">
					{isDisplay ? (
						isProActive || imageSrc ? (
							<div className="openpdv:flex openpdv:flex-1 openpdv:min-h-0 openpdv:gap-3">
								{isProActive && (
									<DisplayStateStrip
										state={state}
										onChange={setState}
										urlFor={(value) =>
											buildDisplayPreviewUrl(displayPreviewUrl, {
												state: value,
												...(isGallery ? { gallery: String(templateId) } : { template: templateId }),
											})
										}
									/>
								)}
								<PreviewViewport
									paperWidth={isProActive ? viewport : 'screen'}
									zoomInLabel={t('modal.zoom_in')}
									zoomOutLabel={t('modal.zoom_out')}
									className="openpdv:flex-1 openpdv:min-w-0"
								>
									{isProActive ? (
										<iframe
											key={viewport}
											data-testid="display-preview-frame"
											src={buildDisplayPreviewUrl(displayPreviewUrl, {
												state,
												...(isGallery ? { gallery: String(templateId) } : { template: templateId }),
											})}
											title={t('modal.preview_title', { templateName })}
											className={PREVIEW_IFRAME_CLASS}
										/>
									) : (
										<img
											src={imageSrc}
											alt={t('modal.preview_title', { templateName })}
											className="openpdv:w-full openpdv:h-full openpdv:object-contain"
										/>
									)}
								</PreviewViewport>
							</div>
						) : (
							<p className="openpdv:text-gray-500 openpdv:text-center">
								{t('modal.display_needs_pro')}
							</p>
						)
					) : isFetching ? (
						<div className="openpdv:flex openpdv:flex-1 openpdv:items-center openpdv:justify-center">
							<span className="openpdv:text-gray-400">{t('modal.loading')}</span>
						</div>
					) : preview && canRenderFrame ? (
						<PreviewFrameContent preview={preview} templateName={templateName} />
					) : preview?.preview_html ? (
						<PreviewViewport
							paperWidth={getPreviewPaperWidth(preview)}
							zoomInLabel={t('modal.zoom_in')}
							zoomOutLabel={t('modal.zoom_out')}
						>
							<iframe
								srcDoc={buildPreviewModalSrcDoc(preview)}
								title={t('modal.preview_title', { templateName })}
								className={PREVIEW_IFRAME_CLASS}
								sandbox="allow-same-origin"
							/>
						</PreviewViewport>
					) : preview?.preview_url ? (
						<PreviewViewport
							paperWidth={getPreviewPaperWidth(preview)}
							zoomInLabel={t('modal.zoom_in')}
							zoomOutLabel={t('modal.zoom_out')}
						>
							<iframe
								src={preview.preview_url}
								title={t('modal.preview_title', { templateName })}
								className={PREVIEW_IFRAME_CLASS}
								sandbox="allow-scripts"
							/>
						</PreviewViewport>
					) : (
						<div className="openpdv:text-gray-500 openpdv:text-center openpdv:py-8">
							{t('modal.no_preview')}
						</div>
					)}
				</div>

				{/* Footer actions */}
				<div className="openpdv:flex openpdv:items-center openpdv:justify-between openpdv:p-4 openpdv:border-t openpdv:border-gray-200">
					<div className="openpdv:text-xs openpdv:text-gray-500">
						{preview?.order_id ? (
							<>{t('modal.preview_order', { orderId: preview.order_id })}</>
						) : null}
					</div>
					<div className="openpdv:flex openpdv:gap-2">
						{isGallery ? (
							<Button
								variant="primary"
								onClick={() => {
									onCustomize?.();
									onClose();
								}}
							>
								{t('common.use_template')}
							</Button>
						) : canActivate ? (
							<Button
								variant="primary"
								onClick={() => {
									onActivate?.();
									onClose();
								}}
							>
								{activateLabel ?? t('common.activate')}
							</Button>
						) : null}
						{preview?.preview_url && (
							<a
								href={preview.preview_url}
								target="_blank"
								rel="noopener noreferrer"
								className="openpdv:px-4 openpdv:py-2 openpdv:text-sm openpdv:font-medium openpdv:text-gray-700 openpdv:bg-white openpdv:border openpdv:border-gray-300 openpdv:rounded openpdv:no-underline openpdv:hover:bg-gray-50"
							>
								{t('modal.open_new_tab')}
							</a>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
