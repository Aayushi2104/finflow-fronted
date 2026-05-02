/**
 * Validates that a numeric value falls within [min, max] bounds (inclusive).
 *
 * Returns null when the value is within bounds, or an error string
 * describing the allowed range when the value is out of bounds.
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
