import * as React from 'react';

import classNames from 'classnames';

export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarRing = 'none' | 'brand';
export type AvatarStatus = 'none' | 'active';

export interface AvatarProps {
	/** The person's name. Used for alt text and initials fallback. */
	name: string;
	/** Optional image URL. Falls back to initials if missing or fails to load. */
	src?: string;
	/** Visual size (sm=32px, md=40px, lg=48px). */
	size?: AvatarSize;
	/** Optional theme-color ring (e.g. for selected/"you" state). */
	ring?: AvatarRing;
	/** Optional status indicator overlay. */
	status?: AvatarStatus;
	/** Accessible label for the status indicator, when status != "none". */
	statusLabel?: string;
	className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
	sm: 'openpdv:w-8 openpdv:h-8 openpdv:text-xs',
	md: 'openpdv:w-10 openpdv:h-10 openpdv:text-sm',
	lg: 'openpdv:w-12 openpdv:h-12 openpdv:text-base',
};

const STATUS_DOT_SIZE: Record<AvatarSize, string> = {
	sm: 'openpdv:w-2.5 openpdv:h-2.5',
	md: 'openpdv:w-3 openpdv:h-3',
	lg: 'openpdv:w-3.5 openpdv:h-3.5',
};

const RING_CLASSES: Record<AvatarRing, string> = {
	none: 'openpdv:ring-1 openpdv:ring-gray-200',
	brand: 'openpdv:ring-2 openpdv:ring-wp-admin-theme-color',
};

/**
 * Derive up-to-two-letter initials from a name. Uses first letter of the first
 * word plus first letter of the last word; single-word names use just the first
 * letter. Returns "?" for empty input.
 */
export function getInitials(name: string): string {
	const trimmed = (name || '').trim();
	if (!trimmed) return '?';
	const parts = trimmed.split(/\s+/);
	if (parts.length === 1) {
		return parts[0].charAt(0).toUpperCase();
	}
	const first = parts[0].charAt(0);
	const last = parts[parts.length - 1].charAt(0);
	return (first + last).toUpperCase();
}

export function Avatar({
	name,
	src,
	size = 'md',
	ring = 'none',
	status = 'none',
	statusLabel,
	className,
}: AvatarProps) {
	const [hasError, setHasError] = React.useState(false);
	const showImage = Boolean(src) && !hasError;
	const fallbackLabel = name.trim() || 'Avatar';

	// Reset error state if the src changes to a new URL.
	React.useEffect(() => {
		setHasError(false);
	}, [src]);

	return (
		<span className={classNames('openpdv:relative openpdv:inline-flex openpdv:shrink-0', className)}>
			<span
				className={classNames(
					'openpdv:inline-flex openpdv:items-center openpdv:justify-center',
					'openpdv:rounded-full openpdv:overflow-hidden openpdv:select-none',
					'openpdv:bg-gray-100 openpdv:text-gray-700 openpdv:font-semibold',
					SIZE_CLASSES[size],
					RING_CLASSES[ring]
				)}
				role={showImage ? undefined : 'img'}
				aria-label={showImage ? undefined : fallbackLabel}
			>
				{showImage ? (
					<img
						src={src}
						alt={name}
						className="openpdv:w-full openpdv:h-full openpdv:object-cover"
						onError={() => setHasError(true)}
					/>
				) : (
					<span aria-hidden="true">{getInitials(name)}</span>
				)}
			</span>
			{status === 'active' && (
				<span
					className={classNames(
						'openpdv:absolute openpdv:-bottom-0.5 openpdv:-right-0.5',
						'openpdv:rounded-full openpdv:bg-green-500 openpdv:ring-2 openpdv:ring-white',
						STATUS_DOT_SIZE[size]
					)}
					role="status"
					aria-label={statusLabel || 'Active now'}
					title={statusLabel || 'Active now'}
				/>
			)}
		</span>
	);
}
