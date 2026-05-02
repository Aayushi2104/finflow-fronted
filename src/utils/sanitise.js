/**
 * Escapes HTML special characters in a string to prevent XSS attacks.
 *
 * Replaces the following characters with their HTML entity equivalents:
 *   &  ->  &amp;
 *   <  ->  &lt;
 *   >  ->  &gt;
 *   "  ->  &quot;
 *   '  ->  &#x27;
 *
 * @param {string} str - The string to escape
 * @returns {string}   - The escaped string safe for insertion into HTML text content
 *
 * Requirements: 21.1, 21.2, 21.3
 */
export function escapeHtml(str) {
  if (typeof str !== 'string') {
    return str;
  }

  return str
    .replace(/&/g, '&amp;')   // Must be first to avoid double-escaping
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}
