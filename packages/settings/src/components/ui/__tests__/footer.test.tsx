import * as React from 'react';

import { render, screen } from '@testing-library/react';

import { Footer } from '@open-pdv/ui';

describe('Footer', () => {
	it('renders the author contact links and no third-party host', () => {
		const { container } = render(<Footer />);

		expect(screen.getByText('Precisa de uma solução sob medida para a sua loja?')).toBeTruthy();
		const links = Array.from(container.querySelectorAll('a')).map((a) => a.getAttribute('href'));
		expect(links).toEqual([
			'https://wa.me/5511914636944',
			'mailto:contato@fredericodecastro.com.br',
			'https://www.fredericodecastro.com.br/links/',
			'https://www.linkedin.com/in/fredericodecastro/',
			'https://t.me/fredericomdecastro',
		]);
		expect(container.querySelector('img')).toBeNull();
	});

	it('uses the label props', () => {
		render(<Footer needHelpLabel="Precisa de ajuda?" />);

		expect(screen.getByText('Precisa de ajuda?')).toBeTruthy();
	});
});
