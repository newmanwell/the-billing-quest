const client = require("./client.cjs");

const createBilledCustomers = async(customerName, location, description, dateOnsite, dateLeaveSite, dateBilled) => {
  try {
    await client.query(`
      INSERT INTO billed_customers (customer_name, location, description, date_onsite, date_leave_site, date_billed)
      VALUES ('${customerName}', '${location}', '${description}', '${dateOnsite}', '${dateLeaveSite}', '${dateBilled}')
      `)
  } catch(err) {
    console.log(err);
  }
}

const getBilledCustomers = async() => {
  try {
    const result = await client.query('SELECT * FROM billed_customers');
    return result.rows;
  } catch(err) {
    console.log(err);
  }
}

const getBilledCustomerById = async(id) => {
  try {
    const result = await client.query('SELECT * FROM billed_customers WHERE id = $1', [id]);
    return result.rows[0];
  } catch(err) {
    console.log(err);
    throw err;
  }
}

module.exports = { createBilledCustomers, getBilledCustomers, getBilledCustomerById }