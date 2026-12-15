import * as React from 'react';

import { useSuspenseQuery } from '@tanstack/react-query';
import apiFetch from '@wordpress/api-fetch';
import classNames from 'classnames';

import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableHeaderRow,
	TableRow,
} from '@open-pdv/ui';

import { Combobox, type ComboboxOption } from '../../components/ui';
import useSettingsApi from '../../hooks/use-settings-api';
import { t, Trans } from '../../translations';

/**
 * Friendly labels for tax-ID types. Matches Tax_Id_Types constants on the
 * server. Keep in sync with includes/Services/Tax_Id_Types.php.
 *
 * Business-register types (de_ust_id, nl_kvk, etc.) are intentionally omitted
 * — the server filters them out of the detection endpoint, so they will never
 * appear in this UI.
 */
const TAX_ID_TYPE_LABELS: Record<string, string> = {
	eu_vat: 'EU VAT',
	gb_vat: 'GB VAT',
	sa_vat: 'SA VAT',
	au_abn: 'AU ABN',
	br_cpf: 'BR CPF',
	br_cnpj: 'BR CNPJ',
	in_gst: 'IN GSTIN',
	it_cf: 'IT Codice Fiscale',
	it_piva: 'IT Partita IVA',
	es_nif: 'ES NIF',
	ar_cuit: 'AR CUIT',
	ca_gst_hst: 'CA GST/HST',
	us_ein: 'US EIN',
	other: 'Other',
};

const PLUGIN_LABELS: Record<string, string> = {
	wc_eu_vat_number: 'WooCommerce EU VAT Number',
	aelia_eu_vat: 'Aelia EU VAT Assistant',
	wpfactory_eu_vat: 'WPFactory EU/UK VAT Manager',
	germanized: 'WooCommerce Germanized',
	br_market: 'Brazilian Market on WooCommerce',
	es_nif: 'NIF/CIF Spain for WooCommerce',
};

interface TaxIdsSettings {
	write_map: Record<string, string>;
}

interface TaxIdsDetection {
	plugins: string[];
	default_write_map: Record<string, string>;
	composed_write_map: Record<string, string>;
	types: string[];
}

type Source = 'plugin' | 'default' | 'override';

/**
 * Resolve where the in-use field name for a tax-ID type came from.
 *
 * Priority: user override > detected plugin (composed) > built-in default.
 * "Plugin" is determined by composed differing from default — i.e. a detector
 * claimed the row.
 */
function resolveSource(
	type: string,
	override: string | undefined,
	composed: string,
	defaultKey: string
): Source {
	if (override && override !== '') return 'override';
	if (composed && composed !== defaultKey) return 'plugin';
	return 'default';
}

function effectiveKey(override: string | undefined, composed: string, defaultKey: string): string {
	if (override && override !== '') return override;
	return composed || defaultKey;
}

function SourceBadge({ source }: { source: Source }) {
	const styles: Record<Source, string> = {
		plugin: 'openpdv:bg-green-50 openpdv:text-green-800 openpdv:border-green-200',
		default: 'openpdv:bg-gray-100 openpdv:text-gray-700 openpdv:border-gray-200',
		override: 'openpdv:bg-amber-50 openpdv:text-amber-800 openpdv:border-amber-200',
	};
	const labels: Record<Source, string> = {
		plugin: t('tax_ids.source_plugin'),
		default: t('tax_ids.source_built_in'),
		override: t('tax_ids.source_custom'),
	};
	return (
		<span
			className={classNames(
				'openpdv:inline-flex openpdv:items-center openpdv:px-2 openpdv:py-0.5 openpdv:rounded openpdv:text-[11px] openpdv:font-medium openpdv:uppercase openpdv:tracking-wide openpdv:border',
				styles[source]
			)}
		>
			{labels[source]}
		</span>
	);
}

interface DetectionBannerProps {
	plugins: string[];
	overrideCount: number;
}

function DetectionBanner({ plugins, overrideCount }: DetectionBannerProps) {
	const detected = plugins.length > 0;
	const detectedNames = plugins.map((id) => PLUGIN_LABELS[id] ?? id);

	return (
		<div
			className={classNames(
				'openpdv:p-3 openpdv:rounded openpdv:mb-3 openpdv:border-l-[3px]',
				detected
					? 'openpdv:bg-blue-50 openpdv:border-l-wp-admin-theme-color'
					: 'openpdv:bg-gray-50 openpdv:border-l-gray-400'
			)}
		>
			<div className="openpdv:flex openpdv:items-start openpdv:gap-2">
				<span
					className={classNames(
						'openpdv:inline-flex openpdv:items-center openpdv:px-2 openpdv:py-0.5 openpdv:rounded openpdv:text-[11px] openpdv:font-medium openpdv:uppercase openpdv:tracking-wide openpdv:border openpdv:mt-0.5 openpdv:flex-shrink-0',
						detected
							? 'openpdv:bg-green-50 openpdv:text-green-800 openpdv:border-green-200'
							: 'openpdv:bg-gray-100 openpdv:text-gray-700 openpdv:border-gray-200'
					)}
				>
					{detected ? `✓ ${t('tax_ids.banner_auto_detected')}` : t('tax_ids.banner_no_plugin')}
				</span>
				<div className="openpdv:flex-1 openpdv:text-sm">
					{detected ? (
						<>
							<div className="openpdv:font-normal">
								<Trans
									i18nKey="tax_ids.banner_installed"
									count={detectedNames.length}
									values={{ names: detectedNames.join(', ') }}
									components={{ plugins: <span className="openpdv:font-medium" /> }}
								/>
							</div>
							<div className="openpdv:text-xs openpdv:text-gray-600 openpdv:mt-1">
								{t('tax_ids.banner_detected_explainer')}
								{overrideCount > 0 && (
									<> {t('tax_ids.banner_overrides_active', { count: overrideCount })}</>
								)}
							</div>
						</>
					) : (
						<>
							<div className="openpdv:font-medium">{t('tax_ids.banner_no_plugin_title')}</div>
							<div className="openpdv:text-xs openpdv:text-gray-600 openpdv:mt-1">
								{t('tax_ids.banner_no_plugin_explainer')}
							</div>
						</>
					)}
				</div>
			</div>
		</div>
	);
}

interface OverrideRowProps {
	type: string;
	composed: string;
	defaultKey: string;
	override: string | undefined;
	suggestions: ComboboxOption[];
	onCommit: (type: string, value: string, defaultKey: string) => void;
}

function OverrideRow({
	type,
	composed,
	defaultKey,
	override,
	suggestions,
	onCommit,
}: OverrideRowProps) {
	const inUse = effectiveKey(override, composed, defaultKey);
	const source = resolveSource(type, override, composed, defaultKey);

	return (
		<TableRow className={classNames(source === 'override' && 'openpdv:bg-amber-50/40')}>
			<TableCell className="openpdv:font-medium openpdv:text-gray-900">
				{TAX_ID_TYPE_LABELS[type] ?? type}
			</TableCell>
			<TableCell className="openpdv:font-mono openpdv:text-xs openpdv:text-gray-600">{inUse}</TableCell>
			<TableCell>
				<SourceBadge source={source} />
			</TableCell>
			<TableCell>
				<Combobox
					value={override ?? ''}
					options={suggestions}
					onChange={(value) => onCommit(type, value.trim(), defaultKey)}
					allowCustomValue
					placeholder={t('tax_ids.write_map_use_default')}
					className="openpdv:font-mono openpdv:text-xs"
					aria-label={`${TAX_ID_TYPE_LABELS[type] ?? type} ${t('tax_ids.col_override')}`}
				/>
			</TableCell>
		</TableRow>
	);
}

export function TaxIdsSection() {
	const { data, mutate } = useSettingsApi('tax_ids') as {
		data: TaxIdsSettings;
		mutate: (next: Partial<TaxIdsSettings>) => void;
	};
	const writeMap = data?.write_map ?? {};

	const { data: detection } = useSuspenseQuery({
		queryKey: ['tax_ids_detection'],
		queryFn: async () => {
			return apiFetch<TaxIdsDetection>({
				path: 'wcpos/v2/settings/tax_ids/detection?wcpos=1',
				method: 'GET',
			});
		},
	});

	const overrideCount = Object.keys(writeMap).filter((key) => writeMap[key]).length;

	const handleCommit = React.useCallback(
		(type: string, value: string, defaultKey: string) => {
			const current = writeMap[type] ?? '';
			if (value === current) return;
			const next = { ...writeMap };
			// Empty input = drop override so composed detection/default wins.
			if (value === '') {
				delete next[type];
			} else {
				next[type] = value;
			}
			mutate({ write_map: next });
		},
		[mutate, writeMap]
	);

	// Suggestions are the unique set of default keys + composed keys —
	// gives users a typeahead of "what other plugins use" without being binding.
	const suggestions = React.useMemo<ComboboxOption[]>(() => {
		const keys = new Set<string>();
		Object.values(detection.default_write_map).forEach((k) => k && keys.add(k));
		Object.values(detection.composed_write_map).forEach((k) => k && keys.add(k));
		return Array.from(keys)
			.sort()
			.map((key) => ({ value: key, label: key }));
	}, [detection.composed_write_map, detection.default_write_map]);

	return (
		<div className="openpdv:mt-4">
			<h4 className="openpdv:text-sm openpdv:font-semibold openpdv:text-gray-900 openpdv:m-0 openpdv:mb-1">
				{t('tax_ids.section_title')}
			</h4>
			<p className="openpdv:text-sm openpdv:text-gray-500 openpdv:mb-3">
				{t('tax_ids.section_intro')}
			</p>

			<DetectionBanner plugins={detection.plugins} overrideCount={overrideCount} />

			<details className="openpdv:border openpdv:border-gray-200 openpdv:rounded">
				<summary
					className={classNames(
						'openpdv:px-3 openpdv:py-2 openpdv:text-sm openpdv:cursor-pointer openpdv:list-none',
						'openpdv:flex openpdv:justify-between openpdv:items-center',
						'openpdv:hover:bg-gray-50'
					)}
				>
					<span>
						<strong>{t('tax_ids.advanced_title')}</strong>{' '}
						<span className="openpdv:text-xs openpdv:text-gray-500">
							{t('tax_ids.advanced_subtitle')}
						</span>
					</span>
					{overrideCount > 0 && (
						<span className="openpdv:text-xs openpdv:text-gray-500">
							{t('tax_ids.advanced_override_count', { count: overrideCount })}
						</span>
					)}
				</summary>
				<div className="openpdv:border-t openpdv:border-gray-200 openpdv:px-3 openpdv:py-3">
					<p className="openpdv:text-xs openpdv:text-gray-500 openpdv:mb-3">
						{t('tax_ids.advanced_intro')}
					</p>
					<Table>
						<TableHeader>
							<TableHeaderRow>
								<TableHead>{t('tax_ids.col_type')}</TableHead>
								<TableHead>{t('tax_ids.col_field')}</TableHead>
								<TableHead>{t('tax_ids.col_source')}</TableHead>
								<TableHead>{t('tax_ids.col_override')}</TableHead>
							</TableHeaderRow>
						</TableHeader>
						<TableBody>
							{detection.types.map((type) => (
								<OverrideRow
									key={type}
									type={type}
									composed={detection.composed_write_map[type] ?? ''}
									defaultKey={detection.default_write_map[type] ?? ''}
									override={writeMap[type]}
									suggestions={suggestions}
									onCommit={handleCommit}
								/>
							))}
						</TableBody>
					</Table>
					<div className="openpdv:mt-3 openpdv:text-xs openpdv:text-gray-500 openpdv:flex openpdv:flex-wrap openpdv:gap-x-3 openpdv:gap-y-1 openpdv:items-center">
						<span className="openpdv:flex openpdv:items-center openpdv:gap-1.5">
							<SourceBadge source="plugin" /> {t('tax_ids.legend_plugin')}
						</span>
						<span className="openpdv:flex openpdv:items-center openpdv:gap-1.5">
							<SourceBadge source="default" /> {t('tax_ids.legend_built_in')}
						</span>
						<span className="openpdv:flex openpdv:items-center openpdv:gap-1.5">
							<SourceBadge source="override" /> {t('tax_ids.legend_custom')}
						</span>
					</div>
				</div>
			</details>
		</div>
	);
}

export default TaxIdsSection;
