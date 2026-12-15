import * as React from 'react';

import { Outlet, useSearch } from '@tanstack/react-router';
import { ErrorBoundary } from 'react-error-boundary';

import { GalleryGridSkeleton } from '../components/skeleton';
import { TypeTabs } from '../components/type-tabs';
import { getErrorMessage } from '../get-error-message';
import { t } from '../translations';

function ErrorFallback({
	error,
	resetErrorBoundary,
}: {
	error: unknown;
	resetErrorBoundary: () => void;
}) {
	const errorMessage = getErrorMessage(error);

	return (
		<div className="openpdv:p-6 openpdv:text-center">
			<p className="openpdv:text-red-600 openpdv:mb-2">{t('layout.error')}</p>
			<p className="openpdv:text-sm openpdv:text-gray-500 openpdv:mb-4">{errorMessage}</p>
			<button
				type="button"
				onClick={resetErrorBoundary}
				className="openpdv:px-4 openpdv:py-2 openpdv:text-sm openpdv:bg-wp-admin-theme-color openpdv:text-white openpdv:border-0 openpdv:rounded openpdv:cursor-pointer"
			>
				{t('layout.try_again')}
			</button>
		</div>
	);
}

export function GalleryLayout() {
	const { type } = useSearch({ from: '/' });
	return (
		<div className="openpdv:max-w-7xl">
			<TypeTabs activeType={type} />

			<div className="openpdv:mb-6">
				<h1 className="openpdv:text-2xl openpdv:font-semibold openpdv:text-gray-900 openpdv:m-0">
					{t(
						type === 'report'
							? 'layout.report_title'
							: type === 'closure'
								? 'layout.closure_title'
								: type === 'display'
									? 'layout.display_title'
									: 'layout.title'
					)}
				</h1>
				<p className="openpdv:text-sm openpdv:text-gray-500 openpdv:mt-2">
					{t(
						type === 'report'
							? 'layout.report_description'
							: type === 'closure'
								? 'layout.closure_description'
								: type === 'display'
									? 'layout.display_description'
									: 'layout.description'
					)}
				</p>
			</div>

			<ErrorBoundary FallbackComponent={ErrorFallback}>
				<React.Suspense fallback={<GalleryGridSkeleton />}>
					<Outlet />
				</React.Suspense>
			</ErrorBoundary>
		</div>
	);
}
