import * as React from 'react';

import { Button, Chip, Modal, Notice, TextInput } from '@open-pdv/ui';

import { PROVIDERS } from './providers';
import { t } from '../../translations';

import type { CloudPrinter, CloudProvider } from '../../hooks/use-cloud-print-settings';

/**
 * The fields collected by the wizard to register a new printer. There is no
 * `id` — the server derives it.
 */
export type NewPrinterInput = {
	name: string;
	provider: CloudProvider;
};

export interface AddPrinterWizardProps {
	open: boolean;
	mode: 'add' | 'setup';
	/** Required and used only when `mode === 'setup'`. */
	setupPrinter?: CloudPrinter | null;
	onClose: () => void;
	/**
	 * Create a new printer. Resolves with the created printer (server-derived
	 * id) and the one-time plaintext token. Rejects on save failure.
	 */
	onCreate: (input: NewPrinterInput) => Promise<{ printer: CloudPrinter; token?: string }>;
}

/** The ordered provider choices shown on step 0. */
const PROVIDER_ORDER: CloudProvider[] = ['star-cloudprnt', 'epson-sdp'];

/** Per-provider one-liner shown under each choice on step 0. */
function providerDescription(provider: CloudProvider): string {
	switch (provider) {
		case 'star-cloudprnt':
			return t(
				'cloud_print.choice_star_desc',
				'Star printer with CloudPRNT built in (mC-Print, TSP143IV…)'
			);
		case 'epson-sdp':
		default:
			return t(
				'cloud_print.choice_epson_desc',
				'Epson TM printer with Server Direct Print support'
			);
	}
}

function providerBestIf(provider: CloudProvider): string {
	switch (provider) {
		case 'star-cloudprnt':
			return t(
				'cloud_print.best_star_direct',
				'Best if you have a Star printer: the printer talks to your store directly, with no third-party account.'
			);
		case 'epson-sdp':
		default:
			return t(
				'cloud_print.best_epson',
				'Best if you have an Epson "intelligent" TM printer (TM-T88VI/VII, TM-m30III, TM-i series).'
			);
	}
}

/**
 * The absolute REST root, ending in `/`. WordPress exposes this on
 * `window.wpApiSettings.root`; fall back to the conventional path.
 */
function getRestRoot(): string {
	const root = window.wpApiSettings?.root;
	if (root) {
		return root;
	}
	return `${window.location.origin}/wp-json/`;
}

/**
 * Build a poll URL with the token segment already encoded (or masked for
 * display). Credentials ride in the URL *path*, never the query string: Star
 * printers URL-encode the configured query on the wire (& becomes %26), so
 * query credentials never arrive as parameters. Only the first configured
 * `key=value` pair survives, which is why the URL can still carry the lone
 * `wcpos=1` marker. `root` already ends in `/`, so the path is appended
 * without a leading slash.
 */
function buildPollUrlWithTokenSegment(
	provider: CloudProvider,
	printerId: string,
	tokenSegment: string
): string {
	const endpoint = PROVIDERS[provider].pollEndpoint;
	const creds = `${encodeURIComponent(printerId)}/${tokenSegment}`;
	const baseUrl = `${getRestRoot()}wcpos/v2/print-jobs/${endpoint}/${creds}`;
	const separator = baseUrl.includes('?') ? '&' : '?';
	return `${baseUrl}${separator}wcpos=1`;
}

/** Build the poll URL a printer uses to fetch jobs. */
export function buildPollUrl(provider: CloudProvider, printerId: string, token: string): string {
	return buildPollUrlWithTokenSegment(provider, printerId, encodeURIComponent(token));
}

/** Display-only poll URL with the secret token segment masked. */
export function maskedPollUrl(provider: CloudProvider, printerId: string): string {
	return buildPollUrlWithTokenSegment(provider, printerId, '••••');
}

/** A label + read-only value with a copy-to-clipboard button. */
function CopyRow({
	label,
	help,
	value,
	copyValue,
	valueTestId,
	copyTestId,
}: {
	label: string;
	help?: string;
	value: React.ReactNode;
	copyValue?: string;
	valueTestId: string;
	copyTestId: string;
}) {
	const [copied, setCopied] = React.useState(false);

	const handleCopy = React.useCallback(() => {
		if (!copyValue) {
			return;
		}
		void navigator.clipboard?.writeText(copyValue);
		setCopied(true);
		window.setTimeout(() => setCopied(false), 1500);
	}, [copyValue]);

	return (
		<div className="openpdv:flex openpdv:flex-col openpdv:gap-1">
			<div className="openpdv:flex openpdv:items-baseline openpdv:gap-1">
				<span className="openpdv:text-sm openpdv:font-medium openpdv:text-gray-900">{label}</span>
				{help && <span className="openpdv:text-xs openpdv:text-gray-500">— {help}</span>}
			</div>
			<div className="openpdv:flex openpdv:items-center openpdv:gap-2">
				<code
					data-testid={valueTestId}
					className="openpdv:min-w-0 openpdv:flex-1 openpdv:overflow-x-auto openpdv:whitespace-nowrap openpdv:rounded openpdv:bg-gray-100 openpdv:px-2 openpdv:py-1 openpdv:text-xs openpdv:text-gray-900"
				>
					{value}
				</code>
				{copyValue && (
					<Button
						variant="outline"
						onClick={handleCopy}
						data-testid={copyTestId}
						aria-label={t('cloud_print.copy', 'Copy')}
					>
						{copied
							? t('cloud_print.copied', 'Copied to clipboard')
							: t('cloud_print.copy', 'Copy')}
					</Button>
				)}
			</div>
		</div>
	);
}

type CreatedState = { printer: CloudPrinter; token?: string };

/**
 * A modal wizard for connecting a network printer.
 *
 * In `add` mode it walks: choose provider → name → create → show the one-time
 * poll URL (it embeds the secret token). In `setup` mode it opens directly on
 * the final step for an existing printer, with the token segment masked
 * because it is only ever shown once at creation.
 */
export function AddPrinterWizard({
	open,
	mode,
	setupPrinter,
	onClose,
	onCreate,
}: AddPrinterWizardProps): JSX.Element | null {
	const [step, setStep] = React.useState(0);
	const [provider, setProvider] = React.useState<CloudProvider | null>(null);
	const [name, setName] = React.useState('');
	const [pending, setPending] = React.useState(false);
	const [error, setError] = React.useState<string | null>(null);
	const [created, setCreated] = React.useState<CreatedState | null>(null);

	// Reset internal state when the modal transitions closed → open so each
	// open starts fresh / on the correct step for the mode. Done as a
	// render-time adjustment so the first open render already has reset state.
	const [prevOpen, setPrevOpen] = React.useState(false);
	if (open !== prevOpen) {
		setPrevOpen(open);
		if (open) {
			if (mode === 'setup' && setupPrinter) {
				setProvider(setupPrinter.provider);
				setStep(2);
			} else {
				setProvider(null);
				setStep(0);
			}
			setName('');
			setPending(false);
			setError(null);
			setCreated(null);
		}
	}

	if (!open) {
		return null;
	}

	const trimmedName = name.trim();

	const handleCreate = async () => {
		if (!provider) {
			return;
		}
		setPending(true);
		setError(null);
		try {
			const result = await onCreate({ name: trimmedName, provider });
			setCreated(result);
			setStep(2);
		} catch {
			setError(t('cloud_print.create_failed', "Couldn't create the printer. Please try again."));
		} finally {
			setPending(false);
		}
	};

	const title =
		step === 2
			? t('cloud_print.connect_title', 'Connect your printer')
			: t('cloud_print.add_title', 'Add a network printer');

	// Resolve the printer/provider used to render the final step.
	const finalPrinter = mode === 'setup' ? (setupPrinter ?? null) : (created?.printer ?? null);
	const finalProvider = mode === 'setup' && setupPrinter ? setupPrinter.provider : provider;

	return (
		<Modal open={open} onClose={() => onClose()} title={title} className="openpdv:max-w-xl">
			<div className="openpdv:flex openpdv:flex-col openpdv:gap-4">
				{error && (
					<Notice status="error" isDismissible={false}>
						<span data-testid="wizard-error">{error}</span>
					</Notice>
				)}

				{/* Step 0: provider choice. */}
				{step === 0 && (
					<div className="openpdv:flex openpdv:flex-col openpdv:gap-2">
						<p className="openpdv:text-sm openpdv:text-gray-700">
							{t('cloud_print.step_provider_q', 'What kind of printer are you connecting?')}
						</p>
						{PROVIDER_ORDER.map((id) => {
							const meta = PROVIDERS[id];
							const selected = provider === id;
							return (
								<button
									key={id}
									type="button"
									data-testid={`provider-choice-${id}`}
									aria-pressed={selected}
									onClick={() => setProvider(id)}
									className={
										'openpdv:flex openpdv:items-start openpdv:gap-3 openpdv:rounded-md openpdv:border openpdv:p-3 openpdv:text-left openpdv:transition-colors ' +
										(selected
											? 'openpdv:border-wp-admin-theme-color openpdv:bg-wp-admin-theme-color-lightest'
											: 'openpdv:border-gray-300 openpdv:hover:bg-gray-50')
									}
								>
									<span
										className={
											meta.badge.className +
											' openpdv:flex openpdv:size-8 openpdv:shrink-0 openpdv:items-center openpdv:justify-center openpdv:rounded openpdv:text-sm openpdv:font-semibold'
										}
										aria-hidden="true"
									>
										{meta.badge.mark}
									</span>
									<span className="openpdv:min-w-0">
										<span className="openpdv:block openpdv:text-sm openpdv:font-semibold openpdv:text-gray-900">
											{meta.label}
										</span>
										<span className="openpdv:block openpdv:text-xs openpdv:text-gray-500">
											{providerDescription(id)}
										</span>
										<span className="openpdv:mt-1 openpdv:block openpdv:text-xs openpdv:text-gray-600">
											{providerBestIf(id)}
										</span>
									</span>
								</button>
							);
						})}
					</div>
				)}

				{/* Step 1: name. */}
				{step === 1 && (
					<div className="openpdv:flex openpdv:flex-col openpdv:gap-3">
						<label className="openpdv:flex openpdv:flex-col openpdv:gap-1">
							<span className="openpdv:text-sm openpdv:font-medium openpdv:text-gray-900">
								{t('cloud_print.printer_name', 'Printer name')}
							</span>
							<TextInput
								data-testid="wizard-name-input"
								value={name}
								placeholder={t('cloud_print.printer_name_ph', 'e.g. Kitchen printer')}
								onChange={(event) => setName(event.target.value)}
							/>
							<span className="openpdv:text-xs openpdv:text-gray-500">
								{t(
									'cloud_print.printer_name_help',
									'A friendly name so you can recognise it later. The technical ID is created for you.'
								)}
							</span>
						</label>
					</div>
				)}

				{/* Step 2: final / setup. */}
				{step === 2 && finalProvider && (
					<div className="openpdv:flex openpdv:flex-col openpdv:gap-3">
						<div>
							<Chip variant="success" icon="✓">
								{t('cloud_print.created', 'Printer created')}
							</Chip>
						</div>
						{mode === 'setup' ? (
							<Notice status="info" isDismissible={false}>
								{t(
									'cloud_print.poll_url_lost',
									"The full address (with its secret token) was shown only once when this printer was created and can't be displayed again. To get a new one, remove and re-add the printer."
								)}
							</Notice>
						) : (
							<p className="openpdv:text-sm openpdv:text-gray-700">
								{t(
									'cloud_print.poll_url_once_intro',
									"Copy this address into your printer's setup screen. It contains a secret token and is shown in full only once."
								)}
							</p>
						)}

						{(() => {
							if (!finalPrinter) {
								return null;
							}
							if (mode === 'setup') {
								return (
									<CopyRow
										label={t('cloud_print.poll_url', 'Poll URL')}
										help={t('cloud_print.poll_url_help', 'paste into the printer\'s "server URL"')}
										value={maskedPollUrl(finalProvider, finalPrinter.id)}
										valueTestId="wizard-poll-url"
										copyTestId="wizard-copy-url"
									/>
								);
							}
							const token = created?.token ?? '';
							if (!token) {
								// The server always returns a one-time token. Guard the theoretical
								// empty case so we never show a URL with an empty token segment.
								return (
									<Notice status="warning" isDismissible={false}>
										{t(
											'cloud_print.token_missing',
											'This printer was created, but no setup token was returned. Remove and re-add it to get one.'
										)}
									</Notice>
								);
							}
							const url = buildPollUrl(finalProvider, finalPrinter.id, token);
							return (
								<CopyRow
									label={t('cloud_print.poll_url', 'Poll URL')}
									help={t('cloud_print.poll_url_help', 'paste into the printer\'s "server URL"')}
									value={url}
									copyValue={url}
									valueTestId="wizard-poll-url"
									copyTestId="wizard-copy-url"
								/>
							);
						})()}
					</div>
				)}

				{/* Footer. */}
				<div className="openpdv:flex openpdv:justify-end openpdv:gap-2 openpdv:pt-2">
					{step === 1 && (
						<Button variant="secondary" data-testid="wizard-back" onClick={() => setStep(0)}>
							{t('common.back', 'Back')}
						</Button>
					)}
					{step === 0 && (
						<Button
							variant="primary"
							data-testid="wizard-continue"
							disabled={!provider}
							onClick={() => setStep(1)}
						>
							{t('common.continue', 'Continue')}
						</Button>
					)}
					{step === 1 && (
						<Button
							variant="primary"
							data-testid="wizard-continue"
							disabled={trimmedName === ''}
							loading={pending}
							onClick={handleCreate}
						>
							{t('common.continue', 'Continue')}
						</Button>
					)}
					{step === 2 && (
						<Button variant="primary" data-testid="wizard-done" onClick={() => onClose()}>
							{t('common.done', 'Done')}
						</Button>
					)}
				</div>
			</div>
		</Modal>
	);
}

export default AddPrinterWizard;
