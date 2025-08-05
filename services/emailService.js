/**
 * @module emailService
 * @description
 * Sends an OTP email to a specified address using Nodemailer and Gmail SMTP.
 *
 * Dependencies:
 * - nodemailer: For sending emails.
 * - dotenv: Loads environment variables from .env file.
 *
 * Environment Variables:
 * - EMAIL_FROM: Sender's Gmail address.
 * - EMAIL_PASS: Sender's Gmail password or app password.
 *
 * @function sendEmailOTP
 * @param {string} email - Recipient's email address.
 * @param {string|number} otp - OTP to send in the email.
 * @returns {Promise<void>} Resolves when email is sent.
 * @throws {Error} If email sending fails.
 *
 * @example
 * sendEmailOTP('user@example.com', '123456')
 *   .then(() => console.log('Email sent'))
 *   .catch(error => console.error('Error:', error.message));
 */
const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_FROM,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendEmailOTP(email, otp) {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Your WorkYatra OTP',
    text: `Your OTP for WorkYatra is ${otp}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`📧 OTP email sent to ${email}`);
  } catch (error) {
    console.error('❌ Email Error:', error.message);
    throw new Error('Failed to send email');
  }
}

module.exports = sendEmailOTP;
