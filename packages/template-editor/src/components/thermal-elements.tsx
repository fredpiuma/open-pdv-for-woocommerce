import { useState } from 'react';

import { Chip } from '@open-pdv/ui';

import { t } from '../translations';

interface ThermalElementsProps {
	searchFilter: string;
	onInsertField: (text: string) => void;
}

interface ThermalElement {
	key: string;
	label: string;
	snippet: string;
}

function getElements(): ThermalElement[] {
	return [
		{
			key: 'barcode',
			label: t('element.barcode'),
			snippet: '<barcode type="code128" height="60">{{order.number}}</barcode>',
		},
		{
			key: 'qrcode',
			label: t('element.qr_code'),
			snippet: '<qrcode size="4">{{order.number}}</qrcode>',
		},
		{
			key: 'line-single',
			label: t('element.line_single'),
			snippet: '<line />',
		},
		{
			key: 'line-double',
			label: t('element.line_double'),
			snippet: '<line style="double" />',
		},
		{
			key: 'row',
			label: t('element.row_columns'),
			snippet: '<row>\n  <col width="24"></col>\n  <col width="24" align="right"></col>\n</row>',
		},
		{
			key: 'feed',
			label: t('element.feed'),
			snippet: '<feed lines="1" />',
		},
		{
			key: 'cut',
			label: t('element.cut'),
			snippet: '<cut />',
		},
		{
			key: 'image',
			label: t('element.image'),
			snippet: '<image src="" width="200" />',
		},
	];
}

function filterElements(elements: ThermalElement[], searchFilter: string): ThermalElement[] {
	if (!searchFilter) return elements;
	const lower = searchFilter.toLowerCase();
	return elements.filter(
		({ key, label }) => key.toLowerCase().includes(lower) || label.toLowerCase().includes(lower)
	);
}

export function thermalMatchesSearch(searchFilter: string): boolean {
	if (!searchFilter) return true;
	return filterElements(getElements(), searchFilter).length > 0;
}

function Chevron({ open }: { open: boolean }) {
	return (
		<svg
			width="10"
			height="10"
			viewBox="0 0 10 10"
			aria-hidden="true"
			className="openpdv:text-gray-400 openpdv:shrink-0"
			style={{ transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 120ms' }}
		>
			<path d="M3 2 L7 5 L3 8 Z" fill="currentColor" />
		</svg>
	);
}

export function ThermalElements({ searchFilter, onInsertField }: ThermalElementsProps) {
	const [expanded, setExpanded] = useState(false);

	const elements = getElements();
	const filtered = filterElements(elements, searchFilter);

	if (searchFilter && filtered.length === 0) return null;

	const isExpanded = searchFilter ? true : expanded;

	return (
		<div className="openpdv:mb-0.5 openpdv:mt-3 openpdv:pt-3 openpdv:border-t openpdv:border-gray-200">
			<button
				type="button"
				onClick={() => setExpanded(!expanded)}
				aria-expanded={isExpanded}
				className="openpdv:flex openpdv:items-center openpdv:gap-1.5 openpdv:w-full openpdv:px-1.5 openpdv:py-1 openpdv:text-left openpdv:text-sm openpdv:font-semibold openpdv:text-gray-700 openpdv:hover:bg-gray-100 openpdv:rounded openpdv:border-0 openpdv:bg-transparent openpdv:cursor-pointer"
			>
				<Chevron open={isExpanded} />
				<span className="openpdv:truncate">{t('editor.elements')}</span>
				<span className="openpdv:ml-auto openpdv:text-xs openpdv:font-normal openpdv:text-gray-400 openpdv:tabular-nums">
					{elements.length}
				</span>
			</button>

			{isExpanded && (
				<div className="openpdv:ml-4 openpdv:mt-0.5">
					{filtered.map(({ key, label, snippet }) => (
						<button
							key={key}
							type="button"
							onClick={() => onInsertField(snippet)}
							title={snippet}
							className="openpdv:flex openpdv:items-center openpdv:gap-2 openpdv:w-full openpdv:min-w-0 openpdv:px-1.5 openpdv:py-1 openpdv:text-left openpdv:text-sm openpdv:text-gray-600 openpdv:hover:bg-blue-50 openpdv:hover:text-blue-700 openpdv:rounded openpdv:border-0 openpdv:bg-transparent openpdv:cursor-pointer"
						>
							<span className="openpdv:truncate openpdv:flex-1">{label}</span>
							<Chip variant="info" size="xs" className="openpdv:shrink-0 openpdv:font-mono">
								&lt;/&gt;
							</Chip>
						</button>
					))}
				</div>
			)}
		</div>
	);
}
