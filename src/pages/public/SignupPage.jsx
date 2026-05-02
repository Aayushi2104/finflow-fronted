/**
 * SignupPage — user registration form for new Applicant accounts.
 *
 * - Uses React Hook Form + signupSchema (Zod) for validation
 * - On submit calls useSignup mutation
 * - On success navigates to /login so the user can sign in explicitly
 * - Shows error message below form on failure (without clearing entered values)
 * - Disables submit button and shows Spinner while request is in-flight
 * - Redirects already-authenticated users to their role-appropriate dashboard
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7
 */
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSelector } from 'react-redux';
import { signupSchema } from '../../schemas/authSchemas';
import { useSignup } from '../../hooks/useAuth';
import { selectIsAuthenticated, selectRole } from '../../store/slices/authSlice';
import Input from '../../components/shared/Input';
import Button from '../../components/shared/Button';
import FinFlowLogo from '../../components/shared/FinFlowLogo.jsx';

export default function SignupPage() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const role = useSelector(selectRole);

  // Redirect already-authenticated users to their dashboard
  if (isAuthenticated) {
    const dashboardPath = role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }

  return <SignupForm />;
}

function SignupForm() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
    },
  });

  const signupMutation = useSignup();

  const onSubmit = (data) => {
    signupMutation.mutate(data, {
      onSuccess: () => {
        navigate('/login', {
          replace: true,
          state: {
            signupSuccess: 'Account created successfully. Please log in to continue.',
          },
        });
      },
      onError: (err) => {
        // Show error below form without clearing entered values
        setError('root', {
          message: err?.message ?? 'Signup failed. Please try again.',
        });
      },
    });
  };

  const isSubmitting = signupMutation.isPending;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo / brand */}
        <Link to="/" className="flex justify-center items-center mb-6">
          <FinFlowLogo size={40} showText={true} />
        </Link>

        <h1 className="text-center text-2xl font-bold text-gray-900">
          Create your account
        </h1>
        <p className="mt-2 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">
            Sign in
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm rounded-lg sm:px-10 border border-gray-200">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {/* Full Name */}
            <Input
              label="Full Name"
              type="text"
              autoComplete="name"
              placeholder="Jane Doe"
              error={errors.fullName?.message}
              {...register('fullName')}
            />

            {/* Email */}
            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="jane@example.com"
              error={errors.email?.message}
              {...register('email')}
            />

            {/* Password */}
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              error={errors.password?.message}
              {...register('password')}
            />

            {/* Root / server error */}
            {errors.root && (
              <div role="alert" className="rounded-md bg-red-50 border border-red-200 px-4 py-3">
                <p className="text-sm text-red-700">{errors.root.message}</p>
              </div>
            )}

            {/* Submit */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              disabled={isSubmitting}
              className="w-full"
            >
              Create Account
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
