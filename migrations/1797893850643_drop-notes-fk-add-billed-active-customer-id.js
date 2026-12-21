/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  pgm.dropConstraint('active_customer_notes', 'active_customer_notes_active_customer_id_fkey');

  pgm.addColumn('billed_customers', {
    active_customer_id: {
      type: 'integer',
    },
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropColumn('billed_customers', 'active_customer_id');

  pgm.addConstraint('active_customer_notes', 'active_customer_notes_active_customer_id_fkey', {
    foreignKeys: {
      columns: 'active_customer_id',
      references: 'active_customers(id)',
      onDelete: 'CASCADE',
    },
  });
};
