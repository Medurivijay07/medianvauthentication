const pool = require("../config/db");

// Create new user
const createUser = async ({ username, email, contactNo, passwordHash }) => {
  const query = `
    INSERT INTO users (username, email, contact_no, password, failed_attempts)
    VALUES ($1, $2, $3, $4, 0)
    RETURNING username, email, contact_no, created_at;
  `;
  const values = [username, email, contactNo, passwordHash];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

// Check if user exists by composite key
const findUserByCompositeKey = async ({ email, contactNo }) => {
  const query = `
    SELECT *
    FROM users
    WHERE email = $1 AND contact_no = $2
    LIMIT 1;
  `;
  const values = [email, contactNo];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

// Find user by identifier (email OR contact_no)
const findUserByIdentifier = async (identifier) => {
  const query = `
    SELECT *
    FROM users
    WHERE email = $1 OR contact_no = $1
    LIMIT 1;
  `;
  const { rows } = await pool.query(query, [identifier]);
  return rows[0];
};

// Increment failed_attempts
const incrementFailedAttempts = async ({ email, contactNo }) => {
  const query = `
    UPDATE users
    SET failed_attempts = failed_attempts + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE email = $1 AND contact_no = $2
    RETURNING failed_attempts;
  `;
  const values = [email, contactNo];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

// Reset failed_attempts
const resetFailedAttempts = async ({ email, contactNo }) => {
  const query = `
    UPDATE users
    SET failed_attempts = 0,
        updated_at = CURRENT_TIMESTAMP
    WHERE email = $1 AND contact_no = $2
    RETURNING failed_attempts;
  `;
  const values = [email, contactNo];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

module.exports = {
  createUser,
  findUserByCompositeKey,
  findUserByIdentifier,
  incrementFailedAttempts,
  resetFailedAttempts
};
