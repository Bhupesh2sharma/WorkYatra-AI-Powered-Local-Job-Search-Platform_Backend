/**
 * Generates a numeric One-Time Password (OTP) of a specified length.
 * 
 * @param {number} [length=6] - The desired length of the OTP. Defaults to 6 if not provided.
 * @returns {string} A string representing the OTP, padded with leading zeros if necessary.
 * 
 * @example
 * // Generate a 6-digit OTP (default)
 * const otp = generateOTP();
 * console.log(otp); // e.g., "034582"
 * 
 * @example
 * // Generate an 8-digit OTP
 * const otp8 = generateOTP(8);
 * console.log(otp8); // e.g., "01234567"
 */
function generateOTP(length = 6) {
  return Math.floor(Math.random() * Math.pow(10, length)).toString().padStart(length, '0');
}

module.exports = generateOTP;
