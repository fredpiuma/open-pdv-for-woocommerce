import { TextInput } from '@open-pdv/ui';

import { t } from '../translations';

interface SearchFieldProps {
	value: string;
	onChange: (value: string) => void;
}

function SearchIcon() {
	return (
		<svg
			width="14"
			height="14"
			viewBox="0 0 14 14"
			fill="none"
			aria-hidden="true"
			className="openpdv:text-gray-400"
		>
			<circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.4" />
			<path d="M9 9 L12.5 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
		</svg>
	);
}

function ClearIcon() {
	return (
		<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
			<path d="M3 3 L9 9 M9 3 L3 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
		</svg>
	);
}

export function SearchField({ value, onChange }: SearchFieldProps) {
	return (
		<div className="openpdv:relative">
			<span className="openpdv:absolute openpdv:left-2.5 openpdv:top-1/2 openpdv:-translate-y-1/2 openpdv:pointer-events-none">
				<SearchIcon />
			</span>
			<TextInput
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={t('editor.search_fields_placeholder')}
				aria-label={t('editor.search_fields_label')}
				className="openpdv:pl-8! openpdv:pr-8!"
			/>
			{value && (
				<button
					type="button"
					onClick={() => onChange('')}
					aria-label={t('editor.clear_search')}
					className="openpdv:absolute openpdv:right-2 openpdv:top-1/2 openpdv:-translate-y-1/2 openpdv:p-0.5 openpdv:rounded openpdv:bg-transparent openpdv:border-0 openpdv:text-gray-400 openpdv:hover:text-gray-700 openpdv:hover:bg-gray-100 openpdv:cursor-pointer openpdv:inline-flex"
				>
					<ClearIcon />
				</button>
			)}
		</div>
	);
}
