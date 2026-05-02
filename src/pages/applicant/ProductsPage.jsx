import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../hooks/useAuth.js';
import Button from '../../components/shared/Button.jsx';
import Spinner from '../../components/shared/Spinner.jsx';
import ErrorMessage from '../../components/shared/ErrorMessage.jsx';
import { formatCurrency } from '../../utils/formatters.js';

/**
 * ProductsPage — displays all available loan products.
 *
 * Requirements: 7.1, 7.2
 */
export default function ProductsPage() {
  const navigate = useNavigate();
  const { data: products, isLoading, isError, error, refetch } = useProducts();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <ErrorMessage
          message={error?.message ?? 'Failed to load loan products.'}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Loan Products</h1>

      {(!products || products.length === 0) ? (
        <p className="text-gray-500">No loan products are available at this time.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2" aria-label="Available loan products">
          {products.map((product) => (
            <li
              key={product.id ?? product.productName}
              className="flex flex-col rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
            >
              {/* Product name */}
              <h2 className="text-lg font-semibold text-gray-900">{product.productName}</h2>

              {/* Description */}
              {product.description && (
                <p className="mt-1 text-sm text-gray-600">{product.description}</p>
              )}

              {/* Details grid */}
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Min Amount
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-800">
                    {formatCurrency(product.minAmount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Max Amount
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-800">
                    {formatCurrency(product.maxAmount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Min Tenure
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-800">
                    {product.minTenureMonths} months
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Max Tenure
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-800">
                    {product.maxTenureMonths} months
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Interest Rate
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-800">
                    {product.interestRate}% p.a.
                  </dd>
                </div>
              </dl>

              {/* Apply button */}
              <div className="mt-6">
                <Button
                  className="w-full"
                  onClick={() => navigate('/apply', { state: { product } })}
                >
                  Apply
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
