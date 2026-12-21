const client = require("./client.cjs");

const getNotesByActiveCustomerId = async(activeCustomerId) => {
  try {
    const result = await client.query(
      'SELECT * FROM active_customer_notes WHERE active_customer_id = $1 ORDER BY created_at',
      [activeCustomerId]
    );
    return result.rows;
  } catch(err) {
    console.log(err);
    throw err;
  }
}

const createNote = async(activeCustomerId, text) => {
  try {
    const result = await client.query(`
        INSERT INTO active_customer_notes (active_customer_id, text)
        VALUES ($1, $2)
        RETURNING *
      `, [activeCustomerId, text]);
    return result.rows[0];
  } catch(err) {
    console.log(err);
    throw err;
  }
}

module.exports = { getNotesByActiveCustomerId, createNote }