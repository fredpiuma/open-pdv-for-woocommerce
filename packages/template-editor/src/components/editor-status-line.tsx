import { t } from '../translations';

import type { EditorConfig } from '../types';

interface EditorStatusLineProps {
	engine: EditorConfig['engine'];
	line: number;
	col: number;
	lineCount: number;
}

function getEngineLabel(engine: EditorConfig['engine']): string {
	if (engine === 'thermal') return t('editor.status.engine_thermal');
	if (engine === 'legacy-php') return t('editor.status.engine_php');
	return t('editor.status.engine_html');
}

export function EditorStatusLine({ engine, line, col, lineCount }: EditorStatusLineProps) {
	return (
		<div className="openpdv:flex openpdv:items-center openpdv:gap-3 openpdv:px-3 openpdv:py-1.5 openpdv:border-t openpdv:border-gray-200 openpdv:bg-gray-50 openpdv:text-xs openpdv:text-gray-600 openpdv:font-mono openpdv:tabular-nums">
			<span>{getEngineLabel(engine)}</span>
			<span className="openpdv:text-gray-300" aria-hidden="true">
				·
			</span>
			<span>{t('editor.status.line_col', { line, col })}</span>
			<span className="openpdv:text-gray-300" aria-hidden="true">
				·
			</span>
			<span>{t('editor.status.lines', { count: lineCount })}</span>
		</div>
	);
}
