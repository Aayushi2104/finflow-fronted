import { describe, it, expect } from 'vitest';
import { signupSchema, loginSchema } from './authSchemas.js';

describe('signupSchema', () => {
  const validData = {
    fullName: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
  };

  it('accepts valid signup data', () => {
    const result = signupSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('rejects empty fullName', () => {
    const result = signupSchema.safeParse({ ...validData, fullName: '' });
    expect(result.success).toBe(false);
  });

  it('rejects invalid email', () => {
    const result = signupSchema.safeParse({ ...validData, email: 'not-an-email' });
    expect(result.success).toBe(false);
  });

  it('rejects email without @', () => {
    const result = signupSchema.safeParse({ ...validData, email: 'nodomain' });
    expect(result.success).toBe(false);
  });

  it('accepts valid email formats', () => {
    const result = signupSchema.safeParse({ ...validData, email: 'user@domain.co.uk' });
    expect(result.success).toBe(true);
  });

  it('rejects password shorter than 8 characters', () => {
    const result = signupSchema.safeParse({ ...validData, password: 'short' });
    expect(result.success).toBe(false);
  });

  it('accepts password with exactly 8 characters', () => {
    const result = signupSchema.safeParse({ ...validData, password: '12345678' });
    expect(result.success).toBe(true);
  });

  it('accepts password longer than 8 characters', () => {
    const result = signupSchema.safeParse({ ...validData, password: 'averylongpassword' });
    expect(result.success).toBe(true);
  });
});

describe('loginSchema', () => {
  const validData = {
    email: 'john@example.com',
    password: 'anypassword',
  };

  it('accepts valid login data', () => {
    const result = loginSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('rejects invalid email', () => {
    const result = loginSchema.safeParse({ ...validData, email: 'bad-email' });
    expect(result.success).toBe(false);
  });

  it('rejects empty password', () => {
    const result = loginSchema.safeParse({ ...validData, password: '' });
    expect(result.success).toBe(false);
  });

  it('accepts password of length 1', () => {
    const result = loginSchema.safeParse({ ...validData, password: 'x' });
    expect(result.success).toBe(true);
  });
});
