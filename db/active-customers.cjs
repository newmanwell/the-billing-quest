const client = require("./client.cjs");

// const createActiveCustomers = async(customerName, location, description, dateOnsite, dateLeaveSite) => {
//   try {
//     await client.query(`
//         INSERT INTO active_customers (customer_name, location, description, date_onsite, date_leave_site)
//         VALUES ('${customerName}', '${location}', '${description}', '${dateOnsite}', '${dateLeaveSite}')
//       `);
//   } catch(err) {
//     console.log(err);
//   }
// }

const postActiveCustomers = async(customerName, location, description, dateOnsite, dateLeaveSite, woNumber, contactName, contactEmail, contactPhone) => {
  try {
    const result = await client.query(`
        INSERT INTO active_customers (customer_name, location, description, date_onsite, date_leave_site, wo_number, contact_name, contact_email, contact_phone)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `, [customerName, location, description, dateOnsite, dateLeaveSite, woNumber, contactName, contactEmail, contactPhone]);
    return result.rows[0];
  } catch(err) {
    console.log(err);
  }
}

const getActiveCustomers = async() => {
  try {
    const result = await client.query(`
        SELECT
          ac.*,
          COUNT(t.id)::int AS total_todos,
          COUNT(t.id) FILTER (WHERE t.completed)::int AS completed_todos
        FROM active_customers ac
        LEFT JOIN active_customer_todos t ON t.active_customer_id = ac.id
        GROUP BY ac.id
        ORDER BY ac.id
      `);
    return result.rows;
  } catch(err) {
    console.log(err);
  }
}

const moveActiveCustomerToBilled = async(id, dateBilled) => {
  try {
    await client.query('BEGIN');

    const { rows } = await client.query('SELECT * FROM active_customers WHERE id = $1', [id]);
    const customer = rows[0];
    if (!customer) {
      await client.query('ROLLBACK');
      return null;
    }

    const result = await client.query(`
        INSERT INTO billed_customers (customer_name, location, description, date_onsite, date_leave_site, date_billed, active_customer_id, contact_name, contact_email, contact_phone)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
      `, [customer.customer_name, customer.location, customer.description, customer.date_onsite, customer.date_leave_site, dateBilled, customer.id, customer.contact_name, customer.contact_email, customer.contact_phone]);

    await client.query('DELETE FROM active_customers WHERE id = $1', [id]);

    await client.query('COMMIT');
    return result.rows[0];
  } catch(err) {
    await client.query('ROLLBACK');
    console.log(err);
  }
}

const updateActiveCustomer = async(id, customerName, location, description, dateOnsite, dateLeaveSite, woNumber, contactName, contactEmail, contactPhone) => {
  try {
    const result = await client.query(`
        UPDATE active_customers
        SET customer_name = $1, location = $2, description = $3, date_onsite = $4, date_leave_site = $5, wo_number = $6, contact_name = $7, contact_email = $8, contact_phone = $9
        WHERE id = $10
        RETURNING *
      `, [customerName, location, description, dateOnsite, dateLeaveSite, woNumber, contactName, contactEmail, contactPhone, id]);
    return result.rows[0];
  } catch(err) {
    console.log(err);
  }
}

module.exports = { postActiveCustomers, getActiveCustomers, moveActiveCustomerToBilled, updateActiveCustomer }