import { Skeleton } from '@open-pdv/ui';

export { Skeleton };

export const GALLERY_GRID_WRAPPER_CLASS = 'openpdv:@container openpdv:flex-1 openpdv:min-w-0';
export const GALLERY_GRID_CLASS =
	'openpdv:grid openpdv:grid-cols-1 openpdv:@min-[400px]:grid-cols-2 openpdv:@min-[680px]:grid-cols-3 openpdv:@min-[920px]:grid-cols-4 openpdv:gap-4';

/**
 * Skeleton for the gallery grid page: templates table + card grid.
 */
export function GalleryGridSkeleton() {
	return (
		<div className="openpdv:flex openpdv:flex-col openpdv:gap-6" role="status" aria-label="Loading">
			{/* Your Templates section */}
			<section>
				<div className="openpdv:flex openpdv:items-center openpdv:gap-3 openpdv:mb-3">
					<Skeleton className="openpdv:h-5" width="140px" />
					<Skeleton className="openpdv:h-7 openpdv:rounded" width="80px" />
				</div>
				{/* Table skeleton */}
				<div className="openpdv:border openpdv:border-gray-200 openpdv:rounded-lg openpdv:overflow-hidden">
					{/* Header row */}
					<div className="openpdv:flex openpdv:items-center openpdv:gap-4 openpdv:px-4 openpdv:py-2.5 openpdv:bg-gray-50 openpdv:border-b openpdv:border-gray-200">
						<Skeleton className="openpdv:h-3 openpdv:w-6" />
						<Skeleton className="openpdv:h-3 openpdv:flex-1" width="20%" />
						<Skeleton className="openpdv:h-3" width="70px" />
						<Skeleton className="openpdv:h-3" width="60px" />
						<Skeleton className="openpdv:h-3" width="70px" />
						<Skeleton className="openpdv:h-3" width="50px" />
						<Skeleton className="openpdv:h-3" width="50px" />
						<Skeleton className="openpdv:h-3" width="70px" />
					</div>
					{/* Data rows */}
					{Array.from({ length: 3 }).map((_, i) => (
						<div
							key={i}
							className="openpdv:flex openpdv:items-center openpdv:gap-4 openpdv:px-4 openpdv:py-3 openpdv:border-b openpdv:border-gray-100 openpdv:last:border-b-0"
						>
							<Skeleton className="openpdv:h-4 openpdv:w-6" />
							<Skeleton className="openpdv:h-4 openpdv:flex-1" width={`${40 + ((i * 15) % 30)}%`} />
							<Skeleton className="openpdv:h-5 openpdv:rounded-full" width="70px" />
							<Skeleton className="openpdv:h-5 openpdv:rounded-full" width="60px" />
							<Skeleton className="openpdv:h-5 openpdv:rounded-full" width="70px" />
							<Skeleton className="openpdv:h-5 openpdv:rounded-full" width="50px" />
							<Skeleton className="openpdv:h-5 openpdv:w-9 openpdv:rounded-full" />
							<Skeleton className="openpdv:h-7 openpdv:rounded" width="70px" />
						</div>
					))}
				</div>
			</section>

			{/* Template Gallery section */}
			<section>
				<Skeleton className="openpdv:h-5 openpdv:mb-1" width="160px" />
				<Skeleton className="openpdv:h-3 openpdv:mb-3" width="300px" />
				<div className="openpdv:flex openpdv:gap-6">
					{/* Filter sidebar skeleton */}
					<div className="openpdv:w-48 openpdv:shrink-0 openpdv:space-y-4">
						<Skeleton className="openpdv:h-9 openpdv:w-full openpdv:rounded-md" />
						<div className="openpdv:space-y-2">
							<Skeleton className="openpdv:h-4" width="80px" />
							{Array.from({ length: 4 }).map((_, i) => (
								<div key={i} className="openpdv:flex openpdv:items-center openpdv:gap-2">
									<Skeleton className="openpdv:h-4 openpdv:w-4 openpdv:rounded openpdv:shrink-0" />
									<Skeleton className="openpdv:h-3" width={`${60 + ((i * 20) % 40)}%`} />
								</div>
							))}
						</div>
					</div>
					{/* Card grid skeleton */}
					<div className={GALLERY_GRID_WRAPPER_CLASS}>
						<div className={GALLERY_GRID_CLASS}>
							{Array.from({ length: 6 }).map((_, i) => (
								<div
									key={i}
									className="openpdv:border openpdv:border-gray-200 openpdv:rounded-lg openpdv:overflow-hidden"
								>
									<Skeleton className="openpdv:aspect-[4/3] openpdv:w-full openpdv:rounded-none" />
									<div className="openpdv:p-3 openpdv:space-y-2">
										<Skeleton className="openpdv:h-4" width="70%" />
										<Skeleton className="openpdv:h-3" width="90%" />
										<Skeleton className="openpdv:h-3" width="60%" />
										<div className="openpdv:flex openpdv:gap-1 openpdv:pt-1">
											<Skeleton className="openpdv:h-5 openpdv:rounded-full" width="50px" />
											<Skeleton className="openpdv:h-5 openpdv:rounded-full" width="60px" />
										</div>
									</div>
								</div>
							))}
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}
