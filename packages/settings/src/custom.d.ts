/// <reference path="./svg.d.ts" />
/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

declare global {
	interface Open_PdvSettings {
		currencySymbol?: string;
		currencyDecimals?: number;
		getComponent?: (key: string) => import('react').ComponentType | undefined;
		environment?: {
			cloudflare?: { proxied: boolean; plugin_active: boolean };
			order_storage?: { hpos: boolean; settings_url: string };
		};
		barcodes?: string[];
		order_statuses?: Record<string, string>;
		countries?: Record<string, string>;
		storeCountry?: string;
		unreadLogCounts?: Record<string, number>;
		currentUserId?: number;
		cloudPrintStoreOptions?: { id: number; name: string }[];
	}

	/** Merges with the `Open_PdvGlobal` declared by `@open-pdv/i18n`. */
	interface Open_PdvGlobal {
		settings?: Open_PdvSettings;
		[key: string]: unknown;
	}

	interface Window {
		openpdv?: Open_PdvGlobal;
		wpApiSettings?: { root?: string; nonce?: string };
	}
}

export {};
