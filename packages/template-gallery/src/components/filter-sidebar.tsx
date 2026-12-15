import { t } from '../translations';

export interface FilterState {
	search: string;
	categories: string[];
	output: 'all' | 'html' | 'escpos';
	direction: 'all' | 'ltr' | 'rtl';
	screen: 'all' | 'responsive' | 'small-screen' | 'large-screen';
}

export const DEFAULT_FILTERS: FilterState = {
	search: '',
	categories: [],
	output: 'all',
	direction: 'all',
	screen: 'all',
};

interface FilterSidebarProps {
	showOutputFilters?: boolean;
	showScreenFilter?: boolean;
	filters: FilterState;
	onChange: (filters: FilterState) => void;
	availableCategories: string[];
	collapsed: boolean;
	onToggleCollapse: () => void;
}

interface RadioGroupProps {
	hidden?: boolean;
	label: string;
	name: string;
	value: string;
	options: { value: string; label: string }[];
	onChange: (value: string) => void;
}

function formatLabel(slug: string): string {
	if (slug === 'all') return t('filter.all');
	const fallback = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
	return t(`category.${slug}`, { defaultValue: fallback });
}

function RadioGroup({ hidden, label, name, value, options, onChange }: RadioGroupProps) {
	if (hidden) return null;

	return (
		<fieldset className="openpdv:flex openpdv:flex-col openpdv:gap-2 openpdv:border-0 openpdv:p-0 openpdv:m-0">
			<legend className="openpdv:text-xs openpdv:font-semibold openpdv:text-gray-500 openpdv:uppercase openpdv:tracking-wide openpdv:p-0 openpdv:pb-2">
				{label}
			</legend>
			{options.map((option) => (
				<label
					key={option.value}
					className="openpdv:flex openpdv:items-center openpdv:gap-2 openpdv:text-sm openpdv:text-gray-700 openpdv:cursor-pointer"
				>
					<input
						type="radio"
						name={name}
						value={option.value}
						checked={value === option.value}
						onChange={() => onChange(option.value)}
						className="openpdv:accent-wp-admin-theme-color"
					/>
					{option.label}
				</label>
			))}
		</fieldset>
	);
}

function isFiltered(filters: FilterState): boolean {
	return (
		filters.search !== '' ||
		filters.categories.length > 0 ||
		filters.output !== 'all' ||
		filters.direction !== 'all' ||
		filters.screen !== 'all'
	);
}

export function FilterSidebar({
	showOutputFilters = true,
	showScreenFilter = false,
	filters,
	onChange,
	availableCategories,
	collapsed,
	onToggleCollapse,
}: FilterSidebarProps) {
	if (collapsed) {
		return (
			<div className="openpdv:shrink-0">
				<button
					type="button"
					onClick={onToggleCollapse}
					aria-label={t('filter.expand')}
					aria-expanded={false}
					aria-controls="template-filters-sidebar"
					className="openpdv:p-2 openpdv:border openpdv:border-gray-300 openpdv:rounded-md openpdv:bg-white openpdv:cursor-pointer openpdv:text-gray-600 openpdv:hover:border-gray-400"
				>
					&#9776;
				</button>
			</div>
		);
	}

	const handleSearchChange = (value: string) => {
		onChange({ ...filters, search: value });
	};

	const handleCategoryToggle = (category: string) => {
		const next = filters.categories.includes(category)
			? filters.categories.filter((c) => c !== category)
			: [...filters.categories, category];
		onChange({ ...filters, categories: next });
	};

	const handleClear = () => {
		onChange({ ...DEFAULT_FILTERS });
	};

	return (
		<div
			id="template-filters-sidebar"
			className="openpdv:shrink-0 openpdv:w-56 openpdv:flex openpdv:flex-col openpdv:gap-6"
		>
			{/* Header */}
			<div className="openpdv:flex openpdv:items-center openpdv:justify-between">
				<span className="openpdv:text-sm openpdv:font-semibold openpdv:text-gray-900">
					{t('filter.filters')}
				</span>
				<button
					type="button"
					onClick={onToggleCollapse}
					aria-label={t('filter.collapse')}
					aria-expanded
					aria-controls="template-filters-sidebar"
					className="openpdv:bg-transparent openpdv:border-0 openpdv:p-0 openpdv:cursor-pointer openpdv:text-gray-400 openpdv:hover:text-gray-600 openpdv:text-lg openpdv:leading-none"
				>
					&#10005;
				</button>
			</div>

			{/* Search */}
			<input
				type="search"
				aria-label={t('filter.search_label')}
				placeholder={t('filter.search_placeholder')}
				value={filters.search}
				onChange={(e) => handleSearchChange(e.target.value)}
				className="openpdv:w-full openpdv:px-3 openpdv:py-1.5 openpdv:border openpdv:border-gray-300 openpdv:rounded-md openpdv:text-sm openpdv:focus:outline-hidden openpdv:focus:ring-1 openpdv:focus:ring-wp-admin-theme-color openpdv:focus:border-wp-admin-theme-color"
			/>

			<hr className="openpdv:border-0 openpdv:border-t openpdv:border-gray-200 openpdv:m-0" />

			{/* Screen */}
			<RadioGroup
				hidden={!showScreenFilter}
				label={t('filter.screen')}
				name="filter-screen"
				value={filters.screen}
				options={[
					{ value: 'all', label: t('filter.all') },
					{ value: 'responsive', label: t('filter.screen_responsive') },
					{ value: 'small-screen', label: t('filter.screen_small') },
					{ value: 'large-screen', label: t('filter.screen_large') },
				]}
				onChange={(v) => onChange({ ...filters, screen: v as FilterState['screen'] })}
			/>

			{/* Categories */}
			<fieldset className="openpdv:flex openpdv:flex-col openpdv:gap-2 openpdv:border-0 openpdv:p-0 openpdv:m-0">
				<legend className="openpdv:text-xs openpdv:font-semibold openpdv:text-gray-500 openpdv:uppercase openpdv:tracking-wide openpdv:p-0 openpdv:pb-2">
					{t('filter.category')}
				</legend>
				{availableCategories.map((cat) => (
					<label
						key={cat}
						className="openpdv:flex openpdv:items-center openpdv:gap-2 openpdv:text-sm openpdv:text-gray-700 openpdv:cursor-pointer"
					>
						<input
							type="checkbox"
							checked={filters.categories.includes(cat)}
							onChange={() => handleCategoryToggle(cat)}
							className="openpdv:accent-wp-admin-theme-color"
						/>
						{formatLabel(cat)}
					</label>
				))}
			</fieldset>

			<hr className="openpdv:border-0 openpdv:border-t openpdv:border-gray-200 openpdv:m-0" />

			{/* Format */}
			<RadioGroup
				hidden={!showOutputFilters}
				label={t('filter.format')}
				name="filter-format"
				value={filters.output}
				options={[
					{ value: 'all', label: t('filter.all') },
					{ value: 'html', label: t('filter.html') },
					{ value: 'escpos', label: t('filter.escpos') },
				]}
				onChange={(v) =>
					onChange({
						...filters,
						output: v as FilterState['output'],
					})
				}
			/>

			{showOutputFilters && (
				<hr className="openpdv:border-0 openpdv:border-t openpdv:border-gray-200 openpdv:m-0" />
			)}

			{/* Direction */}
			<RadioGroup
				hidden={!showOutputFilters}
				label={t('filter.direction')}
				name="filter-direction"
				value={filters.direction}
				options={[
					{ value: 'all', label: t('filter.all') },
					{ value: 'ltr', label: t('filter.ltr') },
					{ value: 'rtl', label: t('filter.rtl') },
				]}
				onChange={(v) =>
					onChange({
						...filters,
						direction: v as FilterState['direction'],
					})
				}
			/>

			{/* Clear all */}
			{isFiltered(filters) && (
				<button
					type="button"
					onClick={handleClear}
					className="openpdv:text-sm openpdv:text-wp-admin-theme-color openpdv:bg-transparent openpdv:border-0 openpdv:p-0 openpdv:cursor-pointer openpdv:hover:underline"
				>
					{t('filter.clear_all')}
				</button>
			)}
		</div>
	);
}
