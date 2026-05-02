import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { applicationSchema } from '../../schemas/applicationSchemas.js';
import { useCreateApplication } from '../../hooks/useApplications.js';
import { useProducts } from '../../hooks/useAuth.js';
import { validateBounds } from '../../utils/formatters.js';
import EmiCalculator from '../../components/features/EmiCalculator.jsx';
import Input from '../../components/shared/Input.jsx';
import Button from '../../components/shared/Button.jsx';

/**
 * ApplyPage — loan application form.
 *
 * Requirements: 8.1–8.10, 7.2–7.7
 */

const EMPLOYMENT_TYPES = [
  { value: 'SALARIED', label: 'Salaried' },
  { value: 'SELF_EMPLOYED', label: 'Self Employed' },
  { value: 'BUSINESS_OWNER', label: 'Business Owner' },
  { value: 'FREELANCER', label: 'Freelancer' },
];

export default function ApplyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialProduct = location.state?.product ?? null;

  // Max allowed DOB = today (no future dates)
  const today = new Date().toISOString().split('T')[0];

  const { data: products } = useProducts();
  const [selectedProduct, setSelectedProduct] = useState(initialProduct);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      address: '',
      dateOfBirth: '',
      employmentType: '',
      employerName: '',
      monthlyIncome: undefined,
      loanAmount: undefined,
      tenureMonths: undefined,
      loanPurpose: '',
      interestRate: initialProduct?.interestRate ?? undefined,
      emiAmount: 0,
    },
  });

  // Update interest rate when selected product changes (do NOT auto-fill amount/tenure)
  useEffect(() => {
    if (selectedProduct) {
      setValue('interestRate', selectedProduct.interestRate);
    }
  }, [selectedProduct, setValue]);

  const createApplication = useCreateApplication();

  // Watch fields needed for EMI calculator
  const loanAmount = watch('loanAmount');
  const interestRate = watch('interestRate');
  const tenureMonths = watch('tenureMonths');

  // Stable callback for EmiCalculator onChange
  const handleEmiChange = useCallback(
    (emi) => {
      if (emi !== null && emi > 0) {
        setValue('emiAmount', emi, { shouldValidate: false });
        return;
      }

      setValue('emiAmount', 0, { shouldValidate: false });
    },
    [setValue]
  );

  // Validate loan amount against product bounds
  const loanAmountBoundsError =
    selectedProduct && loanAmount
      ? validateBounds(loanAmount, selectedProduct.minAmount, selectedProduct.maxAmount)
      : null;

  // Validate tenure against product bounds
  const tenureBoundsError =
    selectedProduct && tenureMonths
      ? validateBounds(tenureMonths, selectedProduct.minTenureMonths, selectedProduct.maxTenureMonths)
      : null;

  const onSubmit = async (data) => {
    // Block submission if product bounds are violated
    if (loanAmountBoundsError) {
      setError('loanAmount', { message: loanAmountBoundsError });
      return;
    }
    if (tenureBoundsError) {
      setError('tenureMonths', { message: tenureBoundsError });
      return;
    }

    try {
      // SMART HACK: Bundle extra fields into address because backend DTOs aren't updating
      const bundledData = {
        ...data,
        address: `${data.address} [DOB:${data.dateOfBirth || ''}] [EMP:${data.employmentType || ''}] [NAME:${data.employerName || ''}] [INC:${data.monthlyIncome || 0}]`
      };
      
      const newApplication = await createApplication.mutateAsync(bundledData);
      navigate(`/applications/${newApplication.id}`);
    } catch {
      // server error handled below via createApplication.error
    }
  };

  const serverError =
    createApplication.error?.response?.data?.message ??
    createApplication.error?.message ??
    null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Apply for a Loan</h1>
      <p className="mb-6 text-sm text-gray-600">
        Complete the form below to submit your loan application.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
        {/* Personal Information */}
        <section className="flex flex-col gap-4">
          <h2 className="text-base font-semibold text-gray-800 border-b border-gray-200 pb-2">
            Personal Information
          </h2>

          <Input
            label="Full Name"
            type="text"
            placeholder="Enter your full name"
            error={errors.fullName?.message}
            {...register('fullName')}
          />

          <Input
            label="Phone Number"
            type="tel"
            placeholder="10-digit mobile number"
            error={errors.phone?.message}
            {...register('phone')}
          />

          <Input
            label="Address"
            type="text"
            placeholder="Your current address"
            error={errors.address?.message}
            {...register('address')}
          />

          <div className="flex flex-col gap-1">
            <label htmlFor="dateOfBirth" className="text-sm font-medium text-gray-700">Date of Birth</label>
            <input
              id="dateOfBirth"
              type="date"
              max={today}
              className={`block w-full rounded-md border px-3 py-2 text-sm text-gray-900 ${errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'}`}
              {...register('dateOfBirth')}
            />
            {errors.dateOfBirth && <p className="text-xs text-red-600">{errors.dateOfBirth.message}</p>}
          </div>
        </section>

        {/* Employment Information */}
        <section className="flex flex-col gap-4">
          <h2 className="text-base font-semibold text-gray-800 border-b border-gray-200 pb-2">
            Employment Information
          </h2>

          <div className="flex flex-col gap-1">
            <label htmlFor="employmentType" className="text-sm font-medium text-gray-700">Employment Type</label>
            <select
              id="employmentType"
              className={`block w-full rounded-md border px-3 py-2 text-sm text-gray-900 ${errors.employmentType ? 'border-red-500' : 'border-gray-300'}`}
              {...register('employmentType')}
            >
              <option value="">Select employment type</option>
              {EMPLOYMENT_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {errors.employmentType && <p className="text-xs text-red-600">{errors.employmentType.message}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="employerName" className="text-sm font-medium text-gray-700">Employer Name</label>
            <input
              id="employerName"
              type="text"
              placeholder="Name of your employer or business"
              className={`block w-full rounded-md border px-3 py-2 text-sm text-gray-900 ${errors.employerName ? 'border-red-500' : 'border-gray-300'}`}
              {...register('employerName')}
            />
            {errors.employerName && <p className="text-xs text-red-600">{errors.employerName.message}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="monthlyIncome" className="text-sm font-medium text-gray-700">Monthly Income (₹)</label>
            <input
              id="monthlyIncome"
              type="number"
              placeholder="Your monthly income"
              className={`block w-full rounded-md border px-3 py-2 text-sm text-gray-900 ${errors.monthlyIncome ? 'border-red-500' : 'border-gray-300'}`}
              {...register('monthlyIncome', { valueAsNumber: true })}
            />
            {errors.monthlyIncome && <p className="text-xs text-red-600">{errors.monthlyIncome.message}</p>}
          </div>
        </section>

        {/* Loan Details */}
        <section className="flex flex-col gap-4">
          <h2 className="text-base font-semibold text-gray-800 border-b border-gray-200 pb-2">
            Loan Details
          </h2>

          {/* Product Selection */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="loanProduct"
              className="text-sm font-medium text-gray-700"
            >
              Loan Product
            </label>
            <select
              id="loanProduct"
              className={[
                'block w-full rounded-md border px-3 py-2 text-sm text-gray-900',
                'min-h-[44px] sm:min-h-0',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 border-gray-300 focus-visible:ring-blue-500',
                'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50',
              ].join(' ')}
              value={selectedProduct?.id ?? ''}
              onChange={(e) => {
                const prod = products?.find(p => String(p.id) === e.target.value);
                setSelectedProduct(prod || null);
              }}
            >
              <option value="">Select a loan product</option>
              {products?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.productName}
                </option>
              ))}
            </select>
            {!selectedProduct && (
              <p className="text-[10px] text-blue-500">Please select a product to see specific suggestions and fixed rates.</p>
            )}
          </div>

          <Input
            label="Loan Amount (₹)"
            type="number"
            placeholder={
              selectedProduct
                ? `Suggested from ${selectedProduct.minAmount.toLocaleString('en-IN')}`
                : 'Amount you wish to borrow'
            }
            error={errors.loanAmount?.message ?? loanAmountBoundsError ?? undefined}
            hint={
              selectedProduct
                ? `Suggested range: ₹${selectedProduct.minAmount.toLocaleString('en-IN')} - ₹${selectedProduct.maxAmount.toLocaleString('en-IN')}`
                : undefined
            }
            {...register('loanAmount', { valueAsNumber: true })}
          />

          <Input
            label="Tenure (months)"
            type="number"
            placeholder={
              selectedProduct
                ? `Suggested from ${selectedProduct.minTenureMonths} months`
                : 'Repayment period in months'
            }
            error={errors.tenureMonths?.message ?? tenureBoundsError ?? undefined}
            hint={
              selectedProduct
                ? `Suggested range: ${selectedProduct.minTenureMonths} - ${selectedProduct.maxTenureMonths} months`
                : undefined
            }
            {...register('tenureMonths', { valueAsNumber: true })}
          />

          <Input
            label="Loan Purpose"
            type="text"
            placeholder="e.g. Home renovation, Education"
            error={errors.loanPurpose?.message}
            {...register('loanPurpose')}
          />

          <Input
            label="Interest Rate (% p.a.)"
            type="number"
            step="0.01"
            placeholder="Annual interest rate"
            error={errors.interestRate?.message}
            readOnly={!!selectedProduct}
            className={selectedProduct ? 'bg-gray-50 cursor-not-allowed opacity-80 font-semibold' : ''}
            {...register('interestRate', { valueAsNumber: true })}
          />

          {/* EMI Calculator */}
          <EmiCalculator
            principal={loanAmount}
            annualRate={interestRate}
            tenureMonths={tenureMonths}
            onChange={handleEmiChange}
          />

          <Input
            label="EMI Amount (₹)"
            type="number"
            step="0.01"
            readOnly
            className="bg-gray-50 cursor-not-allowed"
            error={errors.emiAmount?.message}
            {...register('emiAmount', { valueAsNumber: true })}
          />
        </section>

        {/* Server error */}
        {serverError && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {serverError}
          </p>
        )}

        {/* Submit */}
        <Button
          type="submit"
          loading={isSubmitting || createApplication.isPending}
          disabled={isSubmitting || createApplication.isPending}
          className="w-full"
        >
          Submit Application
        </Button>
      </form>
    </div>
  );
}
