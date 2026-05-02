import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate, formatTenure, validateBounds } from './formatters.js';

describe('formatCurrency', () => {
  it('formats a number as Indian Rupee currency', () => {
    const result = formatCurrency(100000);
    expect(result).toContain('₹');
    expect(result).toContain('1,00,000');
  });

  it('returns ₹0.00 for null', () => {
    expect(formatCurrency(null)).toBe('₹0.00');
  });

  it('returns ₹0.00 for NaN', () => {
    expect(formatCurrency(NaN)).toBe('₹0.00');
  });

  it('formats zero correctly', () => {
    const result = formatCurrency(0);
    expect(result).toContain('₹');
    expect(result).toContain('0');
  });
});

describe('formatDate', () => {
  it('formats a valid ISO date string', () => {
    const result = formatDate('2024-01-15');
    expect(result).toBe('15 Jan 2024');
  });

  it('returns — for null', () => {
    expect(formatDate(null)).toBe('—');
  });

  it('returns — for empty string', () => {
    expect(formatDate('')).toBe('—');
  });

  it('returns — for invalid date string', () => {
    expect(formatDate('not-a-date')).toBe('—');
  });

  it('formats a Date object', () => {
    const result = formatDate(new Date(2024, 0, 15)); // Jan 15, 2024
    expect(result).toBe('15 Jan 2024');
  });
});

describe('formatTenure', () => {
  it('formats 1 month as singular', () => {
    expect(formatTenure(1)).toBe('1 month');
  });

  it('formats multiple months as plural', () => {
    expect(formatTenure(12)).toBe('12 months');
    expect(formatTenure(24)).toBe('24 months');
  });

  it('returns — for null', () => {
    expect(formatTenure(null)).toBe('—');
  });

  it('returns — for NaN', () => {
    expect(formatTenure(NaN)).toBe('—');
  });
});

describe('validateBounds', () => {
  it('returns null when value is within bounds', () => {
    expect(validateBounds(50, 10, 100)).toBeNull();
  });

  it('returns null when value equals min', () => {
    expect(validateBounds(10, 10, 100)).toBeNull();
  });

  it('returns null when value equals max', () => {
    expect(validateBounds(100, 10, 100)).toBeNull();
  });

  it('returns error string when value is below min', () => {
    const result = validateBounds(5, 10, 100);
    expect(result).toBeTypeOf('string');
    expect(result).toContain('10');
    expect(result).toContain('100');
  });

  it('returns error string when value is above max', () => {
    const result = validateBounds(150, 10, 100);
    expect(result).toBeTypeOf('string');
    expect(result).toContain('10');
    expect(result).toContain('100');
  });
});
