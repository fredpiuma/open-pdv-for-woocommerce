import * as React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import { NavSidebar } from '@open-pdv/ui';

describe('NavSidebar', () => {
	it('hides the sidebar off-canvas when closed and shows it when open', () => {
		const { container, rerender } = render(
			<NavSidebar isOpen={false} brand="Open PDV">
				<span>groups</span>
			</NavSidebar>
		);

		expect(container.querySelector('aside')?.className).toContain('openpdv:-ml-56');

		rerender(
			<NavSidebar isOpen brand="Open PDV">
				<span>groups</span>
			</NavSidebar>
		);

		const className = container.querySelector('aside')?.className ?? '';
		expect(className).toContain('openpdv:ml-0');
		expect(className).not.toContain('openpdv:-ml-56');
	});

	it('renders the close control only when onClose is given', () => {
		const { rerender } = render(
			<NavSidebar isOpen brand="Open PDV">
				<span>groups</span>
			</NavSidebar>
		);

		expect(screen.queryByRole('button', { name: 'Close menu' })).toBeNull();

		const onClose = vi.fn();
		rerender(
			<NavSidebar isOpen brand="Open PDV" onClose={onClose}>
				<span>groups</span>
			</NavSidebar>
		);

		const close = screen.getByRole('button', { name: 'Close menu' });
		expect(close.className).toContain('openpdv:lg:hidden');

		fireEvent.click(close);
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('keeps the in-flow sidebar unchanged when overlay is not set', () => {
		const { container } = render(
			<NavSidebar isOpen brand="Open PDV">
				<span>groups</span>
			</NavSidebar>
		);

		expect(container.querySelector('aside')?.className).toBe(
			'openpdv:w-56 openpdv:shrink-0 openpdv:border-r openpdv:border-gray-200 openpdv:bg-gray-50 openpdv:flex openpdv:flex-col openpdv:transition-[margin] openpdv:duration-300 openpdv:ease-in-out openpdv:lg:ml-0 openpdv:ml-0'
		);
		expect(screen.queryByTestId('nav-backdrop')).toBeNull();
	});

	it('renders an overlay drawer with a backdrop that calls onClose', () => {
		const onClose = vi.fn();
		const { container, rerender } = render(
			<NavSidebar isOpen overlay onClose={onClose} brand="Open PDV">
				<span>groups</span>
			</NavSidebar>
		);

		const aside = container.querySelector('aside') as HTMLElement;
		expect(aside.className).toContain('openpdv:fixed');
		expect(aside.className).toContain('openpdv:lg:static');
		expect(aside.className).toContain('openpdv:z-[9992]');
		expect(aside.className).toContain('openpdv:lg:z-auto');
		expect(aside.className).not.toContain('openpdv:invisible');

		const backdrop = screen.getByTestId('nav-backdrop');
		expect(backdrop.tagName).toBe('DIV');
		expect(backdrop.getAttribute('aria-hidden')).toBe('true');
		expect(backdrop.className).toContain('openpdv:z-[9991]');
		expect(backdrop.className).toContain('openpdv:lg:hidden');
		// The × is the only accessible close control.
		expect(screen.getAllByRole('button', { name: 'Close menu' })).toHaveLength(1);
		fireEvent.click(backdrop);
		expect(onClose).toHaveBeenCalledTimes(1);

		rerender(
			<NavSidebar isOpen={false} overlay onClose={onClose} brand="Open PDV">
				<span>groups</span>
			</NavSidebar>
		);

		expect(screen.queryByTestId('nav-backdrop')).toBeNull();
		expect(container.querySelector('aside')?.className).toContain(
			'openpdv:invisible openpdv:lg:visible'
		);
	});
});
