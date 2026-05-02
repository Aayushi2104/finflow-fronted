import { format, parseISO, isValid } from 'date-fns';

/**
 * Formats a number as Indian Rupee currency.
 * Uses the Indian numbering system (e.g. ₹1,00,000.00).
 *
 * @param {number} amount - The amount to format
 * @returns {string}      - Formatted currency string
 *
 * Requirements: 6.3, 10.3
 */
export function formatCurrency(amount) {
  if (amount == null || isNaN(amount)) {
    return '₹0.00';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats a date string into a human-readable format (e.g. "23 Apr 2026").
 * Accepts ISO 8601 date strings or Date objects.
 *
 * @param {string|Date} dateStr - The date to format
 * @returns {string}            - Formatted date string, or '—' if invalid
 *
 * Requirements: 6.3, 10.3
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';

  try {
    const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
    if (!isValid(date)) return '—';
    return format(date, 'd MMM yyyy');
  } catch {
    return '—';
  }
}

/**
 * Formats a tenure in months into a readable string.
 * Examples: 1 -> "1 month", 12 -> "12 months", 24 -> "24 months"
 *
 * @param {number} months - The tenure in months
 * @returns {string}      - Formatted tenure string
 *
 * Requirements: 6.3, 10.3
 */
export function formatTenure(months) {
  if (months == null || isNaN(months)) return '—';
  const count = Number(months);
  return `${count} ${count === 1 ? 'month' : 'months'}`;
}

/**
 * Validates that a numeric value falls within [min, max] bounds.
 * Returns null when valid, or an error string with the allowed range when invalid.
 *
 * @param {number} value - The value to validate
 * @param {number} min   - Minimum allowed value (inclusive)
 * @param {number} max   - Maximum allowed value (inclusive)
 * @returns {string|null} - null if valid, error message string if invalid
 *
 * Requirements: 7.5, 7.6
 */
export function validateBounds(value, min, max) {
  if (value >= min && value <= max) {
    return null;
  }
  return `Value must be between ${min} and ${max}`;
}
