export interface FooterProps {
	/** Heading before the links. Consumers should pass translated strings. */
	needHelpLabel?: string;
	/** Screen-reader hint after each new-tab link label. */
	opensNewTabLabel?: string;
}

const linkClassName =
	'wcpos:flex wcpos:items-center wcpos:gap-1 wcpos:text-gray-500 wcpos:hover:text-gray-900 wcpos:no-underline';
const groupClassName = 'wcpos:flex wcpos:flex-col wcpos:md:flex-row wcpos:gap-1 wcpos:lg:gap-4';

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
	needHelpLabel = 'Need help?',
	opensNewTabLabel = '(opens in new tab)',
}: FooterProps) {
	const newTabHint = <span className="wcpos:sr-only">{` ${opensNewTabLabel}`}</span>;

	return (
		<footer className="wcpos:border-t wcpos:border-gray-200 wcpos:shrink-0 wcpos:px-6 wcpos:py-2 wcpos:flex wcpos:flex-col wcpos:sm:flex-row wcpos:flex-wrap wcpos:items-start wcpos:gap-x-4 wcpos:gap-y-2 wcpos:text-xs">
			<span className="wcpos:font-semibold wcpos:text-gray-500">{needHelpLabel}</span>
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
