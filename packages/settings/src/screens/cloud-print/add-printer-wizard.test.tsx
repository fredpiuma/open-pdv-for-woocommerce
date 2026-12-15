import * as React from 'react';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AddPrinterWizard, buildPollUrl, type NewPrinterInput } from './add-printer-wizard';

import type { CloudPrinter } from '../../hooks/use-cloud-print-settings';

const writeText = vi.fn();

beforeEach(() => {
	writeText.mockReset();
	Object.defineProperty(navigator, 'clipboard', {
		value: { writeText },
		configurable: true,
		writable: true,
	});
	(window as unknown as { wpApiSettings?: { root?: string } }).wpApiSettings = {
		root: 'https://mystore.com/wp-json/',
	};
});

afterEach(() => {
	delete (window as unknown as { wpApiSettings?: unknown }).wpApiSettings;
});

function makePrinter(overrides: Partial<CloudPrinter> = {}): CloudPrinter {
	return {
		id: 'kitchen',
		name: 'Kitchen printer',
		provider: 'star-cloudprnt',
		store_id: 0,
		...overrides,
	};
}

describe('AddPrinterWizard', () => {
	it('add mode: pre-selects no provider and keeps Continue disabled until one is chosen', () => {
		render(<AddPrinterWizard open mode="add" onClose={vi.fn()} onCreate={vi.fn()} />);

		// No provider should be pre-selected on open.
		expect(screen.getByTestId('provider-choice-star-cloudprnt')).toHaveAttribute(
			'aria-pressed',
			'false'
		);
		expect(screen.getByTestId('provider-choice-epson-sdp')).toHaveAttribute(
			'aria-pressed',
			'false'
		);

		// Continue is disabled until a provider is selected.
		expect(screen.getByTestId('wizard-continue')).toBeDisabled();

		fireEvent.click(screen.getByTestId('provider-choice-star-cloudprnt'));

		expect(screen.getByTestId('provider-choice-star-cloudprnt')).toHaveAttribute(
			'aria-pressed',
			'true'
		);
		expect(screen.getByTestId('wizard-continue')).toBeEnabled();
	});

	it('add mode: walks star/epson polling flow and shows the poll URL with embedded token', async () => {
		const onCreate = vi.fn().mockResolvedValue({
			printer: makePrinter({ provider: 'epson-sdp' }),
			token: '9f3a8c21d7b64e0fa1c2e5d8b09a7f6c',
		});
		const onClose = vi.fn();

		render(<AddPrinterWizard open mode="add" onClose={onClose} onCreate={onCreate} />);

		// Step 0: the two direct-polling providers.
		expect(screen.getByTestId('provider-choice-star-cloudprnt')).toBeInTheDocument();
		expect(screen.getByTestId('provider-choice-epson-sdp')).toBeInTheDocument();

		// Select Epson, then continue.
		fireEvent.click(screen.getByTestId('provider-choice-epson-sdp'));
		fireEvent.click(screen.getByTestId('wizard-continue'));

		// Step 1: name input.
		const nameInput = screen.getByTestId('wizard-name-input');
		expect(nameInput).toBeInTheDocument();
		// Continue disabled until name entered.
		expect(screen.getByTestId('wizard-continue')).toBeDisabled();
		fireEvent.change(nameInput, { target: { value: 'Kitchen printer' } });
		fireEvent.click(screen.getByTestId('wizard-continue'));

		// onCreate called with no id.
		await waitFor(() => expect(onCreate).toHaveBeenCalledTimes(1));
		const arg = onCreate.mock.calls[0][0] as NewPrinterInput & { id?: unknown };
		expect(arg.name).toBe('Kitchen printer');
		expect(arg.provider).toBe('epson-sdp');
		expect(arg.id).toBeUndefined();

		// Step 2: poll URL (token embedded, no separate token row) + one-time copy.
		const expectedUrl =
			'https://mystore.com/wp-json/wcpos/v2/print-jobs/epson-sdp/kitchen/9f3a8c21d7b64e0fa1c2e5d8b09a7f6c?wcpos=1';
		await waitFor(() => expect(screen.getByTestId('wizard-poll-url')).toBeInTheDocument());
		expect(screen.getByTestId('wizard-poll-url')).toHaveTextContent(expectedUrl);
		expect(screen.queryByTestId('wizard-poll-token')).not.toBeInTheDocument();
		expect(screen.getByText(/shown in full only once/i)).toBeInTheDocument();

		// Copy the URL.
		fireEvent.click(screen.getByTestId('wizard-copy-url'));
		expect(writeText).toHaveBeenCalledWith(expectedUrl);

		// Done closes.
		fireEvent.click(screen.getByTestId('wizard-done'));
		expect(onClose).toHaveBeenCalled();
	});

	it('preserves query-style REST roots in polling URLs', () => {
		(window as unknown as { wpApiSettings: { root: string } }).wpApiSettings.root =
			'https://mystore.com/?rest_route=/';

		render(
			<AddPrinterWizard
				open
				mode="setup"
				setupPrinter={makePrinter()}
				onClose={vi.fn()}
				onCreate={vi.fn()}
			/>
		);

		expect(screen.getByTestId('wizard-poll-url')).toHaveTextContent(
			'https://mystore.com/?rest_route=/wcpos/v2/print-jobs/cloudprnt/kitchen'
		);
	});

	it('add mode: shows a guard notice (no broken URL) when a polling provider returns no token', async () => {
		const onCreate = vi.fn().mockResolvedValue({
			printer: makePrinter({ provider: 'star-cloudprnt' }),
			// token omitted — should never happen per the Phase 1 contract, but guard it.
		});
		render(<AddPrinterWizard open mode="add" onClose={vi.fn()} onCreate={onCreate} />);

		fireEvent.click(screen.getByTestId('provider-choice-star-cloudprnt'));
		fireEvent.click(screen.getByTestId('wizard-continue')); // -> step 1
		fireEvent.change(screen.getByTestId('wizard-name-input'), {
			target: { value: 'Kitchen printer' },
		});
		fireEvent.click(screen.getByTestId('wizard-continue'));

		await waitFor(() =>
			expect(screen.getByText(/no setup token was returned/i)).toBeInTheDocument()
		);
		// No broken poll URL or empty token row.
		expect(screen.queryByTestId('wizard-poll-url')).not.toBeInTheDocument();
		expect(screen.queryByTestId('wizard-poll-token')).not.toBeInTheDocument();
	});

	it('setup mode: opens at step 2 with masked token and does not call onCreate', () => {
		const onCreate = vi.fn();
		render(
			<AddPrinterWizard
				open
				mode="setup"
				setupPrinter={makePrinter()}
				onClose={vi.fn()}
				onCreate={onCreate}
			/>
		);

		// Step 2 directly.
		const url = screen.getByTestId('wizard-poll-url');
		expect(url).toHaveTextContent(
			'https://mystore.com/wp-json/wcpos/v2/print-jobs/cloudprnt/kitchen'
		);
		// Token masked (no real token, dots in the token path segment).
		expect(url.textContent).toContain('/••••');
		expect(url).toHaveTextContent('wcpos=1');
		expect(screen.queryByTestId('wizard-poll-token')).not.toBeInTheDocument();
		expect(screen.getByText(/can't be displayed again/i)).toBeInTheDocument();

		expect(onCreate).not.toHaveBeenCalled();
	});

	it('surfaces an error and stays on step 1 when onCreate rejects', async () => {
		const onCreate = vi.fn().mockRejectedValue(new Error('boom'));
		render(<AddPrinterWizard open mode="add" onClose={vi.fn()} onCreate={onCreate} />);

		fireEvent.click(screen.getByTestId('provider-choice-star-cloudprnt'));
		fireEvent.click(screen.getByTestId('wizard-continue')); // -> step 1
		fireEvent.change(screen.getByTestId('wizard-name-input'), {
			target: { value: 'Bar printer' },
		});
		fireEvent.click(screen.getByTestId('wizard-continue'));

		await waitFor(() => expect(screen.getByTestId('wizard-error')).toBeInTheDocument());
		// Still on step 1.
		expect(screen.getByTestId('wizard-name-input')).toBeInTheDocument();
		expect(screen.queryByTestId('wizard-poll-url')).not.toBeInTheDocument();
	});

	it('returns null when closed', () => {
		const { container } = render(
			<AddPrinterWizard open={false} mode="add" onClose={vi.fn()} onCreate={vi.fn()} />
		);
		expect(container).toBeEmptyDOMElement();
	});
});

describe('buildPollUrl relay routing', () => {
	it('builds a direct URL on the site REST root by default', () => {
		expect(buildPollUrl('star-cloudprnt', 'kitchen', 'tok')).toBe(
			'https://mystore.com/wp-json/wcpos/v2/print-jobs/cloudprnt/kitchen/tok?wcpos=1'
		);
	});

});

