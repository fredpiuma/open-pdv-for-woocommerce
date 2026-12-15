import * as React from 'react';

import {
	draggable,
	dropTargetForElements,
	monitorForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import {
	attachClosestEdge,
	extractClosestEdge,
} from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import { reorderWithEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/util/reorder-with-edge';
import classnames from 'classnames';

import { Toggle } from '@open-pdv/ui';

import { t } from '../translations';

import type { AnyTemplate, Template, VirtualTemplate } from '../types';
import type { Edge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';

function isThermal(template: AnyTemplate): boolean {
	return (
		template.engine === 'thermal' ||
		template.output_type === 'escpos' ||
		template.output_type === 'thermal'
	);
}

function isOffline(template: AnyTemplate): boolean {
	return (
		template.engine === 'logicless' || template.engine === 'thermal' || template.offline_capable
	);
}

/**
 * The bundled original of an installed template has moved on AND the merchant has edited their
 * copy, so it can only be offered — never replaced. An unedited copy is updated in place on
 * upgrade and never reaches the UI at all, which is what keeps this from becoming a badge every
 * merchant learns to ignore.
 */
function pendingUpdate(template: AnyTemplate): Template['gallery_update'] {
	const update = (template as Template).gallery_update;

	return update && update.status === 'outdated-edited' ? update : null;
}

function getPrintMethod(template: AnyTemplate): string {
	return isThermal(template) ? t('table.receipt_printer') : t('table.browser');
}

function getPaperSize(template: AnyTemplate): string {
	if (!isThermal(template)) return '\u2014';
	const pw = 'paper_width' in template ? template.paper_width : null;
	return pw || '\u2014';
}

function getAvailability(template: AnyTemplate): string {
	return isOffline(template) ? t('table.offline') : t('table.server');
}

function formatCategory(slug: string | undefined): string {
	if (!slug) return '\u2014';
	const fallback = slug
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');
	return t(`category.${slug}`, { defaultValue: fallback });
}

export function isTemplateEnabled(template: AnyTemplate): boolean {
	if (template.is_virtual) {
		return !('is_disabled' in template && (template as VirtualTemplate).is_disabled);
	}
	return (template as Template).status === 'publish';
}

interface DraggableRowProps {
	type: 'receipt' | 'display' | 'closure' | 'report';
	onSetActive: (id: number | string) => void;
	settingActiveId?: number | string | null;
	template: AnyTemplate;
	index: number;
	onPreview: (id: number | string) => void;
	onToggle: (id: number | string) => void;
	onDelete: (id: number) => void;
	isToggling: boolean;
	isDeleting: boolean;
	/** Install the current bundled version alongside the merchant's edited copy. */
	onInstallNewVersion?: (galleryKey: string) => void;
	isInstallingNewVersion?: boolean;
	isFirst: boolean;
	isLast: boolean;
	/** Swap this row with its neighbour: -1 moves it up, 1 moves it down. */
	onMove: (direction: -1 | 1) => void;
}

function DraggableRow({
	type,
	onSetActive,
	settingActiveId,
	template,
	index,
	onPreview,
	onToggle,
	onDelete,
	isToggling,
	isDeleting,
	onInstallNewVersion,
	isInstallingNewVersion,
	isFirst,
	isLast,
	onMove,
}: DraggableRowProps) {
	const rowRef = React.useRef<HTMLTableRowElement>(null);
	const handleRef = React.useRef<HTMLTableCellElement>(null);
	const [isDragging, setIsDragging] = React.useState(false);
	const [closestEdge, setClosestEdge] = React.useState<Edge | null>(null);

	const adminUrl =
		(window as any).openpdv?.templateGallery?.adminUrl ?? `${window.location.origin}/wp-admin`;
	const isVirtual = template.is_virtual;
	const editUrl = !isVirtual ? `${adminUrl}/post.php?post=${template.id}&action=edit` : null;
	const canDelete = !isVirtual;
	const enabled = isTemplateEnabled(template);
	const update = pendingUpdate(template);

	React.useEffect(() => {
		const row = rowRef.current;
		const handle = handleRef.current;
		if (!row || !handle) return;

		const cleanupDrag = draggable({
			element: row,
			dragHandle: handle,
			getInitialData: () => ({ id: template.id, index }),
			onDragStart: () => setIsDragging(true),
			onDrop: () => setIsDragging(false),
		});

		const cleanupDrop = dropTargetForElements({
			element: row,
			getData: ({ input, element }) => {
				return attachClosestEdge(
					{ id: template.id, index },
					{ element, input, allowedEdges: ['top', 'bottom'] }
				);
			},
			onDragEnter: ({ self }) => setClosestEdge(extractClosestEdge(self.data)),
			onDrag: ({ self }) => setClosestEdge(extractClosestEdge(self.data)),
			onDragLeave: () => setClosestEdge(null),
			onDrop: () => setClosestEdge(null),
		});

		return () => {
			cleanupDrag();
			cleanupDrop();
		};
	}, [template.id, index]);

	return (
		<tr
			ref={rowRef}
			className={classnames(
				'openpdv:relative openpdv:border-b openpdv:border-gray-100',
				isDragging && 'openpdv:opacity-50',
				!enabled && 'openpdv:opacity-60'
			)}
		>
			<td
				ref={handleRef}
				className="openpdv:px-3 openpdv:py-2 openpdv:text-gray-400 openpdv:text-center openpdv:w-8 openpdv:relative openpdv:overflow-visible openpdv:cursor-grab"
			>
				{closestEdge && (
					<div
						className={classnames(
							'openpdv:pointer-events-none openpdv:absolute openpdv:left-0 openpdv:h-0.5 openpdv:bg-wp-admin-theme-color openpdv:z-10',
							closestEdge === 'top' ? 'openpdv:-top-px' : 'openpdv:-bottom-px'
						)}
						style={{ width: 'calc(var(--table-width, 100%) + 1px)' }}
					/>
				)}
				&#8801;
			</td>
			<td className="openpdv:px-3 openpdv:py-2">
				<div className="openpdv:flex openpdv:items-center openpdv:gap-2">
					<span className="openpdv:text-sm openpdv:font-medium openpdv:text-gray-900">
						{template.title}
					</span>
					{update && (
						<span
							title={t('table.update_available_title', {
								installed: String(update.installed_version),
								latest: String(update.latest_version),
								name: template.title,
							})}
							className="openpdv:text-xs openpdv:text-amber-800 openpdv:bg-amber-100 openpdv:rounded openpdv:px-1.5 openpdv:py-0.5 openpdv:whitespace-nowrap"
						>
							{t('table.update_available')}
						</span>
					)}
				</div>
			</td>
			<td className="openpdv:px-3 openpdv:py-2 openpdv:text-sm openpdv:text-gray-600">
				{formatCategory(template.category)}
			</td>
			{type === 'display' ? (
				<td className="openpdv:px-3 openpdv:py-2 openpdv:text-center">
					<input
						type="radio"
						name="open-pdv-live-display"
						checked={template.is_active}
						disabled={!enabled || settingActiveId != null}
						aria-label={t('table.set_live')}
						onChange={() => onSetActive(template.id)}
					/>
				</td>
			) : (
				<>
					<td className="openpdv:px-3 openpdv:py-2 openpdv:text-sm openpdv:text-gray-600">
						{getPrintMethod(template)}
					</td>
					<td className="openpdv:px-3 openpdv:py-2 openpdv:text-sm openpdv:text-gray-600">
						{getPaperSize(template)}
					</td>
					<td className="openpdv:px-3 openpdv:py-2 openpdv:text-sm openpdv:text-gray-600">
						{getAvailability(template)}
					</td>
				</>
			)}
			<td className="openpdv:px-3 openpdv:py-2 openpdv:text-center">
				<Toggle
					checked={enabled}
					onChange={() => onToggle(template.id)}
					disabled={isToggling}
					aria-label={enabled ? t('table.deactivate_template') : t('table.activate_template')}
					className="openpdv:justify-center"
				/>
			</td>
			<td className="openpdv:px-3 openpdv:py-2">
				<div className="openpdv:flex openpdv:gap-3 openpdv:items-center">
					<button
						type="button"
						data-move="up"
						data-template-id={template.id}
						onClick={() => onMove(-1)}
						disabled={isFirst}
						aria-label={t('table.move_up', { title: template.title })}
						className="openpdv:text-xs openpdv:text-wp-admin-theme-color openpdv:bg-transparent openpdv:border-0 openpdv:p-0 openpdv:cursor-pointer openpdv:disabled:opacity-50 openpdv:disabled:cursor-not-allowed"
					>
						<span aria-hidden="true">&#8593;</span>
					</button>
					<button
						type="button"
						data-move="down"
						data-template-id={template.id}
						onClick={() => onMove(1)}
						disabled={isLast}
						aria-label={t('table.move_down', { title: template.title })}
						className="openpdv:text-xs openpdv:text-wp-admin-theme-color openpdv:bg-transparent openpdv:border-0 openpdv:p-0 openpdv:cursor-pointer openpdv:disabled:opacity-50 openpdv:disabled:cursor-not-allowed"
					>
						<span aria-hidden="true">&#8595;</span>
					</button>
					<button
						type="button"
						onClick={() => onPreview(template.id)}
						className="openpdv:text-xs openpdv:text-wp-admin-theme-color openpdv:hover:underline openpdv:bg-transparent openpdv:border-0 openpdv:p-0 openpdv:cursor-pointer"
					>
						{t('common.preview')}
					</button>
					{editUrl && (
						<a
							href={editUrl}
							className="openpdv:text-xs openpdv:text-wp-admin-theme-color openpdv:hover:underline openpdv:no-underline"
						>
							{t('common.edit')}
						</a>
					)}
					{update && onInstallNewVersion && (template as Template).gallery_key && (
						<button
							type="button"
							onClick={() => onInstallNewVersion((template as Template).gallery_key as string)}
							disabled={isInstallingNewVersion}
							className="openpdv:text-xs openpdv:text-wp-admin-theme-color openpdv:hover:underline openpdv:bg-transparent openpdv:border-0 openpdv:p-0 openpdv:cursor-pointer openpdv:disabled:opacity-50 openpdv:disabled:cursor-not-allowed"
						>
							{t('table.install_new_version')}
						</button>
					)}
					{canDelete && (
						<button
							type="button"
							onClick={() => {
								if (window.confirm(t('table.confirm_delete', { title: template.title }))) {
									onDelete(template.id as number);
								}
							}}
							disabled={isDeleting}
							className="openpdv:text-xs openpdv:text-red-600 openpdv:hover:underline openpdv:bg-transparent openpdv:border-0 openpdv:p-0 openpdv:cursor-pointer openpdv:disabled:opacity-50 openpdv:disabled:cursor-not-allowed"
						>
							{t('common.delete')}
						</button>
					)}
				</div>
			</td>
		</tr>
	);
}

interface TemplatesTableProps {
	type?: 'receipt' | 'display' | 'closure' | 'report';
	onSetActive: (id: number | string) => void;
	settingActiveId?: number | string | null;
	templates: AnyTemplate[];
	onPreview: (id: number | string) => void;
	onToggle: (id: number | string) => void;
	onDelete: (id: number) => void;
	onReorder: (orderedIds: (number | string)[]) => void;
	togglingId: number | string | null;
	deletingId: number | null;
	/** Install the current bundled version alongside a merchant's edited copy. */
	onInstallNewVersion?: (galleryKey: string) => void;
	installingNewVersion?: boolean;
}

export function TemplatesTable({
	type = 'receipt',
	onSetActive,
	settingActiveId,
	templates,
	onPreview,
	onToggle,
	onDelete,
	onReorder,
	togglingId,
	deletingId,
	onInstallNewVersion,
	installingNewVersion,
}: TemplatesTableProps) {
	const tableRef = React.useRef<HTMLTableElement>(null);

	// Latest-ref pattern: updated in an effect (not during render) so the
	// drag-and-drop monitor always sees the newest callback.
	const onReorderRef = React.useRef(onReorder);
	React.useEffect(() => {
		onReorderRef.current = onReorder;
	});

	// Set --table-width CSS variable so the drop indicator can span the full row.
	React.useEffect(() => {
		const table = tableRef.current;
		if (!table) return;

		const observer = new ResizeObserver(([entry]) => {
			table.style.setProperty('--table-width', `${entry.contentRect.width}px`);
		});
		observer.observe(table);
		return () => observer.disconnect();
	}, []);

	React.useEffect(() => {
		return monitorForElements({
			onDrop: ({ source, location }) => {
				const target = location.current.dropTargets[0];
				if (!target) return;

				const sourceId = source.data.id as number | string;
				const targetId = target.data.id as number | string;
				if (sourceId === targetId) return;

				const sourceIndex = templates.findIndex((t) => t.id === sourceId);
				const targetIndex = templates.findIndex((t) => t.id === targetId);
				if (sourceIndex < 0 || targetIndex < 0) return;

				const edge = extractClosestEdge(target.data);

				const reordered = reorderWithEdge({
					list: templates,
					startIndex: sourceIndex,
					indexOfTarget: targetIndex,
					closestEdgeOfTarget: edge,
					axis: 'vertical',
				});

				onReorderRef.current(reordered.map((t) => t.id));
			},
		});
	}, [templates]);

	// Keyboard reorder: the same id list a drop sends, one step at a time.
	const lastMoveRef = React.useRef<{
		id: number | string;
		direction: -1 | 1;
		target: number;
	} | null>(null);
	const moveTemplate = (id: number | string, direction: -1 | 1) => {
		const index = templates.findIndex((t) => t.id === id);
		const target = index + direction;
		if (index < 0 || target < 0 || target >= templates.length) return;
		const ids = templates.map((t) => t.id);
		[ids[index], ids[target]] = [ids[target], ids[index]];
		lastMoveRef.current = { id, direction, target };
		onReorderRef.current(ids);
	};

	// Focus follows the moved row once the saved order arrives: the save is not optimistic
	// and may fail, so any other change to `templates` leaves the pending move alone. Moving
	// the row's DOM node drops focus, and a button that has just become disabled cannot hold
	// it, so fall back to the other direction's button. If the user has moved focus elsewhere
	// in the meantime, leave it there.
	React.useEffect(() => {
		const move = lastMoveRef.current;
		const table = tableRef.current;
		if (!move || !table || templates[move.target]?.id !== move.id) return;
		lastMoveRef.current = null;

		// Each row renders Move up before Move down.
		const [up, down] = Array.from(
			table.querySelectorAll<HTMLButtonElement>('button[data-move]')
		).filter((button) => button.dataset.templateId === String(move.id));
		const active = document.activeElement;
		if (active !== document.body && active !== up && active !== down) return;
		const [same, other] = move.direction === -1 ? [up, down] : [down, up];
		(same?.disabled ? other : same)?.focus();
	}, [templates]);

	if (templates.length === 0) {
		return (
			<div className="openpdv:bg-white openpdv:border openpdv:border-gray-200 openpdv:rounded-lg openpdv:p-8 openpdv:text-center">
				<p className="openpdv:text-sm openpdv:text-gray-500 openpdv:m-0">{t('table.no_templates')}</p>
			</div>
		);
	}

	return (
		<div className="openpdv:bg-white openpdv:border openpdv:border-gray-200 openpdv:rounded-lg openpdv:overflow-hidden">
			<table ref={tableRef} className="openpdv:w-full openpdv:border-collapse">
				<thead>
					<tr className="openpdv:border-b openpdv:border-gray-200 openpdv:bg-gray-50">
						<th className="openpdv:px-3 openpdv:py-2 openpdv:w-8" />
						<th className="openpdv:px-3 openpdv:py-2 openpdv:text-left openpdv:text-xs openpdv:font-medium openpdv:text-gray-500 openpdv:uppercase openpdv:tracking-wider">
							{t('common.title')}
						</th>
						<th className="openpdv:px-3 openpdv:py-2 openpdv:text-left openpdv:text-xs openpdv:font-medium openpdv:text-gray-500 openpdv:uppercase openpdv:tracking-wider">
							{t('common.category')}
						</th>
						{(type === 'display'
							? ['table.header_live']
							: ['table.header_print', 'table.header_paper', 'table.header_mode']
						).map((key) => (
							<th
								key={key}
								// The Live radio is centred in its cell; its heading sits over it.
								className={`openpdv:px-3 openpdv:py-2 ${key === 'table.header_live' ? 'openpdv:text-center' : 'openpdv:text-left'} openpdv:text-xs openpdv:font-medium openpdv:text-gray-500 openpdv:uppercase openpdv:tracking-wider`}
							>
								{t(key)}
							</th>
						))}
						<th className="openpdv:px-3 openpdv:py-2 openpdv:text-center openpdv:text-xs openpdv:font-medium openpdv:text-gray-500 openpdv:uppercase openpdv:tracking-wider">
							{t(type === 'display' ? 'table.header_enabled' : 'table.header_active')}
						</th>
						<th className="openpdv:px-3 openpdv:py-2 openpdv:text-left openpdv:text-xs openpdv:font-medium openpdv:text-gray-500 openpdv:uppercase openpdv:tracking-wider">
							{t('table.header_actions')}
						</th>
					</tr>
				</thead>
				<tbody>
					{templates.map((template, index) => (
						<DraggableRow
							type={type}
							onSetActive={onSetActive}
							settingActiveId={settingActiveId}
							key={template.id}
							template={template}
							index={index}
							onPreview={onPreview}
							onToggle={onToggle}
							onDelete={onDelete}
							isToggling={template.id === togglingId}
							isDeleting={template.id === deletingId}
							onInstallNewVersion={onInstallNewVersion}
							isInstallingNewVersion={installingNewVersion}
							isFirst={index === 0}
							isLast={index === templates.length - 1}
							onMove={(direction) => moveTemplate(template.id, direction)}
						/>
					))}
				</tbody>
			</table>
		</div>
	);
}
