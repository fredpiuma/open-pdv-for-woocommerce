import * as React from 'react';

import apiFetch from '@wordpress/api-fetch';

import {
	Button,
	Card,
	DropdownMenu,
	DropdownMenuItem,
	Select,
	Tooltip,
	useSnackbar,
} from '@open-pdv/ui';

import { PrinterStatusChip, usePrinterStatus } from './printer-status-chip';
import { PROVIDERS } from './providers';
import { KebabMenuTrigger } from '../../components/kebab-menu-trigger';
import { i18n, t } from '../../translations';
import ConfirmDialog from '../sessions/confirm-dialog';

import type { CloudPrinter } from '../../hooks/use-cloud-print-settings';

export interface PrinterCardProps {
	printer: CloudPrinter;
	onRename: (id: string, newName: string) => void;
	onRemove: (printer: CloudPrinter) => void;
	onOpenSetup: (printer: CloudPrinter) => void;
	/** Persist arbitrary field changes (e.g. the PrintNode print format). */
	onUpdate: (id: string, changes: Partial<CloudPrinter>) => void;
}

/**
 * Explain a 'blocked' status in the merchant's terms. A 5xx from the site is
 * the site failing, not a security layer blocking — the fix is different, so
 * the copy must be too.
 */
function blockedExplanation(detail?: string | null): string {
	if (detail && /^http-5/.test(detail)) {
		return t(
			'cloud_print.blocked_site_error',
			'The printer reached your site, but the site responded with a server error. Check your site health and error logs.'
		);
	}
	return t(
		'cloud_print.blocked_security',
		"A security service (like Cloudflare or a firewall plugin) is blocking the printer, so receipts can't reach it. Allow the printer's requests to restore printing."
	);
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	['year', 60 * 60 * 24 * 365],
	['month', 60 * 60 * 24 * 30],
	['day', 60 * 60 * 24],
	['hour', 60 * 60],
	['minute', 60],
	['second', 1],
];

/**
 * Localized relative time (e.g. "2 minutes ago") for a unix-seconds timestamp,
 * picking the largest sensible unit. No hard-coded English.
 */
export function formatRelative(unixSeconds: number, locale?: string): string {
	const diffSeconds = Math.round(unixSeconds - Date.now() / 1000);
	// Fall back to the runtime default if the locale is missing or not a valid
	// BCP 47 tag (Intl throws on bad input).
	// WP locales use underscores (e.g. `en_US`); BCP 47 expects hyphens.
	const normalized = locale ? locale.replace(/_/g, '-') : undefined;
	let rtf: Intl.RelativeTimeFormat;
	try {
		rtf = new Intl.RelativeTimeFormat(normalized, { numeric: 'auto' });
	} catch {
		rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
	}
	const abs = Math.abs(diffSeconds);
	for (const [unit, secondsInUnit] of RELATIVE_UNITS) {
		if (abs >= secondsInUnit || unit === 'second') {
			const value = Math.round(diffSeconds / secondsInUnit);
			return rtf.format(value, unit);
		}
	}
	return rtf.format(0, 'second');
}

function starGroupFromUrl(url?: string): string {
	if (!url) {
		return '';
	}
	try {
		const parsed = new URL(url);
		const match = parsed.pathname.match(/\/cloudprnt\/([^/]+)/);
		return match ? decodeURIComponent(match[1]) : '';
	} catch {
		return '';
	}
}

/**
 * A single cloud printer rendered as a card: provider badge, name (inline
 * editable), connection status, last check-in, immutable printer id, a
 * test-print action, and a kebab menu for setup/removal.
 *
 * "Waiting jobs" count is intentionally omitted in P2 to avoid an extra API
 * call; it can be added in a later phase.
 */
export function PrinterCard({
	printer,
	onRename,
	onRemove,
	onOpenSetup,
	onUpdate,
}: PrinterCardProps) {
	const { addSnackbar } = useSnackbar();
	const provider = PROVIDERS[printer.provider];
	// Live status so the blocked explanation appears/disappears with the
	// background refresh, not only on full settings reloads.
	const { status: liveStatus, statusDetail } = usePrinterStatus(printer);

	const [name, setName] = React.useState(printer.name);
	const [testing, setTesting] = React.useState(false);
	const [confirmOpen, setConfirmOpen] = React.useState(false);

	// Tracks the last name we committed via onRename so a single Enter press
	// (which blurs *and* calls commitName) can't fire two renames/saves.
	const lastCommittedName = React.useRef(printer.name);

	// Keep local name state in sync when the printer prop changes — a
	// render-time adjustment instead of a state-syncing effect; the ref is
	// updated in an effect since refs must not be written during render.
	const [prevPropName, setPrevPropName] = React.useState(printer.name);
	if (printer.name !== prevPropName) {
		setPrevPropName(printer.name);
		setName(printer.name);
	}
	React.useEffect(() => {
		lastCommittedName.current = printer.name;
	}, [printer.name]);

	const commitName = React.useCallback(() => {
		const trimmed = name.trim();
		if (!trimmed) {
			// Empty → revert to the existing name and don't call onRename.
			setName(printer.name);
			return;
		}
		if (trimmed !== printer.name && trimmed !== lastCommittedName.current) {
			lastCommittedName.current = trimmed;
			onRename(printer.id, trimmed);
		}
	}, [name, onRename, printer.id, printer.name]);

	const handleTestPrint = React.useCallback(async () => {
		setTesting(true);
		try {
			await apiFetch({
				path: 'wcpos/v2/print-jobs/test?wcpos=1',
				method: 'POST',
				data: { printer_id: printer.id },
			});
			addSnackbar({
				message: t('cloud_print.test_sent', 'Sent a test print to {name}.', { name: printer.name }),
				status: 'success',
			});
		} catch (err) {
			// Surface the server's error message when it sends one.
			const message =
				typeof err === 'object' &&
				err !== null &&
				'message' in err &&
				typeof (err as { message?: string }).message === 'string'
					? (err as { message: string }).message
					: t('cloud_print.test_failed', 'Test print failed.');
			addSnackbar({ message, status: 'error' });
		} finally {
			setTesting(false);
		}
	}, [addSnackbar, printer.id, printer.name]);

	const lastSeen =
		printer.last_seen == null
			? t('cloud_print.never', 'never')
			: formatRelative(printer.last_seen, i18n.language || undefined);

	return (
		<Card data-testid={`printer-card-${printer.id}`}>
			<Card.Body className="openpdv:relative">
				<div className="openpdv:flex openpdv:items-start openpdv:gap-3">
					<span
						className={
							provider.badge.className +
							' openpdv:flex openpdv:size-8 openpdv:shrink-0 openpdv:items-center openpdv:justify-center openpdv:rounded openpdv:text-sm openpdv:font-semibold'
						}
						aria-hidden="true"
					>
						{provider.badge.mark}
					</span>

					<div className="openpdv:min-w-0 openpdv:flex-1">
						<input
							type="text"
							data-testid={`printer-card-name-${printer.id}`}
							value={name}
							onChange={(event) => setName(event.target.value)}
							onBlur={commitName}
							onKeyDown={(event) => {
								if (event.key === 'Enter') {
									event.preventDefault();
									(event.target as HTMLInputElement).blur();
									commitName();
								}
							}}
							aria-label={t('cloud_print.printer_name', 'Printer name')}
							className="openpdv:w-full openpdv:rounded openpdv:border openpdv:border-transparent openpdv:bg-transparent openpdv:px-1 openpdv:py-0.5 openpdv:pr-8 openpdv:text-sm openpdv:font-semibold openpdv:text-gray-900 openpdv:hover:border-gray-300 openpdv:focus:border-wp-admin-theme-color openpdv:focus:bg-white openpdv:focus:outline-none"
						/>
						<div className="openpdv:px-1 openpdv:text-xs openpdv:text-gray-500">{provider.label}</div>
					</div>

					{/*
					 * Kebab stays pinned top-right (absolute, so it costs no row
					 * width). The status chip used to sit inline here too, but a long
					 * or translated label (eg: French "En attente de l'imprimante")
					 * collapsed the flex-1 name column — so it now lives on its own
					 * row below the header, readable at any label length.
					 */}
					<DropdownMenu
						align="end"
						label={t('cloud_print.printer_menu', 'Printer actions')}
						className="openpdv:absolute openpdv:top-2 openpdv:right-2"
						trigger={
							<KebabMenuTrigger
								label={t('cloud_print.printer_menu', 'Printer actions')}
								testId={`printer-card-menu-${printer.id}`}
							/>
						}
					>
						<DropdownMenuItem onSelect={() => onOpenSetup(printer)}>
							{t('cloud_print.menu_setup', 'Setup & token')}
						</DropdownMenuItem>
						<DropdownMenuItem destructive onSelect={() => setConfirmOpen(true)}>
							{t('cloud_print.menu_remove', 'Remove printer')}
						</DropdownMenuItem>
					</DropdownMenu>
				</div>

				<div className="openpdv:mt-2">
					<PrinterStatusChip printer={printer} />
				</div>

				{liveStatus === 'blocked' && (
					<p
						data-testid={`printer-card-blocked-${printer.id}`}
						className="openpdv:mt-2 openpdv:rounded openpdv:bg-red-50 openpdv:px-2 openpdv:py-1 openpdv:text-xs openpdv:text-red-700"
					>
						{blockedExplanation(statusDetail)}
					</p>
				)}

				<dl className="openpdv:mt-3 openpdv:grid openpdv:grid-cols-[auto_1fr] openpdv:gap-x-3 openpdv:gap-y-1 openpdv:text-xs">
					<dt className="openpdv:text-gray-500">{t('cloud_print.last_check_in', 'Last check-in')}</dt>
					<dd className="openpdv:text-gray-900" data-testid={`printer-card-last-seen-${printer.id}`}>
						{lastSeen}
					</dd>

					<dt className="openpdv:text-gray-500">{t('cloud_print.printer_id', 'Printer ID')}</dt>
					<dd className="openpdv:flex openpdv:items-center openpdv:gap-1 openpdv:text-gray-900">
						<code className="openpdv:rounded openpdv:bg-gray-100 openpdv:px-1 openpdv:py-0.5">
							{printer.id}
						</code>
						<Tooltip
							text={t(
								'cloud_print.printer_id_tooltip',
								"The printer's address in its setup URL. Created automatically and can't be changed — to rename, edit the name above; to change the ID, remove and re-add the printer."
							)}
						>
							<span
								data-testid={`printer-card-id-info-${printer.id}`}
								className="openpdv:cursor-help openpdv:text-gray-400"
								aria-label={t('cloud_print.printer_id', 'Printer ID')}
							>
								ⓘ
							</span>
						</Tooltip>
					</dd>
				</dl>
			</Card.Body>

			<Card.Footer className="openpdv:flex openpdv:justify-end">
				<Button
					variant="outline"
					loading={testing}
					disabled={testing}
					onClick={handleTestPrint}
					data-testid={`printer-card-test-${printer.id}`}
				>
					{t('cloud_print.test_print', 'Test print')}
				</Button>
			</Card.Footer>

			<ConfirmDialog
				open={confirmOpen}
				title={t('cloud_print.remove_title', 'Remove printer?')}
				description={t(
					'cloud_print.remove_body',
					'This printer will stop receiving jobs. You can add it again later.'
				)}
				confirmLabel={t('common.remove', 'Remove')}
				cancelLabel={t('common.cancel', 'Cancel')}
				onConfirm={() => {
					setConfirmOpen(false);
					onRemove(printer);
				}}
				onClose={() => setConfirmOpen(false)}
			/>
		</Card>
	);
}

export default PrinterCard;
