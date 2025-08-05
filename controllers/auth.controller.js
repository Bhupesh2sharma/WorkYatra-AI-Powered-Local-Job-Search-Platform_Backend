/**
 * @module auth.controller
 * @description
 * Handles user registration and OTP sending for verification via phone or email.
 *
 * Dependencies:
 * - bcrypt: For password hashing.
 * - generateOTP: Utility to generate OTP codes.
 * - sendSMS: Service to send OTP via SMS.
 * - sendEmailOTP: Service to send OTP via email.
 * - createUser, findUserByEmailOrPhone: User model functions.
 * - storeOTP: OTP model function.
 *
 * @function register
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>} Sends HTTP response.
 * @throws {Error} If registration or OTP sending fails.
 *
 * @example
 * // POST /register
 * // Body: { name, email, phone, password, user_type, verify_with }
 */

const bcrypt = require('bcrypt');
const generateOTP = require('../utils/generateOtp');
const sendSMS = require('../services/smsService');
const sendEmailOTP = require('../services/emailService');
const { createUser, findUserByEmailOrPhone, verifyUserContact } = require('../models/user.model');
const { findOTP, deleteOTP ,storeOTP } = require('../models/otp.model');
const jwt = require('jsonwebtoken');

async function register(req, res) {
  const { name, email, phone, password, user_type, verify_with , terms_accepted } = req.body;

  if (!name || !password || !user_type || (!email && !phone)) {
    return res.status(400).json({ success: false, message: 'Required fields missing.' });
  }
  
  if (!terms_accepted) {
    return res.status(400).json({ success: false, message: 'You must accept the terms and conditions.' });
  }
  try {
    const existing = await findUserByEmailOrPhone(email, phone);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email or phone already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await createUser({
      name,
      email,
      phone,
      password: hashedPassword,
      user_type,
      terms_accepted
    });

    const otp = generateOTP();
    const expires_at = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    await storeOTP({
      user_id: user.id,
      otp,
      type: verify_with,
      expires_at,
    });

    if (verify_with === 'phone') {
      await sendSMS(phone, otp);
    } else if (verify_with === 'email') {
      await sendEmailOTP(email, otp);
    }

    res.status(201).json({
      success: true,
      message: `OTP sent to ${verify_with === 'phone' ? phone : email}`,
      user_id: user.id,
    });
  } catch (err) {
    console.error('❌ Register Error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}


async function verifyOtp(req, res) {
  const { user_id, otp, type } = req.body;

  if (!user_id || !otp || !type) {
    return res.status(400).json({ success: false, message: 'Missing fields.' });
  }

  try {
    const otpRecord = await findOTP(user_id, type);

    if (!otpRecord) {
      return res.status(404).json({ success: false, message: 'OTP not found or expired.' });
    }

    if (otpRecord.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP.' });
    }

    await verifyUserContact(user_id, type);
    await deleteOTP(user_id, type);

    res.status(200).json({ success: true, message: `${type} verified successfully.` });
  } catch (err) {
    console.error('❌ OTP Verification Error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

async function login(req, res){
  const { email, phone, password } = req.body;

  if ((!email && !phone) || !password) {
    return res.status(400).json({
      success: false,
      message: "Email or phone and password are required.",
    });
  }

  try {
    // Find user using either email or phone
    const user = await findUserByEmailOrPhone(email || null, phone || null);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please register first.",
      });
    }

    // Now validate if correct login type is used
    if (email && !user.email) {
      return res.status(400).json({
        success: false,
        message: "This user registered using phone. Please use phone to log in.",
      });
    }

    if (phone && !user.phone) {
      return res.status(400).json({
        success: false,
        message: "This user registered using email. Please use email to log in.",
      });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

    const token = jwt.sign(
      { id: user.id, user_type: user.user_type },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        user_type: user.user_type,
      },
    });

  } catch (err) {
    console.error("Login Error:", err.message);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};


module.exports = { register, verifyOtp, login };
