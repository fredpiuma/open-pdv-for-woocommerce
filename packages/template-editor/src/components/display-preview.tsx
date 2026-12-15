import { useState, useRef, useCallback, useEffect } from 'react';

import { t } from '../translations';
import { getPreviewBodyClassName } from './live-preview';

export const DISPLAY_PREVIEW_MESSAGE_TYPE = 'display.preview.template';

const DISPLAY_STATES = [
	'idle',
	'cart.empty',
	'cart',
	'payment.started',
	'payment.approved',
	'payment.declined',
	'payment.complete',
];

interface DisplayPreviewProps {
	content: string;
	templateId: number;
	previewUrl: string;
	isProActive: boolean;
}

export function buildDisplayPreviewUrl(
	previewUrl: string,
	templateId: number,
	state: string
): string {
	const url = new URL(previewUrl);
	url.searchParams.set('preview', state);
	url.searchParams.set('template', String(templateId));
	return url.toString();
}

export function DisplayPreview({
	content,
	templateId,
	previewUrl,
	isProActive,
}: DisplayPreviewProps) {
	const [state, setState] = useState('cart');
	const [viewport, setViewport] = useState('screen');
	const iframeRef = useRef<HTMLIFrameElement>(null);
	const postContent = useCallback(() => {
		iframeRef.current?.contentWindow?.postMessage(
			{ wcpos: 1, type: DISPLAY_PREVIEW_MESSAGE_TYPE, content },
			new URL(previewUrl).origin
		);
	}, [content, previewUrl]);

	useEffect(() => {
		if (!isProActive) return;
		const timeout = setTimeout(postContent, 300);
		return () => clearTimeout(timeout);
	}, [postContent, isProActive]);

	return (
		<div className="openpdv:border openpdv:border-gray-200 openpdv:bg-white openpdv:flex openpdv:flex-col openpdv:rounded-lg openpdv:overflow-hidden">
			<div className="openpdv:flex openpdv:items-center openpdv:justify-between openpdv:px-3 openpdv:py-2 openpdv:border-b openpdv:border-gray-200 openpdv:bg-gray-50">
				<span className="openpdv:text-xs openpdv:font-semibold openpdv:text-gray-500 openpdv:uppercase">
					{t('editor.preview')}
				</span>
				{isProActive && (
					<div className="openpdv:flex openpdv:items-center openpdv:gap-3">
						<select
							value={state}
							onChange={(event) => setState(event.target.value)}
							aria-label={t('editor.preview')}
						>
							{DISPLAY_STATES.map((value) => (
								<option key={value} value={value}>
									{t(`editor.state_${value.replace('.', '_')}`)}
								</option>
							))}
						</select>
						<div
							className="openpdv:flex openpdv:bg-slate-100 openpdv:rounded openpdv:border openpdv:border-slate-200 openpdv:overflow-hidden"
							role="radiogroup"
							aria-label={t('editor.template_preview')}
						>
							{['phone', 'screen'].map((value) => (
								<button
									key={value}
									type="button"
									role="radio"
									aria-checked={viewport === value}
									className={`openpdv:px-2.5 openpdv:py-1 openpdv:text-xs openpdv:font-medium openpdv:transition-colors ${viewport === value ? 'openpdv:text-white' : 'openpdv:text-slate-500 openpdv:cursor-pointer'}`}
									style={
										viewport === value
											? { backgroundColor: 'var(--wp-admin-theme-color, #007cba)' }
											: undefined
									}
									onClick={() => setViewport(value)}
								>
									{t(`editor.viewport_${value}`)}
								</button>
							))}
						</div>
					</div>
				)}
			</div>
			<div className={getPreviewBodyClassName()}>
				{isProActive ? (
					<iframe
						ref={iframeRef}
						src={buildDisplayPreviewUrl(previewUrl, templateId, state)}
						title={t('editor.template_preview')}
						onLoad={postContent}
						style={{
							display: 'block',
							border: 0,
							background: '#fff',
							alignSelf: 'center',
							width: viewport === 'phone' ? 390 : '100%',
							height: viewport === 'phone' ? 844 : undefined,
							aspectRatio: viewport === 'screen' ? '16 / 9' : undefined,
						}}
					/>
				) : (
					<p className="openpdv:p-3 openpdv:text-sm openpdv:text-gray-700">
						{t('editor.display_needs_pro')}
					</p>
				)}
			</div>
		</div>
	);
}
