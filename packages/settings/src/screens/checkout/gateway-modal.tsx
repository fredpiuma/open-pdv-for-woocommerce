import * as React from 'react';

import Notice from '../../components/notice';
import { Button, Modal } from '../../components/ui';
import { t, Trans } from '../../translations';

/** Till gateways that can report their sales under another WooCommerce gateway. */
const MAPPABLE_GATEWAYS = ['pos_pix', 'pos_debit'];

export interface MappingOption {
	id: string;
	title: string;
}

interface GatewayModalProps {
	gateway: import('./gateways').GatewayProps;
	mappingOptions?: MappingOption[];
	mutate: (data: any) => void;
	closeModal: () => void;
}

function GatewayModal({ gateway, mappingOptions = [], mutate, closeModal }: GatewayModalProps) {
	const [title, setTitle] = React.useState(gateway.title);
	const [description, setDescription] = React.useState(gateway.description);
	const [roundingIncrement, setRoundingIncrement] = React.useState(
		gateway.rounding_increment ?? ''
	);
	const [mappedGateway, setMappedGateway] = React.useState(gateway.mapped_gateway ?? '');
	const isMappable = MAPPABLE_GATEWAYS.includes(gateway.id);
	const inputRef = React.useRef();

	const handleSave = () => {
		mutate({
			gateways: {
				[gateway.id]: {
					title,
					description,
					...(gateway.kind === 'cash' ? { rounding_increment: roundingIncrement } : {}),
					...(isMappable ? { mapped_gateway: mappedGateway } : {}),
				},
			},
		});
		closeModal();
	};

	const handleChange = React.useCallback(
		(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			const value = event.target.value;
			const field = event.target.id;

			if (field === 'title') {
				setTitle(value);
			}
			if (field === 'description') {
				setDescription(value);
			}
		},
		[]
	);

	const settingsLink = (
		<a href="admin.php?page=wc-settings&tab=checkout" target="_blank" rel="noreferrer" />
	);

	return (
		<Modal open onClose={() => closeModal()} title={gateway.title} className="openpdv:max-w-md">
			<Notice status="info" isDismissible={false}>
				<Trans
					i18nKey="checkout.gateway_settings_pos_only"
					components={{
						a: settingsLink,
						// Translations made before 2.0.1 still use <link>; drop once openpdv/translations has none.
						link: settingsLink,
					}}
				/>
			</Notice>
			<div className="openpdv:py-2">
				<label htmlFor="title" className="openpdv:block openpdv:mb-1 openpdv:font-medium openpdv:text-sm">
					{t('common.title')}
				</label>
				<input
					// @ts-ignore
					ref={inputRef}
					id="title"
					name="title"
					type="text"
					value={title}
					onChange={handleChange}
					className="openpdv:w-full openpdv:p-2 openpdv:rounded openpdv:border openpdv:border-gray-300 openpdv:focus:border-wp-admin-theme-color"
				/>
			</div>
			<div className="openpdv:py-2">
				<label
					htmlFor="description"
					className="openpdv:block openpdv:mb-1 openpdv:font-medium openpdv:text-sm"
				>
					{t('common.description')}
				</label>
				<textarea
					id="description"
					name="description"
					value={description}
					onChange={handleChange}
					className="openpdv:w-full openpdv:h-20 openpdv:p-2 openpdv:rounded openpdv:border openpdv:border-gray-300 openpdv:focus:border-wp-admin-theme-color"
				/>
			</div>
			{gateway.kind === 'cash' && (
				<div className="openpdv:py-2">
					<label
						htmlFor="rounding_increment"
						className="openpdv:block openpdv:mb-1 openpdv:font-medium openpdv:text-sm"
					>
						{t('checkout.rounding')}
					</label>
					<select
						id="rounding_increment"
						name="rounding_increment"
						value={roundingIncrement}
						onChange={(event) => setRoundingIncrement(event.target.value)}
						className="openpdv:w-full openpdv:py-2 openpdv:pl-2 openpdv:pr-6 openpdv:rounded openpdv:border openpdv:border-gray-300 openpdv:focus:border-wp-admin-theme-color"
					>
						<option value="">{t('checkout.no_rounding')}</option>
						{['0.05', '0.10', '0.25', '0.50', '1', '5', '10'].map((increment) => (
							<option key={increment} value={increment}>
								{increment}
							</option>
						))}
					</select>
					<p className="openpdv:text-sm openpdv:text-gray-500">{t('checkout.rounding_tip')}</p>
				</div>
			)}
			{isMappable && (
				<div className="openpdv:py-2">
					<label
						htmlFor="mapped_gateway"
						className="openpdv:block openpdv:mb-1 openpdv:font-medium openpdv:text-sm"
					>
						{t('checkout.mapped_gateway', 'Report sales as')}
					</label>
					<select
						id="mapped_gateway"
						name="mapped_gateway"
						value={mappedGateway}
						onChange={(event) => setMappedGateway(event.target.value)}
						className="openpdv:w-full openpdv:py-2 openpdv:pl-2 openpdv:pr-6 openpdv:rounded openpdv:border openpdv:border-gray-300 openpdv:focus:border-wp-admin-theme-color"
					>
						<option value="">{t('checkout.mapped_gateway_none', 'Keep this payment method')}</option>
						{mappingOptions.map((option) => (
							<option key={option.id} value={option.id}>
								{option.title} ({option.id})
							</option>
						))}
					</select>
					<p className="openpdv:text-sm openpdv:text-gray-500">
						{t(
							'checkout.mapped_gateway_tip',
							'Orders paid this way are saved with the selected WooCommerce payment method, so your WooCommerce reports group them with the same method used at the online checkout.'
						)}
					</p>
				</div>
			)}
			<div className="openpdv:text-right openpdv:pt-4 openpdv:flex openpdv:justify-end openpdv:gap-2">
				<Button onClick={closeModal}>{t('common.cancel')}</Button>
				<Button variant="primary" onClick={handleSave}>
					{t('common.save')}
				</Button>
			</div>
		</Modal>
	);
}

export default GatewayModal;
