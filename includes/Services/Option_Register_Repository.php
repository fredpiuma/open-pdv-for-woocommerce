<?php
/**
 * Registers, held in an option.
 *
 * @package WCPOS\WooCommercePOS\Services
 */

namespace WCPOS\WooCommercePOS\Services;

use WCPOS\WooCommercePOS\Logger;

/**
 * Registers live in the autoloaded `wcpos_register` option:
 * `{ registers: { uuid: row }, retired: { uuid: row } }`. Retired rows keep the names of
 * registers that sessions, closures and receipts still reference. An option written by
 * the older single-register layout (`{ register: row }`) is read as one entry of the map.
 */
final class Option_Register_Repository implements Register_Repository, Register_Retirement {
	/** Option name. */
	public const OPTION = 'wcpos_register';

	/**
	 * Read one register row.
	 *
	 * @param string $id Register UUID.
	 */
	public function get( string $id ): ?array {
		return self::registers()[ $id ] ?? null;
	}

	/**
	 * List the registers that are in the requested store scope.
	 *
	 * @param array $args Filters.
	 */
	public function list( array $args ): array {
		return array_values(
			array_filter(
				self::registers(),
				static function ( array $row ) use ( $args ): bool {
					return self::in_scope( $row, $args );
				}
			)
		);
	}

	/**
	 * Store a new register.
	 *
	 * @param array $row Register row with its id.
	 * @throws \RuntimeException When the id is already held or the write fails.
	 */
	public function insert( array $row ): void {
		self::locked(
			static function ( array $option ) use ( $row ): array {
				$option = self::normalized( $option );
				if ( isset( $option['registers'][ $row['id'] ] ) ) {
					throw new \RuntimeException( 'Register already exists.' );
				}
				$option['registers'][ $row['id'] ] = array(
					'id'             => $row['id'],
					'name'           => $row['name'],
					'store_id'       => empty( $row['store_id'] ) ? null : (int) $row['store_id'],
					'default_float'  => $row['default_float'] ?? null,
					'created_at_gmt' => $row['created_at_gmt'],
				);
				return $option;
			}
		);
	}

	/**
	 * Change the name, default float or store of a register.
	 *
	 * @param string $id Register UUID.
	 * @param array  $fields Fields to change.
	 * @throws \RuntimeException When the register is not held or the write fails.
	 */
	public function update( string $id, array $fields ): void {
		self::locked(
			static function ( array $option ) use ( $id, $fields ): array {
				$option = self::normalized( $option );
				if ( ! isset( $option['registers'][ $id ] ) ) {
					throw new \RuntimeException( 'Register write failed.' );
				}
				$changes = array_intersect_key( $fields, array_flip( array( 'name', 'default_float', 'store_id' ) ) );
				if ( array_key_exists( 'store_id', $changes ) ) {
					$changes['store_id'] = empty( $changes['store_id'] ) ? null : (int) $changes['store_id'];
				}
				$option['registers'][ $id ] = array_replace( $option['registers'][ $id ], $changes );
				return $option;
			}
		);
	}

	/**
	 * Retire a register: it leaves the list and keeps its row for history.
	 *
	 * @param string $id Register UUID.
	 * @throws \RuntimeException When the register is not held or the write fails.
	 */
	public function retire( string $id ): void {
		self::locked(
			static function ( array $option ) use ( $id ): array {
				$option = self::normalized( $option );
				if ( ! isset( $option['registers'][ $id ] ) ) {
					throw new \RuntimeException( 'Register write failed.' );
				}
				$option['retired'][ $id ] = $option['registers'][ $id ];
				unset( $option['registers'][ $id ] );
				return $option;
			}
		);
	}

	/**
	 * Whether the option holds this register.
	 *
	 * @param string $id Register UUID.
	 */
	public function exists( string $id ): bool {
		return null !== $this->get( $id );
	}

	/**
	 * The name a retired register last had.
	 *
	 * @param string $id Register UUID.
	 */
	public function retired_name( string $id ): ?string {
		$name = self::normalized( self::read() )['retired'][ $id ]['name'] ?? null;
		return is_string( $name ) ? $name : null;
	}

	/** Ids in the retired map. */
	public function retired_ids(): array {
		$retired = self::normalized( self::read() )['retired'];
		return array_map( 'strval', array_keys( $retired ) );
	}

	/**
	 * Whether a row matches a `store_id` filter: an int or null, or a list narrowed by
	 * Store_Reach where ints are stores and a null member is the unassigned rows.
	 *
	 * @param array $row Register row.
	 * @param array $args Filters.
	 */
	public static function in_scope( array $row, array $args ): bool {
		if ( ! array_key_exists( 'store_id', $args ) ) {
			return true;
		}
		$store = empty( $row['store_id'] ) ? null : (int) $row['store_id'];
		if ( ! is_array( $args['store_id'] ) ) {
			return ( null === $args['store_id'] ? null : (int) $args['store_id'] ) === $store;
		}
		return null === $store ? in_array( null, $args['store_id'], true ) : in_array( $store, array_map( 'intval', array_filter( $args['store_id'], 'is_scalar' ) ), true );
	}

	/** Drop the cached option so the next read sees what another request wrote. */
	public static function forget_cached(): void {
		foreach ( array( self::OPTION, 'alloptions', 'notoptions' ) as $key ) {
			wp_cache_delete( $key, 'options' );
		}
	}

	/**
	 * The held registers by id.
	 *
	 * @return array<string,array>
	 */
	private static function registers(): array {
		return self::normalized( self::read() )['registers'];
	}

	/**
	 * Bring an option value to the `{ registers, retired }` layout.
	 *
	 * @param array $option Stored option value.
	 */
	private static function normalized( array $option ): array {
		$registers = isset( $option['registers'] ) && is_array( $option['registers'] ) ? $option['registers'] : array();
		if ( isset( $option['register']['id'] ) && is_array( $option['register'] ) && ! isset( $registers[ $option['register']['id'] ] ) ) {
			$registers[ $option['register']['id'] ] = $option['register'];
		}
		$retired = isset( $option['retired'] ) && is_array( $option['retired'] ) ? $option['retired'] : array();
		return array(
			'registers' => $registers,
			'retired'   => $retired,
		);
	}

	/**
	 * Read-modify-write the option under the one lock every writer of it shares (the lazy
	 * default, admin edits and Pro's retired-map writes), re-reading inside it.
	 *
	 * @param callable $change Receives the fresh option, returns the option to write.
	 * @throws \RuntimeException When the lock is refused, the change refuses, or the write fails.
	 */
	private static function locked( callable $change ): void {
		global $wpdb;
		Register_Store::warn_if_locks_cannot_nest();
		if ( '1' !== (string) $wpdb->get_var( $wpdb->prepare( 'SELECT GET_LOCK( %s, %d )', Register_Store::DEFAULT_LOCK, 10 ) ) ) {
			Logger::warning( 'Register option lock failed.', array( 'user_id' => get_current_user_id() ) );
			throw new \RuntimeException( 'Register option lock failed.' );
		}
		try {
			self::forget_cached();
			self::write( $change( self::read() ) );
		} finally {
			$wpdb->get_var( $wpdb->prepare( 'SELECT RELEASE_LOCK( %s )', Register_Store::DEFAULT_LOCK ) );
		}
	}

	/** Read the option as an array. */
	private static function read(): array {
		$option = get_option( self::OPTION, array() );
		return is_array( $option ) ? $option : array();
	}

	/**
	 * Write the option, autoloaded, and confirm it reads back.
	 *
	 * @param array $option Whole option value.
	 * @throws \RuntimeException When the write fails.
	 */
	private static function write( array $option ): void {
		// False also means unchanged, so read back rather than trust the return.
		if ( ! update_option( self::OPTION, $option, true ) && self::read() !== $option ) {
			Logger::warning(
				'Register write refused: storage operation failed',
				array(
					'register_id' => $option['register']['id'] ?? null,
					'user_id' => get_current_user_id(),
				)
			);
			throw new \RuntimeException( 'Register write failed.' );
		}
	}
}
