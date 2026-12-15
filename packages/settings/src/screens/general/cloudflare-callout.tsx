import * as React from 'react';

import { Callout } from '@open-pdv/ui';

import { t } from '../../translations';

export function CloudflareCallout() {
	const cloudflare = window.openpdv?.settings?.environment?.cloudflare;
	if (cloudflare?.proxied !== true) {
		return null;
	}

	return (
		<div data-testid="cloudflare-callout" className="openpdv:mb-4">
			<Callout status="info" title={t('cloudflare.title', 'Your store is behind Cloudflare')}>
				<p>
					{t(
						'cloudflare.body',
						"Cloudflare's security checks (Bot Fight Mode, Under Attack Mode and WAF challenges) can stop the Open PDV app from reaching your store's REST API. If the app reports \"This store's hosting setup is blocking the app\" (HOST121) or opens a security-check window, the fix is in your Cloudflare dashboard: a WAF Skip rule for /wp-json/, or turning off Bot Fight Mode, which no rule can bypass."
					)}
				</p>
				{cloudflare.plugin_active === true && (
					<p>
						{t(
							'cloudflare.plugin_note',
							'The Cloudflare WordPress plugin does not manage these rules. They live in the Cloudflare dashboard.'
						)}
					</p>
				)}
			</Callout>
		</div>
	);
}
