import type { CSSProperties, ReactNode } from 'react';

import { buildPreviewFrameHtml } from '@open-pdv/thermal-utils';
import { PreviewViewport } from '@open-pdv/ui';

import { useMustachePreview } from '../hooks/use-mustache-preview';
import { t } from '../translations';
import { PreviewSkeleton } from './preview-skeleton';

interface LivePreviewProps {
	content: string;
	sampleData: Record<string, unknown>;
	loading?: boolean;
	sourcePicker?: ReactNode;
}

export function buildLivePreviewSrcDoc(renderedHtml: string): string {
	return buildPreviewFrameHtml({ bodyHtml: renderedHtml, paperWidth: 'a4' });
}

export function getPreviewIframeStyle(): CSSProperties {
	return {
		display: 'block',
		width: '100%',
		height: '100%',
		border: 0,
		background: '#fff',
	};
}

export function getPreviewBodyClassName(): string {
	return 'openpdv:flex openpdv:flex-1 openpdv:min-h-0 openpdv:flex-col openpdv:p-0 openpdv:bg-gray-50';
}

export function LivePreview({ content, sampleData, loading, sourcePicker }: LivePreviewProps) {
	const renderedHtml = useMustachePreview(content, sampleData);
	const srcdoc = buildLivePreviewSrcDoc(renderedHtml);

	return (
		<div className="openpdv:border openpdv:border-gray-200 openpdv:bg-white openpdv:flex openpdv:flex-col openpdv:rounded-lg openpdv:overflow-hidden">
			<div className="openpdv:flex openpdv:items-center openpdv:justify-between openpdv:px-3 openpdv:py-2 openpdv:border-b openpdv:border-gray-200 openpdv:bg-gray-50">
				<span className="openpdv:text-xs openpdv:font-semibold openpdv:text-gray-500 openpdv:uppercase">
					{t('editor.preview')}
				</span>
				<div className="openpdv:flex openpdv:items-center openpdv:gap-3">{sourcePicker}</div>
			</div>
			<div className={getPreviewBodyClassName()}>
				{loading ? (
					<PreviewSkeleton style={{ width: '100%', minHeight: 560 }} />
				) : (
					<PreviewViewport
						paperWidth="a4"
						zoomInLabel={t('editor.zoom_in')}
						zoomOutLabel={t('editor.zoom_out')}
					>
						<iframe
							srcDoc={srcdoc}
							sandbox="allow-same-origin"
							style={getPreviewIframeStyle()}
							title={t('editor.template_preview')}
						/>
					</PreviewViewport>
				)}
			</div>
		</div>
	);
}
