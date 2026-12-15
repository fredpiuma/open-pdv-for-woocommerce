import * as React from 'react';

import { useSuspenseQuery } from '@tanstack/react-query';
import apiFetch from '@wordpress/api-fetch';

import { Button, Chip, FilterTabs, TextArea, type ChipVariant } from '@open-pdv/ui';

import { formatCopyPayload, formatLocalTimestamp } from './format-copy-payload';
import { groupByDay } from './group-by-day';
import { logsRequestPath, unwrapLogsEnvelope, type LogsEnvelope } from './logs-request';
import { markLogsRead } from './use-unread-log-counts';
import Notice from '../../components/notice';
import { Select } from '../../components/ui';
import { useNowMs } from '../../hooks/use-now';
import { t } from '../../translations';

const ALL_SOURCES = 'all';

interface LogEntry {
	timestamp: string;
	level: string;
	message: string;
	context: string;
	source?: string;
}

interface LogSource {
	source: string;
	name: string;
	requires_pro: boolean;
	is_core: boolean;
}

interface LogsResponse {
	entries: LogEntry[];
	has_fatal_errors: boolean;
	fatal_errors_url: string;
	sources?: LogSource[];
	/** Lifted client-side from the `_wcpos.total_pages` envelope field (see logs-request.ts). */
	_totalPages?: number;
}

/** Stripe and message-tint colours per level. */
const LEVEL_STRIPE: Record<string, string> = {
	emergency: 'openpdv:bg-red-600',
	alert: 'openpdv:bg-red-600',
	critical: 'openpdv:bg-red-500',
	error: 'openpdv:bg-red-400',
	warning: 'openpdv:bg-amber-400',
	notice: 'openpdv:bg-blue-400',
	info: 'openpdv:bg-blue-400',
	debug: 'openpdv:bg-gray-400',
};

const LEVEL_TEXT: Record<string, string> = {
	emergency: 'openpdv:text-red-800',
	alert: 'openpdv:text-red-800',
	critical: 'openpdv:text-red-700',
	error: 'openpdv:text-red-700',
	warning: 'openpdv:text-amber-700',
	notice: 'openpdv:text-blue-700',
	info: 'openpdv:text-blue-700',
	debug: 'openpdv:text-gray-700',
};

const LEVEL_HOVER: Record<string, string> = {
	emergency: 'openpdv:hover:bg-red-50',
	alert: 'openpdv:hover:bg-red-50',
	critical: 'openpdv:hover:bg-red-50',
	error: 'openpdv:hover:bg-red-50',
	warning: 'openpdv:hover:bg-amber-50',
	notice: 'openpdv:hover:bg-blue-50',
	info: 'openpdv:hover:bg-blue-50',
	debug: 'openpdv:hover:bg-gray-50',
};

const LEVEL_CHIP: Record<string, ChipVariant> = {
	emergency: 'critical',
	alert: 'critical',
	critical: 'critical',
	error: 'error',
	warning: 'warning',
	notice: 'info',
	info: 'info',
	debug: 'debug',
};

function levelKey(level: string): string {
	return LEVEL_STRIPE[level] ? level : 'debug';
}

/**
 * Format the row's time column. Locale/timezone-aware via `toLocaleTimeString`
 * with `hourCycle: 'h23'` forced so the monospace column stays aligned across
 * 12-hour locales (en-US would otherwise emit " 2:58:01 PM").
 */
function formatRowTime(timestamp: string): string {
	const d = new Date(timestamp);
	if (Number.isNaN(d.getTime())) return timestamp;
	return d.toLocaleTimeString(undefined, {
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
		hourCycle: 'h23',
	});
}

function dayHeaderLabel(label: string): string {
	if (label === 'today') return t('logs.today', 'Today');
	if (label === 'yesterday') return t('logs.yesterday', 'Yesterday');
	return label;
}

/**
 * Copy text to the clipboard, falling back to a hidden-textarea +
 * `document.execCommand('copy')` when the async Clipboard API is unavailable
 * (HTTP / non-secure WP admin) or rejected by the browser.
 */
async function copyText(text: string): Promise<boolean> {
	if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			// fall through to legacy fallback
		}
	}

	if (typeof document === 'undefined') return false;

	const textarea = document.createElement('textarea');
	textarea.value = text;
	textarea.setAttribute('readonly', '');
	textarea.style.position = 'fixed';
	textarea.style.left = '-9999px';
	textarea.style.top = '0';
	document.body.appendChild(textarea);
	const previousActive = document.activeElement as HTMLElement | null;
	textarea.focus();
	textarea.select();
	let ok = false;
	try {
		ok = document.execCommand('copy');
	} catch {
		ok = false;
	}
	document.body.removeChild(textarea);
	previousActive?.focus?.();
	return ok;
}

function CopyButton({ payload }: { payload: string }) {
	const [status, setStatus] = React.useState<'idle' | 'copied' | 'failed'>('idle');

	const handleCopy = async () => {
		const ok = await copyText(payload);
		setStatus(ok ? 'copied' : 'failed');
		setTimeout(() => setStatus('idle'), 1500);
	};

	const label =
		status === 'copied'
			? t('logs.copied', 'Copied')
			: status === 'failed'
				? t('logs.copy_failed', 'Copy failed')
				: t('logs.copy', 'Copy');

	return (
		<Button variant="secondary" onClick={handleCopy}>
			{label}
		</Button>
	);
}

function LogRow({
	entry,
	isExpanded,
	onToggle,
	sourceName,
}: {
	entry: LogEntry;
	isExpanded: boolean;
	onToggle: () => void;
	sourceName: string;
}) {
	const key = levelKey(entry.level);
	const payload = React.useMemo(() => formatCopyPayload(entry), [entry]);

	return (
		<div className="openpdv:border-b openpdv:border-gray-100 openpdv:last:border-b-0">
			<button
				type="button"
				aria-expanded={isExpanded}
				onClick={onToggle}
				className={`openpdv:grid openpdv:grid-cols-[78px_1fr_14px] openpdv:items-center openpdv:gap-3 openpdv:w-full openpdv:text-left openpdv:bg-transparent openpdv:border-0 openpdv:py-2 openpdv:pr-2 openpdv:pl-4 openpdv:cursor-pointer openpdv:relative ${LEVEL_HOVER[key]}`}
			>
				<span
					aria-hidden="true"
					className={`openpdv:absolute openpdv:left-0 openpdv:top-0 openpdv:bottom-0 openpdv:w-1 ${LEVEL_STRIPE[key]}`}
				/>
				<span className="openpdv:text-xs openpdv:font-mono openpdv:text-gray-500">
					{formatRowTime(entry.timestamp)}
				</span>
				<span className={`openpdv:text-sm openpdv:break-words ${LEVEL_TEXT[key]}`}>
					{entry.message}
				</span>
				<span
					aria-hidden="true"
					className={`openpdv:text-gray-400 openpdv:transition-transform ${isExpanded ? 'openpdv:rotate-90' : ''}`}
				>
					›
				</span>
			</button>
			{isExpanded && (
				<div className="openpdv:px-4 openpdv:pb-3">
					<div className="openpdv:flex openpdv:items-center openpdv:justify-between openpdv:bg-gray-50 openpdv:rounded-t-md openpdv:px-3 openpdv:py-2 openpdv:gap-2">
						<div className="openpdv:flex openpdv:items-center openpdv:gap-2 openpdv:flex-wrap">
							<Chip variant={LEVEL_CHIP[key]}>{entry.level.toUpperCase()}</Chip>
							<Chip variant="neutral">{sourceName}</Chip>
							<Chip variant="neutral">{formatLocalTimestamp(entry.timestamp)}</Chip>
						</div>
						<CopyButton payload={payload} />
					</div>
					<TextArea
						readOnly
						value={payload}
						onFocus={(e) => e.currentTarget.select()}
						className="openpdv:bg-gray-900 openpdv:text-gray-100 openpdv:font-mono openpdv:text-xs openpdv:rounded-b-md openpdv:rounded-t-none openpdv:border-gray-900 openpdv:min-h-[160px]"
					/>
				</div>
			)}
		</div>
	);
}

function Logs() {
	const [filter, setFilter] = React.useState<string>('all');
	const [source, setSource] = React.useState<string>(ALL_SOURCES);
	const [expandedKey, setExpandedKey] = React.useState<string | null>(null);
	const [page, setPage] = React.useState(1);

	const { data, dataUpdatedAt } = useSuspenseQuery<LogsResponse>({
		queryKey: ['logs', filter, source, page],
		queryFn: () =>
			apiFetch<LogsEnvelope<LogsResponse>>({
				path: logsRequestPath(page, filter, source),
				method: 'GET',
			}).then(unwrapLogsEnvelope),
	});

	const entries = data?.entries ?? [];
	const availableSources = data?.sources ?? [];
	const sourceLookup = React.useMemo(() => {
		const map = new Map<string, LogSource>();
		availableSources.forEach((s) => map.set(s.source, s));
		return map;
	}, [availableSources]);
	const totalPages = data?._totalPages ?? 1;

	React.useEffect(() => {
		markLogsRead();
	}, []);

	// Collapse the expanded row when a new fetch arrives — render-time
	// adjustment instead of a state-syncing effect.
	const [prevData, setPrevData] = React.useState<LogsResponse | undefined>(data);
	if (data !== prevData) {
		setPrevData(data);
		setExpandedKey(null);
	}

	// Purity-safe clock for day grouping: seeded from the fetch timestamp, then
	// ticking, so "Today"/"Yesterday" labels stay correct across midnight even
	// while react-query serves cached data.
	const nowMs = useNowMs(dataUpdatedAt, 60_000);
	const groups = React.useMemo(() => groupByDay(entries, nowMs), [entries, nowMs]);

	const filters = [
		{ key: 'all', label: t('common.all', 'All') },
		{ key: 'error', label: t('logs.errors', 'Errors') },
		{ key: 'warning', label: t('logs.warnings', 'Warnings') },
	];

	return (
		<div>
			{data?.has_fatal_errors && (
				<Notice status="warning" isDismissible={false} className="openpdv:mb-4">
					{t('logs.fatal_errors_detected', 'Fatal errors detected')}
					{' — '}
					<a href={data.fatal_errors_url} target="_blank" rel="noopener noreferrer">
						{t('logs.view_in_wc', 'view in WooCommerce logs')}
					</a>
				</Notice>
			)}

			<div className="openpdv:mb-4 openpdv:flex openpdv:flex-wrap openpdv:items-center openpdv:gap-3">
				<FilterTabs
					items={filters}
					value={filter}
					onChange={(next) => {
						setFilter(next);
						setPage(1);
						setExpandedKey(null);
					}}
				/>
				{availableSources.length > 1 && (
					<div className="openpdv:flex openpdv:items-center openpdv:gap-2">
						<label htmlFor="open-pdv-log-source-select" className="openpdv:text-sm openpdv:text-gray-600">
							{t('logs.source', 'Source')}
						</label>
						<Select
							id="open-pdv-log-source-select"
							value={source}
							onChange={(option) => {
								setSource(String(option.value));
								setPage(1);
								setExpandedKey(null);
							}}
							options={[
								{ value: ALL_SOURCES, label: t('common.all', 'All') },
								...availableSources.map((s) => ({
									value: s.source,
									label: s.name,
								})),
							]}
						/>
					</div>
				)}
			</div>

			{entries.length === 0 ? (
				<p className="openpdv:text-sm openpdv:text-gray-500">
					{t('logs.no_entries', 'No log entries found.')}
				</p>
			) : (
				<div className="openpdv:space-y-4">
					{groups.map((group) => (
						<div
							key={group.label}
							className="openpdv:border openpdv:border-gray-200 openpdv:rounded-md openpdv:overflow-hidden"
						>
							<div className="openpdv:flex openpdv:items-center openpdv:justify-between openpdv:bg-gray-50 openpdv:px-4 openpdv:py-2 openpdv:border-b openpdv:border-gray-200">
								<span className="openpdv:text-sm openpdv:font-semibold openpdv:text-gray-700">
									{dayHeaderLabel(group.label)}
								</span>
								<Chip variant="neutral" size="xs">
									{t('logs.entries_count', { count: group.entries.length })}
								</Chip>
							</div>
							<div>
								{group.entries.map((entry, idx) => {
									const key = `${group.label}-${entry.timestamp}-${idx}`;
									const sourceSlug = entry.source || 'open-pdv-for-woocommerce';
									const sourceName = sourceLookup.get(sourceSlug)?.name ?? 'Open PDV';
									return (
										<LogRow
											key={key}
											entry={entry}
											isExpanded={expandedKey === key}
											onToggle={() => setExpandedKey(expandedKey === key ? null : key)}
											sourceName={sourceName}
										/>
									);
								})}
							</div>
						</div>
					))}
				</div>
			)}

			{totalPages > 1 && (
				<div className="openpdv:flex openpdv:items-center openpdv:justify-center openpdv:gap-2 openpdv:mt-4">
					<button
						onClick={() => {
							setPage((p) => Math.max(1, p - 1));
							setExpandedKey(null);
						}}
						disabled={page <= 1}
						className="openpdv:px-3 openpdv:py-1 openpdv:rounded openpdv:text-sm openpdv:border openpdv:border-gray-300 openpdv:disabled:opacity-50"
					>
						{t('common.previous', 'Previous')}
					</button>
					<span className="openpdv:text-sm openpdv:text-gray-600">
						{page} / {totalPages}
					</span>
					<button
						onClick={() => {
							setPage((p) => Math.min(totalPages, p + 1));
							setExpandedKey(null);
						}}
						disabled={page >= totalPages}
						className="openpdv:px-3 openpdv:py-1 openpdv:rounded openpdv:text-sm openpdv:border openpdv:border-gray-300 openpdv:disabled:opacity-50"
					>
						{t('common.next', 'Next')}
					</button>
				</div>
			)}
		</div>
	);
}

export default Logs;
