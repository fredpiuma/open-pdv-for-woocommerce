export interface FooterProps {
	/** Heading before the links. Consumers should pass translated strings. */
	needHelpLabel?: string;
	/** Screen-reader hint after each new-tab link label. */
	opensNewTabLabel?: string;
}

const linkClassName =
	'openpdv:flex openpdv:items-center openpdv:gap-1 openpdv:text-gray-500 openpdv:hover:text-gray-900 openpdv:no-underline';
const groupClassName = 'openpdv:flex openpdv:flex-col openpdv:md:flex-row openpdv:gap-1 openpdv:lg:gap-4';

/** Contact channels of the author. Plain links: nothing is loaded from them. */
export const CONTACT_LINKS = [
	{ label: 'WhatsApp', href: 'https://wa.me/5511914636944' },
	{ label: 'contato@fredericodecastro.com.br', href: 'mailto:contato@fredericodecastro.com.br' },
	{ label: 'Site', href: 'https://www.fredericodecastro.com.br/links/' },
	{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/fredericodecastro/' },
	{ label: 'Telegram', href: 'https://t.me/fredericomdecastro' },
];

/**
 * The "Need help?" footer shared by the admin apps: the author's contact
 * channels. DOM strings come in as props with English defaults; consumers
 * should pass translated strings.
 */
export function Footer({
	needHelpLabel = 'Precisa de uma solução sob medida para a sua loja?',
	opensNewTabLabel = '(opens in new tab)',
}: FooterProps) {
	const newTabHint = <span className="openpdv:sr-only">{` ${opensNewTabLabel}`}</span>;

	return (
		<footer className="openpdv:border-t openpdv:border-gray-200 openpdv:shrink-0 openpdv:px-6 openpdv:py-2 openpdv:flex openpdv:flex-col openpdv:sm:flex-row openpdv:flex-wrap openpdv:items-start openpdv:gap-x-4 openpdv:gap-y-2 openpdv:text-xs">
			<span className="openpdv:font-semibold openpdv:text-gray-500">{needHelpLabel}</span>
			<span className="openpdv:text-gray-500">Frederico de Castro · Senior Web Developer &amp; Software Architect</span>
			<div className={groupClassName}>
				{CONTACT_LINKS.map((link) => (
					<a
						key={link.href}
						href={link.href}
						target="_blank"
						rel="noreferrer"
						className={linkClassName}
					>
						{link.label}
						{newTabHint}
					</a>
				))}
			</div>
		</footer>
	);
}
