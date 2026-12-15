import { useState } from 'react';

import { FieldTreeNode } from './field-tree-node';
import { SearchField } from './search-field';
import { ThermalElements, thermalMatchesSearch } from './thermal-elements';
import { useResizableWidth } from '../hooks/use-resizable-width';
import { t } from '../translations';

import type { FieldSchema } from '../types';

interface FieldPickerProps {
	schema: FieldSchema;
	engine: string;
	onInsertField: (text: string) => void;
}

const PANEL_ID = 'open-pdv-template-editor-fields-panel';

export interface FieldTreeEntry {
	sectionKey: string;
	section: FieldSchema[string];
	children: FieldTreeEntry[];
}

function expandNestedFields(entry: FieldTreeEntry): FieldTreeEntry {
	const fields = { ...entry.section.fields };
	const children = entry.children.map(expandNestedFields);
	for (const [key, field] of Object.entries(fields)) {
		if (!field.fields) continue;
		children.push(
			expandNestedFields({
				sectionKey: entry.section.is_array ? key : `${entry.sectionKey}.${key}`,
				section: { ...field, fields: field.fields },
				children: [],
			})
		);
		delete fields[key];
	}
	return { ...entry, section: { ...entry.section, fields }, children };
}

export function getFieldTreeEntries(schema: FieldSchema): FieldTreeEntry[] {
	const entries = new Map<string, FieldTreeEntry>();
	const childEntries: FieldTreeEntry[] = [];

	for (const [key, section] of Object.entries(schema)) {
		entries.set(key, {
			sectionKey: key,
			section,
			children: [],
		});
	}

	for (const entry of entries.values()) {
		if (!entry.sectionKey.includes('.')) continue;

		const parentKey = entry.sectionKey.split('.')[0];
		const parent = entries.get(parentKey);

		if (parent) {
			parent.children.push(entry);
			childEntries.push(entry);
		}
	}

	const childKeys = new Set(childEntries.map((entry) => entry.sectionKey));

	return Array.from(entries.values())
		.filter((entry) => !childKeys.has(entry.sectionKey))
		.map(expandNestedFields);
}

function entryMatchesSearch(entry: FieldTreeEntry, search: string): boolean {
	if (!search) return true;
	const lower = search.toLowerCase();

	if (entry.sectionKey.toLowerCase().includes(lower)) return true;
	if (entry.section.label.toLowerCase().includes(lower)) return true;

	const fieldMatches = Object.entries(entry.section.fields).some(
		([key, field]) => key.toLowerCase().includes(lower) || field.label.toLowerCase().includes(lower)
	);
	if (fieldMatches) return true;

	return entry.children.some((child) => entryMatchesSearch(child, search));
}

export function FieldPicker({ schema, engine, onInsertField }: FieldPickerProps) {
	const [search, setSearch] = useState('');
	const { width, isResizing, panelRef, separatorProps } = useResizableWidth({
		storageKey: 'open-pdv-template-editor-fields-width',
		defaultWidth: 280,
		minWidth: 200,
		maxWidth: 520,
	});
	const entries = getFieldTreeEntries(schema);

	const hasFieldMatches = entries.some((entry) => entryMatchesSearch(entry, search));
	const hasThermalMatches = engine === 'thermal' && thermalMatchesSearch(search);
	const showEmptyState = Boolean(search) && !hasFieldMatches && !hasThermalMatches;

	return (
		<div
			ref={panelRef}
			style={{ width: `${width}px` }}
			className="openpdv:relative openpdv:shrink-0 openpdv:self-stretch"
		>
			<div
				id={PANEL_ID}
				className="openpdv:h-full openpdv:flex openpdv:flex-col openpdv:border openpdv:border-gray-200 openpdv:bg-white openpdv:rounded-lg openpdv:overflow-hidden"
			>
				<div className="openpdv:p-2 openpdv:border-b openpdv:border-gray-200 openpdv:bg-gray-50 openpdv:shrink-0">
					<div className="openpdv:text-xs openpdv:font-semibold openpdv:text-gray-500 openpdv:uppercase openpdv:tracking-wider openpdv:mb-2 openpdv:px-1">
						{t('editor.fields')}
					</div>
					<SearchField value={search} onChange={setSearch} />
				</div>
				<div className="openpdv:flex-1 openpdv:overflow-y-auto openpdv:p-2">
					{showEmptyState ? (
						<div className="openpdv:flex openpdv:flex-col openpdv:items-start openpdv:gap-2 openpdv:px-2 openpdv:py-6 openpdv:text-sm openpdv:text-gray-500">
							<span>{t('editor.no_field_matches', { query: search })}</span>
							<button
								type="button"
								onClick={() => setSearch('')}
								className="openpdv:text-wp-admin-theme-color openpdv:hover:underline openpdv:text-sm openpdv:bg-transparent openpdv:border-0 openpdv:p-0 openpdv:cursor-pointer"
							>
								{t('editor.clear_search')}
							</button>
						</div>
					) : (
						<>
							{entries.map(({ sectionKey, section, children }) => (
								<FieldTreeNode
									key={sectionKey}
									sectionKey={sectionKey}
									section={section}
									children={children}
									searchFilter={search}
									onInsertField={onInsertField}
								/>
							))}
							{engine === 'thermal' && (
								<ThermalElements searchFilter={search} onInsertField={onInsertField} />
							)}
						</>
					)}
				</div>
			</div>
			{/*
			 * The hit zone straddles the panel border into the column gap
			 * (4px inside, 8px outside) so it stays clear of the field
			 * list's scrollbar while offering a 12px-wide drag target.
			 */}
			<div
				{...separatorProps}
				aria-label={t('editor.resize_fields')}
				aria-controls={PANEL_ID}
				className="openpdv:group openpdv:absolute openpdv:inset-y-0 openpdv:-end-2 openpdv:w-3 openpdv:cursor-col-resize openpdv:touch-none openpdv:focus-visible:outline-none"
			>
				<div
					className={`openpdv:absolute openpdv:inset-y-0 openpdv:start-1 openpdv:w-[3px] openpdv:rounded-full ${
						isResizing
							? 'openpdv:bg-wp-admin-theme-color'
							: 'openpdv:bg-transparent openpdv:group-hover:bg-gray-300 openpdv:group-focus-visible:bg-wp-admin-theme-color'
					}`}
				/>
			</div>
		</div>
	);
}
