import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loanParamsSchema } from '../../../schemas/emiSchemas';
import Input from '../../shared/Input';
import Button from '../../shared/Button';
import TenureInput from './TenureInput';

/**
 * EMICalculatorForm — input form for loan parameters with validation.
 *
 * This component provides a form for users to input loan parameters (principal,
 * annual interest rate, and tenure) with real-time validation using React Hook Form
 * and Zod schema validation. It integrates the TenureInput component for flexible
 * tenure input with unit conversion.
 *
 * Props:
 *   onCalculate    {function} Required. Callback when form is submitted with valid data.
 *                              Signature: (params: LoanParams) => void
 *                              where LoanParams = { principal, annualRate, tenureMonths }
 *   initialValues  {object}   Optional. Initial values for the form fields.
 *                              Shape: { principal?, annualRate?, tenureMonths? }
 *
 * Features:
 *   - React Hook Form for form state management
 *   - Zod schema validation with custom error messages
 *   - Real-time validation feedback on blur and submit
 *   - Inline error messages below each field
 *   - Tenure input with months/years unit toggle
 *   - Keyboard accessible with proper tab order
 *   - Minimum 44px touch targets on mobile devices
 *
 * Accessibility:
 *   - All inputs have associated labels
 *   - Error messages announced via role="alert"
 *   - Proper tab order: principal → rate → tenure → calculate button
 *   - Form submission on Enter key
 *
 * Requirements: 1.1, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 8.1, 10.1, 10.2
 */
export default function EMICalculatorForm({ onCalculate, initialValues = {} }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loanParamsSchema),
    defaultValues: {
      principal: initialValues.principal ?? '',
      annualRate: initialValues.annualRate ?? '',
      tenureMonths: initialValues.tenureMonths ?? 0,
    },
    mode: 'onBlur', // Validate on blur for real-time feedback
  });

  const onSubmit = (data) => {
    // Convert string inputs to numbers (React Hook Form may pass strings from inputs)
    const params = {
      principal: Number(data.principal),
      annualRate: Number(data.annualRate),
      tenureMonths: Number(data.tenureMonths),
    };
    onCalculate(params);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
      noValidate // Use custom validation via Zod
    >
      {/* Principal Amount Input */}
      <Input
        label="Principal Amount"
        type="number"
        placeholder="Enter loan amount"
        error={errors.principal?.message}
        min="0"
        step="0.01"
        {...register('principal', { valueAsNumber: true })}
      />

      {/* Annual Interest Rate Input */}
      <Input
        label="Annual Interest Rate (%)"
        type="number"
        placeholder="Enter interest rate"
        error={errors.annualRate?.message}
        min="0"
        max="100"
        step="0.01"
        {...register('annualRate', { valueAsNumber: true })}
      />

      {/* Tenure Input with Unit Toggle */}
      <Controller
        name="tenureMonths"
        control={control}
        render={({ field }) => (
          <TenureInput
            value={field.value}
            onChange={field.onChange}
            error={errors.tenureMonths?.message}
            label="Loan Tenure"
          />
        )}
      />

      {/* Calculate Button */}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={isSubmitting}
        className="w-full"
      >
        Calculate EMI
      </Button>
    </form>
  );
}
