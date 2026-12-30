/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

const contactColumns = {
  contact_name: {
    type: 'varchar(255)',
    notNull: true,
    // Placeholder so existing rows satisfy NOT NULL; dropped below so new
    // rows must supply a real value going forward.
    default: 'Unknown',
  },
  contact_email: {
    type: 'varchar(255)',
  },
  contact_phone: {
    type: 'varchar(255)',
  },
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  pgm.addColumns('active_customers', contactColumns);
  pgm.addColumns('billed_customers', contactColumns);

  pgm.alterColumn('active_customers', 'contact_name', { default: null });
  pgm.alterColumn('billed_customers', 'contact_name', { default: null });

  // Existing rows have neither contact_email nor contact_phone; backfill a
  // placeholder so they satisfy the "at least one" check added below.
  pgm.sql(`
    UPDATE active_customers
    SET contact_email = 'unknown@example.com'
    WHERE contact_email IS NULL AND contact_phone IS NULL
  `);
  pgm.sql(`
    UPDATE billed_customers
    SET contact_email = 'unknown@example.com'
    WHERE contact_email IS NULL AND contact_phone IS NULL
  `);

  pgm.addConstraint('active_customers', 'active_customers_contact_check', {
    check: 'contact_email IS NOT NULL OR contact_phone IS NOT NULL',
  });
  pgm.addConstraint('billed_customers', 'billed_customers_contact_check', {
    check: 'contact_email IS NOT NULL OR contact_phone IS NOT NULL',
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropConstraint('billed_customers', 'billed_customers_contact_check');
  pgm.dropConstraint('active_customers', 'active_customers_contact_check');

  pgm.dropColumns('billed_customers', ['contact_name', 'contact_email', 'contact_phone']);
  pgm.dropColumns('active_customers', ['contact_name', 'contact_email', 'contact_phone']);
};
