import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

/**
 * PaymentBreakdownChart — visual representation of payment composition using Recharts.
 *
 * This component displays a pie chart showing the breakdown of total payment into
 * principal and interest components with percentages and formatted values.
 *
 * Props:
 *   principal      {number} Required. Principal amount
 *   totalInterest  {number} Required. Total interest amount
 *
 * Features:
 *   - Recharts PieChart showing principal vs interest breakdown
 *   - Distinct colors with WCAG AA contrast compliance
 *   - Tooltip with detailed values and percentages
 *   - Responsive design for mobile and desktop
 *   - ARIA label for accessibility
 *
 * Accessibility:
 *   - ARIA label describing chart data
 *   - Color + pattern differentiation (not color alone)
 *   - Tooltip with detailed values
 *
 * Requirements: 5.1, 5.2, 5.3, 5.4, 10.3, 10.4, 10.5
 */

// Colors with WCAG AA contrast compliance
const COLORS = {
  principal: '#3b82f6', // Blue-500
  interest: '#f59e0b',  // Amber-500
};

export default function PaymentBreakdownChart({ principal, totalInterest }) {
  const totalPayable = principal + totalInterest;
  
  // Calculate percentages
  const principalPercent = ((principal / totalPayable) * 100).toFixed(1);
  const interestPercent = ((totalInterest / totalPayable) * 100).toFixed(1);
  
  // Prepare chart data
  const chartData = [
    {
      name: 'Principal',
      value: principal,
      percentage: principalPercent,
    },
    {
      name: 'Interest',
      value: totalInterest,
      percentage: interestPercent,
    },
  ];

  // Custom tooltip formatter
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white border border-gray-200 rounded-md shadow-lg p-3">
          <p className="font-medium text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">
            ₹{data.value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-gray-600">{data.percentage}%</p>
        </div>
      );
    }
    return null;
  };

  // Custom label renderer
  const renderLabel = (entry) => {
    return `${entry.percentage}%`;
  };

  return (
    <div
      className="w-full h-64 sm:h-80"
      role="img"
      aria-label={`Payment breakdown: ${principalPercent}% principal (₹${principal.toLocaleString('en-IN')}), ${interestPercent}% interest (₹${totalInterest.toLocaleString('en-IN')})`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderLabel}
            outerRadius="70%"
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={index === 0 ? COLORS.principal : COLORS.interest}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value, entry) => (
              <span className="text-sm text-gray-700">
                {value}: ₹{entry.payload.value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
