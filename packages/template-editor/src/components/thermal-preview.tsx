import type { CSSProperties, ReactNode } from 'react';

import { buildPreviewFrameHtml, renderThermalPreview } from '@open-pdv/thermal-utils';
import { PreviewViewport, type PreviewPaperWidth } from '@open-pdv/ui';

import { useThermalPreview } from '../hooks/use-thermal-preview';
import { t } from '../translations';
import { PreviewSkeleton } from './preview-skeleton';

interface ThermalPreviewProps {
	content: string;
	sampleData: Record<string, unknown>;
	loading?: boolean;
	sourcePicker?: ReactNode;
	paperWidth?: string | null;
}

interface BuildThermalPreviewSrcDocOptions {
	content: string;
	sampleData: Record<string, unknown>;
	paperWidth?: string | null;
	bodyHtml?: string;
}

export function buildThermalPreviewSrcDoc({
	content,
	sampleData,
	paperWidth,
	bodyHtml,
}: BuildThermalPreviewSrcDocOptions): string {
	return buildPreviewFrameHtml({
		bodyHtml: bodyHtml ?? renderThermalPreview(content, sampleData),
		paperWidth: paperWidth ?? inferPaperWidthFromXml(content),
	});
}

export function getThermalPreviewBodyClassName(): string {
	return 'openpdv:flex openpdv:flex-1 openpdv:min-h-0 openpdv:flex-col openpdv:p-0 openpdv:bg-gray-50';
}

export function getThermalPreviewIframeStyle(): CSSProperties {
	return {
		display: 'block',
		width: '100%',
		height: '100%',
		border: 0,
		background: '#fff',
	};
}

function resolveThermalPaperWidth(content: string, paperWidth?: string | null): PreviewPaperWidth {
	const resolved = paperWidth ?? inferPaperWidthFromXml(content);
	if (resolved === '58mm') return '58mm';
	if (resolved === '80mm') return '80mm';
	return 'a4';
}

export function ThermalPreview({
	content,
	sampleData,
	loading,
	sourcePicker,
	paperWidth,
}: ThermalPreviewProps) {
	const renderedHtml = useThermalPreview(content, sampleData);
	const srcdoc = buildThermalPreviewSrcDoc({
		content,
		sampleData,
		paperWidth,
		bodyHtml: renderedHtml,
	});

	return (
		<div className="openpdv:border openpdv:border-gray-200 openpdv:bg-white openpdv:flex openpdv:flex-col openpdv:rounded-lg openpdv:overflow-hidden">
			<div className="openpdv:flex openpdv:items-center openpdv:justify-between openpdv:px-3 openpdv:py-2 openpdv:border-b openpdv:border-gray-200 openpdv:bg-gray-50">
				<span className="openpdv:text-xs openpdv:font-semibold openpdv:text-gray-500 openpdv:uppercase">
					{t('editor.thermal_preview')}
				</span>
				{sourcePicker}
			</div>
			<div className={getThermalPreviewBodyClassName()}>
				{loading ? (
					<PreviewSkeleton style={{ width: '100%', maxWidth: 520, minHeight: 560 }} />
				) : (
					<PreviewViewport
						paperWidth={resolveThermalPaperWidth(content, paperWidth)}
						zoomInLabel={t('editor.zoom_in')}
						zoomOutLabel={t('editor.zoom_out')}
					>
						<iframe
							srcDoc={srcdoc}
							sandbox="allow-same-origin"
							style={getThermalPreviewIframeStyle()}
							title={t('editor.thermal_template_preview')}
						/>
					</PreviewViewport>
				)}
			</div>
		</div>
	);
}

function inferPaperWidthFromXml(content: string): string | null {
	const match = content.match(
		/<receipt\b[^>]*\bpaper-width\s*=\s*(["'])(32|42|48|58|80)(?:mm)?\1/i
	);
	const value = match?.[2]?.toLowerCase();
	if (value === '32' || value === '58') return '58mm';
	if (value === '42' || value === '48' || value === '80') return '80mm';
	return null;
}
