import type { CSSProperties } from 'react';

import { t } from '../translations';

interface PreviewToggleProps {
	source: 'sample' | 'order';
	disabled: boolean;
	onToggle: (source: 'sample' | 'order') => void;
}

const base = 'openpdv:px-2.5 openpdv:py-1 openpdv:text-xs openpdv:font-medium openpdv:transition-colors';

function pillProps(
	isActive: boolean,
	isDisabled: boolean
): { className: string; style?: CSSProperties } {
	if (isActive) {
		return {
			className: `${base} openpdv:text-white`,
			style: { backgroundColor: 'var(--wp-admin-theme-color, #007cba)' },
		};
	}
	if (isDisabled) {
		return { className: `${base} openpdv:text-slate-300 openpdv:cursor-not-allowed` };
	}
	return { className: `${base} openpdv:text-slate-500 openpdv:cursor-pointer` };
}

export function PreviewToggle({ source, disabled, onToggle }: PreviewToggleProps) {
	const sampleProps = pillProps(source === 'sample', false);
	const orderProps = pillProps(source === 'order', disabled);

	return (
		<div
			className="openpdv:flex openpdv:bg-slate-100 openpdv:rounded openpdv:border openpdv:border-slate-200 openpdv:overflow-hidden"
			role="radiogroup"
			aria-label={t('modal.preview_source')}
		>
			<button
				type="button"
				role="radio"
				aria-checked={source === 'sample'}
				className={sampleProps.className}
				style={sampleProps.style}
				onClick={() => onToggle('sample')}
			>
				{t('modal.sample_data')}
			</button>
			<button
				type="button"
				role="radio"
				aria-checked={source === 'order'}
				aria-disabled={disabled || undefined}
				aria-label={disabled ? `${t('modal.order')} — ${t('modal.no_pos_orders')}` : undefined}
				className={orderProps.className}
				style={orderProps.style}
				onClick={() => !disabled && onToggle('order')}
				disabled={disabled}
				title={disabled ? t('modal.no_pos_orders') : undefined}
			>
				{t('modal.order')}
			</button>
		</div>
	);
}
