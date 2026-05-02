import { z } from 'zod';

/**
 * Zod schema for loan parameters in the EMI calculator.
 * Validates principal amount, annual interest rate, and loan tenure.
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 */
export const loanParamsSchema = z.object({
  principal: z
    .number({
      required_error: 'Principal amount is required',
      invalid_type_error: 'Principal amount must be a number',
    })
    .positive('Principal amount must be greater than zero')
    .min(0.01, 'Principal amount must be greater than zero'),
  
  annualRate: z
    .number({
      required_error: 'Interest rate is required',
      invalid_type_error: 'Interest rate must be a number',
    })
    .min(0.01, 'Interest rate must be between 0.01% and 100%')
    .max(100, 'Interest rate must be between 0.01% and 100%'),
  
  tenureMonths: z
    .number({
      required_error: 'Loan tenure is required',
      invalid_type_error: 'Loan tenure must be a number',
    })
    .positive('Loan tenure must be greater than zero')
    .int('Loan tenure must be a whole number')
    .min(1, 'Loan tenure must be greater than zero'),
});
