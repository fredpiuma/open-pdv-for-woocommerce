import { useCallback } from 'react';

import { undo, redo } from '@codemirror/commands';
import {
	foldAll,
	unfoldAll,
	foldable,
	foldEffect,
	foldedRanges,
	forceParsing,
} from '@codemirror/language';
import { openSearchPanel } from '@codemirror/search';

import { Tooltip } from '@open-pdv/ui';

import { t } from '../translations';

import type { EditorView } from '@codemirror/view';

interface EditorToolbarProps {
	viewRef: React.RefObject<EditorView | null>;
	wrap: boolean;
	onToggleWrap: () => void;
}

interface ToolButtonProps {
	label: string;
	onClick: () => void;
	pressed?: boolean;
	children: React.ReactNode;
}

function ToolButton({ label, onClick, pressed, children }: ToolButtonProps) {
	return (
		<Tooltip text={label}>
			<button
				type="button"
				onClick={onClick}
				aria-label={label}
				aria-pressed={typeof pressed === 'boolean' ? pressed : undefined}
				className={[
					'openpdv:inline-flex openpdv:items-center openpdv:justify-center',
					'openpdv:w-7 openpdv:h-7 openpdv:rounded openpdv:border-0 openpdv:cursor-pointer',
					'openpdv:transition-colors openpdv:duration-150',
					pressed
						? 'openpdv:bg-blue-100 openpdv:text-wp-admin-theme-color'
						: 'openpdv:bg-transparent openpdv:text-gray-600 openpdv:hover:bg-gray-200 openpdv:hover:text-gray-900',
				].join(' ')}
			>
				{children}
			</button>
		</Tooltip>
	);
}

// Lightweight 14px icons — currentColor.

function getFoldedRangeKeys(view: EditorView): Set<string> {
	const keys = new Set<string>();
	foldedRanges(view.state).between(0, view.state.doc.length, (from, to) => {
		keys.add(`${from}:${to}`);
	});
	return keys;
}

export function runFoldAllRecursively(view: EditorView): boolean {
	forceParsing(view, view.state.doc.length);
	const existingRanges = getFoldedRangeKeys(view);
	const effects = [];
	const seenRanges = new Set(existingRanges);

	for (let pos = 0; pos < view.state.doc.length;) {
		const line = view.lineBlockAt(pos);
		const range = foldable(view.state, line.from, line.to);

		if (range) {
			const key = `${range.from}:${range.to}`;
			if (!seenRanges.has(key)) {
				seenRanges.add(key);
				effects.push(foldEffect.of(range));
			}
		}

		pos = line.to + 1;
	}

	if (effects.length) {
		view.dispatch({ effects });
		return true;
	}

	return foldAll(view);
}

const Icons = {
	undo: (
		<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
			<path
				d="M5 4 L2 7 L5 10 M2 7 H9 a3 3 0 0 1 0 6 H6"
				stroke="currentColor"
				strokeWidth="1.4"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	),
	redo: (
		<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
			<path
				d="M9 4 L12 7 L9 10 M12 7 H5 a3 3 0 0 0 0 6 H8"
				stroke="currentColor"
				strokeWidth="1.4"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	),
	find: (
		<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
			<circle cx="6" cy="6" r="3.8" stroke="currentColor" strokeWidth="1.4" />
			<path d="M9 9 L12.5 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
		</svg>
	),
	wrap: (
		<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
			<path
				d="M1.5 3 H12.5 M1.5 7 H10.5 a2 2 0 1 1 0 4 H7 L8.5 9.5 M8.5 12.5 L7 11 M1.5 11 H4"
				stroke="currentColor"
				strokeWidth="1.4"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	),
	fold: (
		<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
			<path
				d="M3 3.5 H11 M3 7 H11 M3 10.5 H11"
				stroke="currentColor"
				strokeWidth="1.2"
				strokeLinecap="round"
			/>
			<path
				d="M5 5 L7 7 L9 5 M5 8.5 L7 10.5 L9 8.5"
				stroke="currentColor"
				strokeWidth="1.3"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	),
	unfold: (
		<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
			<path
				d="M3 3.5 H11 M3 7 H11 M3 10.5 H11"
				stroke="currentColor"
				strokeWidth="1.2"
				strokeLinecap="round"
			/>
			<path
				d="M5 9 L7 7 L9 9 M5 5 L7 3 L9 5"
				stroke="currentColor"
				strokeWidth="1.3"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	),
};

export function EditorToolbar({ viewRef, wrap, onToggleWrap }: EditorToolbarProps) {
	const withView = useCallback(
		(fn: (view: EditorView) => void) => () => {
			const view = viewRef.current;
			if (!view) return;
			fn(view);
			view.focus();
		},
		[viewRef]
	);

	return (
		<div className="openpdv:flex openpdv:items-center openpdv:gap-1 openpdv:px-2 openpdv:py-1.5 openpdv:border-b openpdv:border-gray-200 openpdv:bg-gray-50">
			<ToolButton label={t('editor.toolbar.undo')} onClick={withView(undo)}>
				{Icons.undo}
			</ToolButton>
			<ToolButton label={t('editor.toolbar.redo')} onClick={withView(redo)}>
				{Icons.redo}
			</ToolButton>

			<span className="openpdv:w-px openpdv:h-5 openpdv:bg-gray-200 openpdv:mx-1" aria-hidden="true" />

			<ToolButton label={t('editor.toolbar.find')} onClick={withView(openSearchPanel)}>
				{Icons.find}
			</ToolButton>
			<ToolButton label={t('editor.toolbar.wrap')} onClick={onToggleWrap} pressed={wrap}>
				{Icons.wrap}
			</ToolButton>

			<span className="openpdv:w-px openpdv:h-5 openpdv:bg-gray-200 openpdv:mx-1" aria-hidden="true" />

			<ToolButton label={t('editor.toolbar.fold_all')} onClick={withView(runFoldAllRecursively)}>
				{Icons.fold}
			</ToolButton>
			<ToolButton label={t('editor.toolbar.unfold_all')} onClick={withView(unfoldAll)}>
				{Icons.unfold}
			</ToolButton>
		</div>
	);
}
