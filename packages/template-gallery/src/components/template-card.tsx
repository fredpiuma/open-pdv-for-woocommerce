import classnames from 'classnames';

import { Button, Card } from '@open-pdv/ui';

import { TemplateTags } from './template-tags';
import { getGalleryPreviewSrc } from '../preview-assets';
import { t } from '../translations';

import type { AnyTemplate, GalleryTemplate } from '../types';

interface BaseProps {
	onPreview: () => void;
}

interface GalleryCardProps extends BaseProps {
	template: GalleryTemplate;
	isGallery: true;
	onCustomize: () => void;
	onActivate?: never;
	onEdit?: never;
	isToggling?: never;
}

interface CustomCardProps extends BaseProps {
	template: AnyTemplate;
	isGallery: false;
	onActivate: () => void;
	onEdit: () => void;
	onCustomize?: never;
	isToggling?: boolean;
}

type TemplateCardProps = GalleryCardProps | CustomCardProps;

export function TemplateCard(props: TemplateCardProps) {
	const { template, isGallery, onPreview } = props;

	const name = template.title;
	const description = template.description;
	const isActive = !isGallery && 'status' in template && template.status === 'publish';
	const previewSrc = isGallery ? getGalleryPreviewSrc(template.key) : undefined;

	return (
		<Card active={isActive}>
			{/* Thumbnail area — flush to card edges */}
			<button
				type="button"
				onClick={onPreview}
				aria-label={t('common.preview')}
				className="openpdv:group openpdv:aspect-[4/3] openpdv:bg-gray-50 openpdv:flex openpdv:items-center openpdv:justify-center openpdv:cursor-pointer openpdv:border-0 openpdv:p-0 openpdv:overflow-hidden"
			>
				{previewSrc ? (
					<img
						src={previewSrc}
						alt=""
						loading="lazy"
						className="openpdv:w-full openpdv:h-full openpdv:object-cover openpdv:object-top openpdv:group-hover:object-bottom openpdv:transition-[object-position] openpdv:duration-[3000ms] openpdv:ease-linear openpdv:motion-reduce:transition-none openpdv:motion-reduce:duration-0"
					/>
				) : (
					<span className="openpdv:text-gray-400 openpdv:text-sm">{t('common.preview')}</span>
				)}
			</button>

			<Card.Body className="openpdv:flex openpdv:flex-col openpdv:gap-2 openpdv:p-3">
				<div className="openpdv:flex openpdv:items-start openpdv:justify-between openpdv:gap-2">
					<h3 className="openpdv:text-sm openpdv:font-medium openpdv:text-gray-900 openpdv:m-0 openpdv:leading-tight">
						{name}
					</h3>
					{!isGallery && (
						<button
							type="button"
							onClick={props.onActivate}
							disabled={props.isToggling}
							aria-disabled={props.isToggling}
							aria-label={isActive ? t('card.deactivate_template') : t('card.activate_template')}
							aria-pressed={isActive}
							title={isActive ? t('card.deactivate') : t('card.activate')}
							className={classnames(
								'openpdv:w-3 openpdv:h-3 openpdv:rounded-full openpdv:border-2 openpdv:shrink-0 openpdv:mt-0.5 openpdv:cursor-pointer openpdv:p-0',
								isActive
									? 'openpdv:bg-green-500 openpdv:border-green-500'
									: 'openpdv:bg-white openpdv:border-gray-300'
							)}
						/>
					)}
				</div>

				{description && (
					<p className="openpdv:text-xs openpdv:text-gray-500 openpdv:m-0">{description}</p>
				)}

				{/* Tags */}
				<TemplateTags template={template} />
			</Card.Body>

			<Card.Footer
				className={classnames(
					'openpdv:flex openpdv:items-center openpdv:gap-3',
					isGallery && 'openpdv:justify-between'
				)}
			>
				<button
					type="button"
					onClick={onPreview}
					className="openpdv:text-xs openpdv:text-wp-admin-theme-color openpdv:hover:underline openpdv:bg-transparent openpdv:border-0 openpdv:p-0 openpdv:cursor-pointer"
				>
					{t('common.preview')}
				</button>
				{isGallery ? (
					<Button
						variant="primary"
						onClick={props.onCustomize}
						className="openpdv:max-w-full openpdv:min-w-0 openpdv:overflow-hidden openpdv:whitespace-nowrap"
					>
						<span className="openpdv:block openpdv:max-w-full openpdv:truncate">
							{t('common.use_template')}
						</span>
					</Button>
				) : (
					<button
						type="button"
						onClick={props.onEdit}
						className="openpdv:text-xs openpdv:text-wp-admin-theme-color openpdv:hover:underline openpdv:bg-transparent openpdv:border-0 openpdv:p-0 openpdv:cursor-pointer"
					>
						{t('common.edit')}
					</button>
				)}
			</Card.Footer>
		</Card>
	);
}
