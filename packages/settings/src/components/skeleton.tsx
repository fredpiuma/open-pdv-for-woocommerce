import { Skeleton } from '@open-pdv/ui';

import { t } from '../translations';

export { Skeleton };

/**
 * A skeleton that mimics a FormSection with several FormRow items.
 */
export function FormSkeleton({ rows = 5 }: { rows?: number }) {
	return (
		<div className="openpdv:pb-4 openpdv:mb-4" role="status" aria-label={t('common.loading')}>
			<div className="openpdv:space-y-0">
				{Array.from({ length: rows }).map((_, i) => (
					<div
						key={i}
						className="openpdv:flex openpdv:flex-col openpdv:sm:flex-row openpdv:sm:items-center openpdv:gap-1 openpdv:sm:gap-3 openpdv:py-2.5"
					>
						{/* Label area — some rows have labels, some don't */}
						{i % 2 === 0 && (
							<div className="openpdv:sm:w-[30%] openpdv:sm:max-w-[200px] openpdv:shrink-0">
								<Skeleton className="openpdv:h-4" width={`${60 + ((i * 17) % 40)}%`} />
							</div>
						)}
						{/* Control area */}
						<div className="openpdv:flex-1 openpdv:min-w-0">
							<Skeleton
								className="openpdv:h-5"
								width={i % 2 === 0 ? '200px' : `${40 + ((i * 23) % 30)}%`}
							/>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}

/**
 * Skeleton for card grid layouts (extensions page).
 */
export function CardGridSkeleton({ cards = 4 }: { cards?: number }) {
	return (
		<div role="status" aria-label={t('common.loading')}>
			{/* Search bar skeleton */}
			<div className="openpdv:mb-4">
				<Skeleton className="openpdv:h-9 openpdv:w-full openpdv:rounded-md" />
			</div>
			{/* Category tabs skeleton */}
			<div className="openpdv:flex openpdv:gap-2 openpdv:mb-6">
				{Array.from({ length: 3 }).map((_, i) => (
					<Skeleton key={i} className="openpdv:h-7 openpdv:rounded-full" width={`${60 + i * 20}px`} />
				))}
			</div>
			{/* Card grid skeleton */}
			<div className="openpdv:grid openpdv:grid-cols-1 openpdv:sm:grid-cols-2 openpdv:gap-4">
				{Array.from({ length: cards }).map((_, i) => (
					<div
						key={i}
						className="openpdv:border openpdv:border-gray-200 openpdv:rounded-lg openpdv:p-4 openpdv:space-y-3"
					>
						<div className="openpdv:flex openpdv:items-center openpdv:gap-3">
							<Skeleton className="openpdv:h-10 openpdv:w-10 openpdv:rounded-lg openpdv:shrink-0" />
							<div className="openpdv:flex-1 openpdv:space-y-2">
								<Skeleton className="openpdv:h-4" width="60%" />
								<Skeleton className="openpdv:h-3" width="40%" />
							</div>
						</div>
						<Skeleton className="openpdv:h-3" width="90%" />
						<Skeleton className="openpdv:h-3" width="70%" />
					</div>
				))}
			</div>
		</div>
	);
}

/**
 * Skeleton for table/list layouts (logs, sessions).
 */
export function ListSkeleton({ rows = 8 }: { rows?: number }) {
	return (
		<div role="status" aria-label={t('common.loading')}>
			{/* Filter bar */}
			<div className="openpdv:flex openpdv:gap-2 openpdv:mb-4">
				{Array.from({ length: 3 }).map((_, i) => (
					<Skeleton key={i} className="openpdv:h-7 openpdv:rounded-full" width={`${50 + i * 15}px`} />
				))}
			</div>
			{/* List items */}
			<div className="openpdv:space-y-1">
				{Array.from({ length: rows }).map((_, i) => (
					<div
						key={i}
						className="openpdv:flex openpdv:items-center openpdv:gap-3 openpdv:border openpdv:border-gray-200 openpdv:rounded-md openpdv:px-3 openpdv:py-2"
					>
						<Skeleton className="openpdv:h-5 openpdv:rounded openpdv:shrink-0" width="55px" />
						<Skeleton className="openpdv:h-3 openpdv:shrink-0" width="130px" />
						<Skeleton className="openpdv:h-3 openpdv:flex-1" width={`${50 + ((i * 19) % 40)}%`} />
					</div>
				))}
			</div>
		</div>
	);
}

/**
 * Skeleton for the access page (sidebar list + capability checkboxes).
 */
export function AccessSkeleton() {
	return (
		<div role="status" aria-label={t('common.loading')}>
			<div className="openpdv:p-4">
				<Skeleton className="openpdv:h-10 openpdv:w-full openpdv:rounded-md" />
			</div>
			<div className="openpdv:sm:grid openpdv:sm:grid-cols-3 openpdv:sm:gap-4 openpdv:p-4 openpdv:pt-0">
				{/* Role list */}
				<div>
					<div className="openpdv:space-y-1">
						{Array.from({ length: 5 }).map((_, i) => (
							<Skeleton key={i} className="openpdv:h-9 openpdv:rounded" />
						))}
					</div>
				</div>
				{/* Capability checkboxes */}
				<div>
					<Skeleton className="openpdv:h-5 openpdv:mb-3" width="80px" />
					<div className="openpdv:space-y-2">
						{Array.from({ length: 6 }).map((_, i) => (
							<div key={i} className="openpdv:flex openpdv:items-center openpdv:gap-2">
								<Skeleton className="openpdv:h-4 openpdv:w-4 openpdv:rounded openpdv:shrink-0" />
								<Skeleton className="openpdv:h-3" width={`${60 + ((i * 17) % 30)}%`} />
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}

/**
 * Skeleton for sessions page (master/detail layout).
 */
export function SessionsSkeleton() {
	return (
		<div className="openpdv:p-4" role="status" aria-label={t('common.loading')}>
			<Skeleton className="openpdv:h-10 openpdv:w-full openpdv:rounded-md openpdv:mb-3" />
			<div className="openpdv:grid openpdv:grid-cols-[minmax(0,18rem)_1fr] openpdv:gap-4">
				<div className="openpdv:space-y-2 openpdv:border-r openpdv:border-gray-200 openpdv:pr-4">
					<Skeleton className="openpdv:h-8 openpdv:w-full openpdv:rounded-md" />
					{Array.from({ length: 4 }).map((_, i) => (
						<div
							key={i}
							className="openpdv:flex openpdv:items-center openpdv:gap-3 openpdv:px-3 openpdv:py-2"
						>
							<Skeleton className="openpdv:h-10 openpdv:w-10 openpdv:shrink-0 openpdv:rounded-full" />
							<div className="openpdv:flex-1 openpdv:space-y-1">
								<Skeleton className="openpdv:h-4" width="60%" />
								<Skeleton className="openpdv:h-3" width="40%" />
							</div>
							<Skeleton className="openpdv:h-5 openpdv:w-6 openpdv:rounded-full" />
						</div>
					))}
				</div>
				<div className="openpdv:space-y-3">
					<div className="openpdv:flex openpdv:items-center openpdv:gap-3 openpdv:border-b openpdv:border-gray-200 openpdv:pb-3">
						<Skeleton className="openpdv:h-12 openpdv:w-12 openpdv:shrink-0 openpdv:rounded-full" />
						<div className="openpdv:flex-1 openpdv:space-y-1">
							<Skeleton className="openpdv:h-5" width="40%" />
							<Skeleton className="openpdv:h-3" width="30%" />
						</div>
						<Skeleton className="openpdv:h-8 openpdv:rounded" width="120px" />
					</div>
					{Array.from({ length: 3 }).map((_, i) => (
						<div
							key={i}
							className="openpdv:flex openpdv:items-start openpdv:gap-3 openpdv:rounded-md openpdv:border openpdv:border-gray-200 openpdv:p-3"
						>
							<Skeleton className="openpdv:h-10 openpdv:w-10 openpdv:shrink-0 openpdv:rounded-md" />
							<div className="openpdv:flex-1 openpdv:space-y-1">
								<Skeleton className="openpdv:h-4" width="50%" />
								<Skeleton className="openpdv:h-3" width="70%" />
								<Skeleton className="openpdv:h-8 openpdv:rounded openpdv:mt-2" width="100%" />
							</div>
							<Skeleton className="openpdv:h-7 openpdv:rounded" width="80px" />
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
