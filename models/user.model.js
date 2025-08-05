/**
 * @module user.model
 * @description
 * Provides functions to interact with the 'users' table in the database.
 *
 * Dependencies:
 * - db: Database connection instance from '../config/db'.
 *
 * @function createUser
 * @param {Object} userData - User details.
 * @param {string} userData.name - User's name.
 * @param {string} userData.email - User's email address.
 * @param {string} userData.phone - User's phone number.
 * @param {string} userData.password - User's hashed password.
 * @param {string} userData.user_type - Type of user.
 * @returns {Promise<Object>} Newly created user record.
 * @throws {Error} If database insertion fails.
 *
 * @function findUserByEmailOrPhone
 * @param {string} email - User's email address.
 * @param {string} phone - User's phone number.
 * @returns {Promise<Object|null>} User record if found, otherwise null.
 * @throws {Error} If database query fails.
 */

const db = require('../config/db');

async function createUser({ name, email, phone, password, user_type, terms_accepted }) {
  const result = await db.query(
    `INSERT INTO users (
      name,
      email,
      phone,
      password,
      user_type,
      status,
      terms_accepted,
      is_email_verified,
      is_phone_verified
    ) VALUES ($1, $2, $3, $4, $5, 'inactive', $6, false, false)
    RETURNING *`,
    [name, email, phone, password, user_type, terms_accepted]
  );
  return result.rows[0];
}


async function findUserByEmailOrPhone(email, phone) {
  const result = await db.query(
    `SELECT * FROM users WHERE email = $1 OR phone = $2`,
    [email, phone]
  );
  return result.rows[0];
}
async function verifyUserContact(user_id, type) {
  let column = type === 'phone' ? 'is_phone_verified' : 'is_email_verified';

  const result = await db.query(
    `UPDATE users SET status = 'active', ${column} = true WHERE id = $1 RETURNING *`,
    [user_id]
  );
  return result.rows[0];
}


module.exports = {
  createUser,
  findUserByEmailOrPhone,
  verifyUserContact,
};
