/**
 * @module smsService
 * @description
 * Sends an OTP SMS to a specified phone number using the Fast2SMS API.
 *
 * Dependencies:
 * - axios: For HTTP requests.
 * - dotenv: Loads environment variables from .env file.
 *
 * Environment Variables:
 * - FAST2SMS_API_KEY: Your Fast2SMS API key.
 *
 * @function sendSMS
 * @param {string} phone - Recipient's phone number.
 * @param {string|number} otp - OTP to send in the SMS.
 * @returns {Promise<Object>} Fast2SMS API response data.
 * @throws {Error} If SMS sending fails.
 *
 * @example
 * sendSMS('9876543210', '123456')
 *   .then(response => console.log('SMS sent:', response))
 *   .catch(error => console.error('Error:', error.message));
 */
const axios = require('axios');
require('dotenv').config();

async function sendSMS(phone, otp) {
  const message = `Your WorkYatra OTP is ${otp}`;

  const data = {
    route: 'q',
    message,
    language: 'english',
    flash: 0,
    numbers: phone,
  };

  try {
    const res = await axios.post('https://www.fast2sms.com/dev/bulkV2', data, {
      headers: {
        authorization: process.env.FAST2SMS_API_KEY,
        'Content-Type': 'application/json',
      },
    });

    return res.data;
  } catch (err) {
    console.error('❌ SMS Error:', err.response?.data || err.message);
    throw new Error('Failed to send SMS');
  }
}

module.exports = sendSMS;
