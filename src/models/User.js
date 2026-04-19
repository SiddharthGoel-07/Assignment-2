const { pool } = require("../config/postgres");

async function createUser({ name, email, password }) {
  const query = `
    INSERT INTO users (name, email, password)
    VALUES ($1, $2, $3)
    RETURNING id, name, email
  `;
  const values = [name, email, password];
  const { rows } = await pool.query(query, values);
  return rows[0];
}

async function findUserByEmail(email) {
  const query = "SELECT id, name, email, password FROM users WHERE email = $1";
  const { rows } = await pool.query(query, [email]);
  return rows[0] || null;
}

async function findUserById(id) {
  const query = "SELECT id, name, email FROM users WHERE id = $1";
  const { rows } = await pool.query(query, [id]);
  return rows[0] || null;
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById
};
