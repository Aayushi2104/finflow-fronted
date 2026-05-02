import { describe, it, expect } from 'vitest';
import { escapeHtml } from './sanitise.js';

describe('escapeHtml', () => {
  it('escapes < character', () => {
    expect(escapeHtml('<script>')).toBe('&lt;script&gt;');
  });

  it('escapes > character', () => {
    expect(escapeHtml('a > b')).toBe('a &gt; b');
  });

  it('escapes & character', () => {
    expect(escapeHtml('a & b')).toBe('a &amp; b');
  });

  it('escapes " character', () => {
    expect(escapeHtml('"hello"')).toBe('&quot;hello&quot;');
  });

  it("escapes ' character", () => {
    expect(escapeHtml("it's")).toBe('it&#x27;s');
  });

  it('escapes all special characters in a combined string', () => {
    expect(escapeHtml('<a href="test">it\'s & fun</a>')).toBe(
      '&lt;a href=&quot;test&quot;&gt;it&#x27;s &amp; fun&lt;/a&gt;'
    );
  });

  it('does not double-escape & when processing a string with &', () => {
    // & must be escaped first to avoid double-escaping
    expect(escapeHtml('a & b < c')).toBe('a &amp; b &lt; c');
  });

  it('returns plain strings unchanged', () => {
    expect(escapeHtml('hello world')).toBe('hello world');
  });

  it('returns empty string unchanged', () => {
    expect(escapeHtml('')).toBe('');
  });

  it('passes through non-string values unchanged', () => {
    expect(escapeHtml(null)).toBeNull();
    expect(escapeHtml(undefined)).toBeUndefined();
    expect(escapeHtml(42)).toBe(42);
  });
});
