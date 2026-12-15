import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from 'react-error-boundary';

import { SnackbarProvider } from '@open-pdv/ui';

import { getErrorMessage } from './get-error-message';
import { queryClient } from './query-client';
import { router } from './router';

import './index.css';

function Root() {
	return (
		<ErrorBoundary
			fallbackRender={({ error }) => (
				<div className="openpdv:p-6 openpdv:text-red-600">
					<h2>Template Gallery failed to load</h2>
					<pre>{getErrorMessage(error)}</pre>
				</div>
			)}
		>
			<QueryClientProvider client={queryClient}>
				<SnackbarProvider boundsElement={document.getElementById('wpcontent')}>
					<RouterProvider router={router} />
				</SnackbarProvider>
			</QueryClientProvider>
		</ErrorBoundary>
	);
}

const el = document.getElementById('open-pdv-template-gallery');
if (el) {
	el.classList.add('template-gallery-root');
	createRoot(el).render(<Root />);
}
