/**
 * LoginPage — login form for registered users.
 *
 * - Uses React Hook Form + loginSchema (Zod) for validation
 * - On success dispatches setUser and navigates to /dashboard (APPLICANT) or /admin/dashboard (ADMIN)
 * - Shows error message below form on failure (without clearing email field)
 * - Disables submit button and shows Spinner while request is in-flight
 * - Redirects already-authenticated users to their role-appropriate dashboard
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7
 */

import { Link, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDispatch, useSelector } from 'react-redux';
import { loginSchema } from '../../schemas/authSchemas';
import { useLogin } from '../../hooks/useAuth';
import { setUser, selectIsAuthenticated, selectRole } from '../../store/slices/authSlice';
import Input from '../../components/shared/Input';
import Button from '../../components/shared/Button';
import FinFlowLogo from '../../components/shared/FinFlowLogo.jsx';

export default function LoginPage() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const role = useSelector(selectRole);

  // Redirect already-authenticated users to their role-appropriate dashboard
  if (isAuthenticated) {
    const dashboardPath = role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }

  return <LoginForm />;
}

function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const signupSuccessMessage = location.state?.signupSuccess;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    getValues,
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const loginMutation = useLogin();

  const onSubmit = (data) => {
    loginMutation.mutate(data, {
      onSuccess: async (responseData) => {
        // Store user in Redux (and localStorage via the slice)
        dispatch(setUser(responseData));

        const destination = responseData.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';
        navigate(destination, { replace: true });
      },
      onError: (err) => {
        // Show error below form without clearing the email field
        setError('root', {
          message: err?.message ?? 'Login failed. Please check your credentials.',
        });
        // Note: email field value is preserved because we only set a root error,
        // not a field-level error that would reset the field.
      },
    });
  };

  const isSubmitting = loginMutation.isPending;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo / brand */}
        <Link to="/" className="flex justify-center items-center mb-6">
          <FinFlowLogo size={40} showText={true} />
        </Link>

        <h1 className="text-center text-2xl font-bold text-gray-900">
          Sign in to your account
        </h1>
        <p className="mt-2 text-center text-sm text-gray-600">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-medium text-blue-600 hover:text-blue-500">
            Sign up
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm rounded-lg sm:px-10 border border-gray-200">
          {signupSuccessMessage && (
            <div
              role="status"
              className="mb-5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3"
            >
              <p className="text-sm text-emerald-700">{signupSuccessMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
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
              autoComplete="current-password"
              placeholder="Your password"
              error={errors.password?.message}
              {...register('password')}
            />

            {/* Root / server error — shown below form, email field is NOT cleared */}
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
              Sign In
            </Button>
          </form>

          {/* Forgot password placeholder — not in spec but common UX */}
          <div className="mt-4 text-center">
            <Link
              to="/"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
