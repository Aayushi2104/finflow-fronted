import { z } from 'zod';
import { differenceInYears, parseISO } from 'date-fns';

/**
 * Zod schema for the loan application form.
 * Validates all required fields including personal info, employment details,
 * and loan parameters.
 *
 * Requirements: 8.5, 8.6, 8.7, 8.8
 */
export const applicationSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),

  // Exactly 10 decimal digits (Requirement 8.6)
  phone: z.string().regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),

  address: z.string().min(1, 'Address is required'),

  // Applicant must be at least 18 years old (Requirement 8.8)
  dateOfBirth: z.string().refine(
    (dob) => differenceInYears(new Date(), parseISO(dob)) >= 18,
    'Must be at least 18 years old'
  ),

  employmentType: z.string().min(1, 'Employment type is required'),
  employerName: z.string().min(1, 'Employer name is required'),

  // Monthly income must be a positive number (Requirement 8.7)
  monthlyIncome: z.number().positive('Monthly income must be a positive number'),

  loanAmount: z.number().positive('Loan amount must be positive'),

  // Tenure must be a positive integer
  tenureMonths: z.number().int().positive('Tenure must be a positive integer'),

  loanPurpose: z.string().min(1, 'Loan purpose is required'),

  interestRate: z.number().positive(),
  emiAmount: z.number().positive(),
});
