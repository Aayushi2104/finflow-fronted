import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { applicationSchema } from '../../schemas/applicationSchemas.js';
import {
  useApplication,
  useUpdateApplication,
  useSubmitApplication,
} from '../../hooks/useApplications.js';
import { useProducts } from '../../hooks/useAuth.js';
import { formatCurrency, formatDate, formatTenure } from '../../utils/formatters.js';
import EmiCalculator from '../../components/features/EmiCalculator.jsx';
import Input from '../../components/shared/Input.jsx';
import Button from '../../components/shared/Button.jsx';
import Spinner from '../../components/shared/Spinner.jsx';
import ErrorMessage from '../../components/shared/ErrorMessage.jsx';
import StatusBadge from '../../components/shared/StatusBadge.jsx';

/**
 * EditApplicationPage — edit or view a loan application.
 *
 * Requirements: 9.1–9.7
 */

const EMPLOYMENT_TYPES = [
  { value: 'SALARIED', label: 'Salaried' },
  { value: 'SELF_EMPLOYED', label: 'Self Employed' },
  { value: 'BUSINESS_OWNER', label: 'Business Owner' },
  { value: 'FREELANCER', label: 'Freelancer' },
];

/** Read-only field display */
function ReadOnlyField({ label, value }) {
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="text-xs font-medium uppercase tracking-wide text-gray-500 truncate">{label}</span>
      <span className="text-sm text-gray-900 break-words">{value ?? '—'}</span>
    </div>
  );
}

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Max allowed DOB = today (no future dates)
  const today = new Date().toISOString().split('T')[0];

  const { data: products } = useProducts();
  const [selectedProduct, setSelectedProduct] = useState(null);

  const {
    data: application,
    isLoading,
    isError,
    error: fetchError,
    refetch,
  } = useApplication(id);

  const updateApplication = useUpdateApplication();
  const submitApplication = useSubmitApplication();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(applicationSchema),
  });

  // Pre-populate form when data loads
  useEffect(() => {
    if (application) {
      reset({
        fullName: application.fullName ?? '',
        phone: application.phone ?? '',
        address: (application.address ?? '').split(' [DOB:')[0].trim(),
        dateOfBirth: application.dateOfBirth ?? '',
        employmentType: application.employmentType ?? '',
        employerName: application.employerName ?? '',
        monthlyIncome: application.monthlyIncome ?? undefined,
        loanAmount: application.loanAmount ?? undefined,
        tenureMonths: application.tenureMonths ?? undefined,
        loanPurpose: application.loanPurpose ?? '',
        interestRate: application.interestRate ?? undefined,
        emiAmount: application.emiAmount ?? undefined,
      });

      // Try to find a matching product based on interest rate or other criteria
      if (products && application.interestRate) {
        const matching = products.find(p => p.interestRate === application.interestRate);
        if (matching) setSelectedProduct(matching);
      }
    }
  }, [application, reset, products]);

  // Update interest rate when product is manually changed
  useEffect(() => {
    if (selectedProduct) {
      setValue('interestRate', selectedProduct.interestRate);
    }
  }, [selectedProduct, setValue]);

  const loanAmount = watch('loanAmount');
  const interestRate = watch('interestRate');
  const tenureMonths = watch('tenureMonths');

  const handleEmiChange = useCallback(
    (emi) => {
      if (emi !== null && emi > 0) {
        setValue('emiAmount', emi, { shouldValidate: false });
      }
    },
    [setValue]
  );

  const isMutating = updateApplication.isPending || submitApplication.isPending;

  const handleSave = handleSubmit(async (data) => {
    try {
      await updateApplication.mutateAsync({ id, body: data });
      toast.success('Application saved successfully');
    } catch {
      // error shown below
    }
  });

  const handleSubmitApp = async () => {
    try {
      await submitApplication.mutateAsync(id);
      navigate(`/applications/${id}`);
    } catch {
      // error shown below
    }
  };

  const saveError =
    updateApplication.error?.response?.data?.message ??
    updateApplication.error?.message ??
    null;

  const submitError =
    submitApplication.error?.response?.data?.message ??
    submitApplication.error?.message ??
    null;

  const serverError = saveError ?? submitError;

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  // Fetch error
  if (isError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <ErrorMessage
          message={fetchError?.message ?? 'Failed to load application.'}
          onRetry={refetch}
        />
      </div>
    );
  }

  const isDraft = application?.status === 'DRAFT';

  // ── Read-only view for non-DRAFT applications ──────────────────────────────
  if (!isDraft) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Application Details</h1>
          <StatusBadge status={application.status} />
        </div>

        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This application is in <strong>{application.status}</strong> status and cannot be edited.
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm sm:grid-cols-2">
          <ReadOnlyField label="Full Name" value={application.fullName} />
          <ReadOnlyField label="Phone" value={application.phone} />
          <ReadOnlyField label="Address" value={(application.address ?? '').split(' [DOB:')[0].trim() || '—'} />
          <ReadOnlyField label="Date of Birth" value={formatDate(application.dateOfBirth)} />
          <ReadOnlyField label="Employment Type" value={application.employmentType} />
          <ReadOnlyField label="Employer Name" value={application.employerName} />
          <ReadOnlyField label="Monthly Income" value={formatCurrency(application.monthlyIncome)} />
          <ReadOnlyField label="Loan Amount" value={formatCurrency(application.loanAmount)} />
          <ReadOnlyField label="Tenure" value={formatTenure(application.tenureMonths)} />
          <ReadOnlyField label="Loan Purpose" value={application.loanPurpose} />
          <ReadOnlyField label="Interest Rate" value={application.interestRate ? `${application.interestRate}% p.a.` : '—'} />
          <ReadOnlyField label="EMI Amount" value={formatCurrency(application.emiAmount)} />
        </div>
      </div>
    );
  }

  // ── Editable form for DRAFT applications ──────────────────────────────────
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Edit Application</h1>
        <StatusBadge status={application.status} />
      </div>

      <form noValidate className="flex flex-col gap-6">
        {/* Personal Information */}
        <section className="flex flex-col gap-4">
          <h2 className="border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
            Personal Information
          </h2>

          <Input
            label="Full Name"
            type="text"
            error={errors.fullName?.message}
            {...register('fullName')}
          />

          <Input
            label="Phone Number"
            type="tel"
            error={errors.phone?.message}
            {...register('phone')}
          />

          <Input
            label="Address"
            type="text"
            error={errors.address?.message}
            {...register('address')}
          />

          <Input
            label="Date of Birth"
            type="date"
            max={today}
            error={errors.dateOfBirth?.message}
            {...register('dateOfBirth')}
          />
        </section>

        {/* Employment Information */}
        <section className="flex flex-col gap-4">
          <h2 className="border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
            Employment Information
          </h2>

          <div className="flex flex-col gap-1">
            <label htmlFor="employmentType" className="text-sm font-medium text-gray-700">
              Employment Type
            </label>
            <select
              id="employmentType"
              className={[
                'block w-full rounded-md border px-3 py-2 text-sm text-gray-900',
                'min-h-[44px] sm:min-h-0',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
                errors.employmentType
                  ? 'border-red-500 focus-visible:ring-red-500'
                  : 'border-gray-300 focus-visible:ring-blue-500',
                'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50',
              ]
                .filter(Boolean)
                .join(' ')}
              {...register('employmentType')}
            >
              <option value="">Select employment type</option>
              {EMPLOYMENT_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.employmentType && (
              <p role="alert" className="text-xs text-red-600">
                {errors.employmentType.message}
              </p>
            )}
          </div>

          <Input
            label="Employer Name"
            type="text"
            error={errors.employerName?.message}
            {...register('employerName')}
          />

          <Input
            label="Monthly Income (₹)"
            type="number"
            error={errors.monthlyIncome?.message}
            {...register('monthlyIncome', { valueAsNumber: true })}
          />
        </section>

        {/* Loan Details */}
        <section className="flex flex-col gap-4">
          <h2 className="border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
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
          </div>

          <Input
            label="Loan Amount (₹)"
            type="number"
            error={errors.loanAmount?.message}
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
            error={errors.tenureMonths?.message}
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
            error={errors.loanPurpose?.message}
            {...register('loanPurpose')}
          />

          <Input
            label="Interest Rate (% p.a.)"
            type="number"
            step="0.01"
            error={errors.interestRate?.message}
            readOnly={!!selectedProduct}
            className={selectedProduct ? 'bg-gray-50 cursor-not-allowed opacity-80 font-semibold' : ''}
            {...register('interestRate', { valueAsNumber: true })}
          />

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

        {/* Action buttons */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            loading={updateApplication.isPending}
            disabled={isMutating}
            onClick={handleSave}
          >
            Save Draft
          </Button>
          <Button
            type="button"
            loading={submitApplication.isPending}
            disabled={isMutating}
            onClick={handleSubmitApp}
          >
            Submit Application
          </Button>
        </div>
      </form>
    </div>
  );
}
