/**
 * @module otp.model
 * @description
 * Provides functions to store OTP records in the 'user_otps' table.
 *
 * Dependencies:
 * - db: Database connection instance from '../config/db'.
 *
 * @function storeOTP
 * @param {Object} otpData - OTP details.
 * @param {number} otpData.user_id - User's ID.
 * @param {string|number} otpData.otp - OTP value.
 * @param {string} otpData.type - OTP type (e.g., 'email', 'sms').
 * @param {Date|string} otpData.expires_at - OTP expiration timestamp.
 * @returns {Promise<void>} Resolves when OTP is stored.
 * @throws {Error} If database insertion fails.
 */

const db = require('../config/db');

async function storeOTP({ user_id, otp, type, expires_at }) {
  await db.query(
    `INSERT INTO user_otps (user_id, otp, type, expires_at)
     VALUES ($1, $2, $3, $4)`,
    [user_id, otp, type, expires_at]
  );
}

async function findOTP(user_id, type) {
  const result = await db.query(
    `SELECT * FROM user_otps WHERE user_id = $1 AND type = $2 AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1`,
    [user_id, type]
  );
  return result.rows[0];
}

async function deleteOTP(user_id, type) {
  await db.query(`DELETE FROM user_otps WHERE user_id = $1 AND type = $2`, [user_id, type]);
}


module.exports = {
  storeOTP,
  findOTP,
  deleteOTP
};
