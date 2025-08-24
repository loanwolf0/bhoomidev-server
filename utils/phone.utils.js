// utils/phoneUtils.js

/**
 * Normalize a phone number into DB format: +91XXXXXXXXXX
 * Removes all non-digits and ensures it starts with a +
 */
const normalizePhone = (phone) => {
  if (!phone) return '';
  // keep only digits
  const digits = phone.replace(/\D/g, '');
  // prepend + if not already there
  return digits.startsWith('+') ? digits : `+${digits}`;
};

/**
 * Format a normalized phone for display: +91 34567-89874
 */
const formatPhoneDisplay = (phone) => {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, ''); // strip everything except digits
  
  // Example for Indian 10-digit numbers with +91
  if (digits.length === 12 && digits.startsWith('91')) {
    const countryCode = digits.slice(0, 2); // 91
    const part1 = digits.slice(2, 7);       // 34567
    const part2 = digits.slice(7);          // 89874
    return `+${countryCode} ${part1}-${part2}`;
  }

  // fallback to just adding + and returning
  return `+${digits}`;
};

module.exports = {
  normalizePhone,
  formatPhoneDisplay
};
