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
import classNames from 'classnames';
import { sortBy, keyBy } from 'lodash';

import {
	DropdownMenu,
	DropdownMenuItem,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableHeaderRow,
	TableRow,
} from '@open-pdv/ui';

import GatewayModal from './gateway-modal';
import OrderStatusSelect from './order-status-select';
import DragIcon from '../../../assets/drag-icon.svg';
import MoreVerticalIcon from '../../../assets/more-vertical-icon.svg';
import { Toggle } from '../../components/ui';
import useSettingsApi from '../../hooks/use-settings-api';
import { t } from '../../translations';

import type { Edge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';

export interface GatewayProps {
	kind: string;
	rounding_increment: string;
	capture_mode: string;
	default_reader: string;
	allowed_readers: string[];
	lock_to_default: boolean;
	/** WooCommerce gateway id this till gateway reports its sales under. */
	mapped_gateway?: string;
	id: string;
	title: string;
	description: string;
	enabled: boolean;
}

/** Gateways that belong to the POS itself rather than to WooCommerce. */
const POS_GATEWAY_IDS = ['pos_cash', 'pos_card', 'pos_pix', 'pos_debit'];

interface GatewayItem {
	id: string;
	title: string;
	order: number;
	enabled: boolean;
	order_status?: string;
	/** Whether its own WooCommerce settings need finishing; null when it cannot say. */
	needs_setup?: boolean | null;
}

interface GatewayRowProps {
	item: GatewayItem;
	index: number;
	data: any;
	mutate: (data: any) => void;
	onEditGateway: (item: GatewayItem) => void;
}

/**
 * Individual gateway row with drag-and-drop support.
 */
function GatewayRow({ item, index, data, mutate, onEditGateway }: GatewayRowProps) {
	const rowRef = React.useRef<HTMLTableRowElement>(null);
	const dragHandleRef = React.useRef<HTMLTableCellElement>(null);
	const [isDragging, setIsDragging] = React.useState(false);
	const [closestEdge, setClosestEdge] = React.useState<Edge | null>(null);
	const wooSettingsUrl = `admin.php?page=wc-settings&tab=checkout&section=${item.id}`;

	React.useEffect(() => {
		const row = rowRef.current;
		const handle = dragHandleRef.current;
		if (!row || !handle) return;

		const cleanupDrag = draggable({
			element: row,
			dragHandle: handle,
			getInitialData: () => ({ id: item.id, index }),
			onDragStart: () => setIsDragging(true),
			onDrop: () => setIsDragging(false),
		});

		const cleanupDrop = dropTargetForElements({
			element: row,
			getData: ({ input, element }) => {
				return attachClosestEdge(
					{ id: item.id, index },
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
	}, [item.id, index]);

	return (
		<TableRow
			ref={rowRef}
			className={classNames(
				'openpdv:relative',
				isDragging && 'openpdv:opacity-50',
				index % 2 !== 0 && 'openpdv:bg-gray-50'
			)}
		>
			{closestEdge && (
				<TableCell
					colSpan={7}
					className={classNames(
						'openpdv:absolute openpdv:left-0 openpdv:right-0 openpdv:h-0.5 openpdv:bg-wp-admin-theme-color openpdv:p-0',
						closestEdge === 'top' ? 'openpdv:top-0' : 'openpdv:bottom-0'
					)}
				/>
			)}
			<TableCell
				ref={dragHandleRef}
				className="openpdv:pl-3 openpdv:pr-1 openpdv:whitespace-nowrap openpdv:cursor-grab openpdv:w-8"
			>
				<DragIcon className="openpdv:w-5 openpdv:h-5 openpdv:text-gray-400 openpdv:fill-current" />
			</TableCell>
			<TableCell className="openpdv:whitespace-nowrap openpdv:text-center">
				<input
					type="radio"
					value={item.id}
					checked={data?.default_gateway === item.id}
					disabled={!item.enabled}
					className=""
					onChange={() => {
						mutate({ default_gateway: item.id });
					}}
				/>
			</TableCell>
			<TableCell className="openpdv:text-ellipsis openpdv:overflow-hidden openpdv:whitespace-nowrap">
				<strong>{item.title}</strong>
				{item.enabled && item.needs_setup === true && (
					// Zero intrinsic width so the note wraps in the column the name sets, never widening it.
					<div className="openpdv:w-0 openpdv:min-w-full openpdv:whitespace-normal openpdv:text-xs openpdv:text-gray-500">
						{t('checkout.gateway_settings_unfinished')}{' '}
						<a
							href={wooSettingsUrl}
							className="openpdv:text-wp-admin-theme-color openpdv:hover:underline"
						>
							{t('checkout.open_settings')}
						</a>
					</div>
				)}
			</TableCell>
			<TableCell>
				<span className="openpdv:block openpdv:max-w-44 openpdv:truncate" title={item.id}>
					{item.id}
				</span>
			</TableCell>
			<TableCell className="openpdv:whitespace-nowrap openpdv:text-center">
				<Toggle
					aria-label={item.title}
					checked={item.enabled}
					onChange={() => {
						mutate({
							gateways: {
								[item.id]: {
									enabled: !item.enabled,
								},
							},
						});
					}}
				/>
			</TableCell>
			<TableCell className="openpdv:whitespace-nowrap">
				<OrderStatusSelect
					selectedStatus={item.order_status || 'wc-completed'}
					onChange={(value) => {
						mutate({
							gateways: {
								[item.id]: {
									order_status: value,
								},
							},
						});
					}}
				/>
			</TableCell>
			<TableCell className="openpdv:whitespace-nowrap openpdv:text-right">
				<DropdownMenu
					label={item.title}
					trigger={
						<span
							className={classNames(
								'openpdv:inline-flex openpdv:items-center openpdv:justify-center openpdv:rounded-md openpdv:border openpdv:border-gray-300 openpdv:bg-white openpdv:px-2 openpdv:py-1.5 openpdv:text-gray-700 openpdv:hover:bg-gray-50'
							)}
							aria-label={t('common.settings')}
						>
							<MoreVerticalIcon className="openpdv:w-4 openpdv:h-4 openpdv:fill-current" />
						</span>
					}
				>
					<DropdownMenuItem
						onSelect={() => onEditGateway(item)}
						>
						{t('common.pos_settings')}
					</DropdownMenuItem>
					{!POS_GATEWAY_IDS.includes(item.id) && (
						<DropdownMenuItem href={wooSettingsUrl}>
							{t('common.woocommerce_settings')}
						</DropdownMenuItem>
					)}
				</DropdownMenu>
			</TableCell>
		</TableRow>
	);
}

/**
 * Payment gateways table with drag-and-drop reordering.
 */
function Gateways() {
	const { data, mutate } = useSettingsApi('payment-gateways');
	const [isOpen, setOpen] = React.useState(false);
	const [modalGateway, setModalGateway] = React.useState<GatewayProps | null>(null);

	/**
	 * Sort gateways by order.
	 * NOTE: This will convert associative array to indexed array, we will need to keyBy when saving.
	 */
	const gateways = sortBy(data?.gateways as Record<string, GatewayItem>, ['order', 'id']);

	React.useEffect(() => {
		return monitorForElements({
			onDrop: ({ source, location }) => {
				const target = location.current.dropTargets[0];
				if (!target) return;

				const sourceIndex = source.data.index as number;
				const targetIndex = target.data.index as number;
				const edge = extractClosestEdge(target.data);

				const reordered = reorderWithEdge({
					list: gateways,
					startIndex: sourceIndex,
					indexOfTarget: targetIndex,
					closestEdgeOfTarget: edge,
					axis: 'vertical',
				});

				const mutatedList = reordered.map((item, idx) => ({ ...item, order: idx }));
				mutate({ gateways: keyBy(mutatedList, 'id') });
			},
		});
	}, [gateways, mutate]);

	const handleEditGateway = React.useCallback((item: GatewayItem) => {
		// @ts-ignore
		setModalGateway(item);
		setOpen(true);
	}, []);

	return (
		<>
			<Table>
				<TableHeader>
					<TableHeaderRow>
						<TableHead scope="col" />
						<TableHead scope="col" className="openpdv:text-center" data-testid="gateways-th-default">
							{t('common.default')}
						</TableHead>
						<TableHead scope="col" data-testid="gateways-th-gateway">
							{t('common.gateway')}
						</TableHead>
						<TableHead scope="col">{t('checkout.gateway_id')}</TableHead>
						<TableHead scope="col" className="openpdv:text-center" data-testid="gateways-th-enabled">
							{t('common.enabled')}
						</TableHead>
						<TableHead scope="col">{t('checkout.order_status')}</TableHead>
						<TableHead scope="col" />
					</TableHeaderRow>
				</TableHeader>
				<TableBody>
					{gateways.map((item, index) => (
						<GatewayRow
							key={item.id}
							item={item}
							index={index}
							data={data}
							mutate={mutate}
							onEditGateway={handleEditGateway}
						/>
					))}
				</TableBody>
			</Table>
			{isOpen && modalGateway && (
				<GatewayModal
					gateway={modalGateway}
					mappingOptions={gateways
						.filter((item) => !POS_GATEWAY_IDS.includes(item.id))
						.map((item) => ({ id: item.id, title: item.title }))}
					mutate={mutate}
					closeModal={() => setOpen(false)}
				/>
			)}
		</>
	);
}

export default Gateways;
