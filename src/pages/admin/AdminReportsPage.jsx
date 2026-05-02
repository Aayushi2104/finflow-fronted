import { useState } from 'react';
import {
  AreaChart, Area,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { useFullReport, useTodayReport, useDayReport } from '../../hooks/useAdmin.js';
import { formatCurrency } from '../../utils/formatters.js';
import Button from '../../components/shared/Button.jsx';
import Spinner from '../../components/shared/Spinner.jsx';
import ErrorMessage from '../../components/shared/ErrorMessage.jsx';

/**
 * AdminReportsPage — analytics dashboard.
 * Requirements: 17.1–17.8
 */

const PIE_COLORS = {
  DRAFT:        '#94a3b8',
  SUBMITTED:    '#60a5fa',
  DOCS_PENDING: '#fbbf24',
  DOCS_VERIFIED:'#34d399',
  UNDER_REVIEW: '#a78bfa',
  APPROVED:     '#22c55e',
  REJECTED:     '#ef4444',
  CLOSED:       '#64748b',
};

// Overview metric cards config
const METRIC_CONFIG = [
  { key: 'totalApplications', label: 'TOTAL APPLICATIONS', sub: 'All time',          color: 'bg-teal-50 border-teal-200',   valueColor: 'text-gray-900' },
  { key: 'totalDraft',        label: 'DRAFT',              sub: 'In progress',        color: 'bg-white border-gray-200',     valueColor: 'text-gray-900' },
  { key: 'totalSubmitted',    label: 'SUBMITTED',          sub: 'Awaiting review',    color: 'bg-white border-gray-200',     valueColor: 'text-gray-900' },
  { key: 'totalDocsPending',  label: 'DOCS PENDING',       sub: 'Action needed',      color: 'bg-orange-50 border-orange-200', valueColor: 'text-orange-500' },
  { key: 'totalDocsVerified', label: 'DOCS VERIFIED',      sub: '—',                  color: 'bg-white border-gray-200',     valueColor: 'text-gray-900' },
  { key: 'totalUnderReview',  label: 'UNDER REVIEW',       sub: 'Being processed',    color: 'bg-white border-gray-200',     valueColor: 'text-gray-900' },
  { key: 'totalApproved',     label: 'APPROVED',           sub: 'Successfully done',  color: 'bg-teal-50 border-teal-200',   valueColor: 'text-teal-600' },
  { key: 'totalRejected',     label: 'REJECTED',           sub: '—',                  color: 'bg-white border-gray-200',     valueColor: 'text-gray-900' },
];

function MetricCard({ label, value, sub, color, valueColor }) {
  return (
    <div className={`rounded-xl border p-4 shadow-sm ${color}`}>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${valueColor}`}>{value ?? 0}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </div>
  );
}

function RateCard({ label, value, sub, highlight }) {
  return (
    <div className={`rounded-xl border p-4 shadow-sm ${highlight ? 'bg-teal-50 border-teal-200' : 'bg-white border-gray-200'}`}>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${highlight ? 'text-teal-600' : 'text-gray-900'}`}>{value ?? '—'}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </div>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-4">
      <h2 className="text-base font-bold text-gray-900">{title}</h2>
      {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
    </div>
  );
}

// Custom legend for pie chart
function PieLegend({ data }) {
  return (
    <div className="flex flex-col gap-1.5 justify-center">
      {data.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[entry.name] ?? '#94a3b8' }} />
            <span className="text-gray-600">{entry.name.replace(/_/g, ' ')}</span>
          </div>
          <span className="font-semibold text-gray-700">{entry.pct}%</span>
        </div>
      ))}
    </div>
  );
}

function CurrencyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {formatCurrency(p.value)}</p>
      ))}
    </div>
  );
}

function CountTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
}

function mergeByDate(approvals, rejections) {
  const map = new Map();
  for (const item of approvals) map.set(item.date, { date: item.date, approvals: item.count ?? 0, rejections: 0 });
  for (const item of rejections) {
    if (map.has(item.date)) map.get(item.date).rejections = item.count ?? 0;
    else map.set(item.date, { date: item.date, approvals: 0, rejections: item.count ?? 0 });
  }
  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export default function AdminReportsPage() {
  const [selectedDate, setSelectedDate] = useState('');
  const [fetchDate, setFetchDate]       = useState('');
  const [fetchToday, setFetchToday]     = useState(false);

  const { data: r,  isLoading: rLoading,  isError: rError,  error: rErr  } = useFullReport();
  const { data: todayReport, isLoading: todayLoading, isError: todayError, error: todayErr } = useTodayReport({ enabled: fetchToday });
  const { data: dayReport,   isLoading: dayLoading,   isError: dayError,   error: dayErr   } = useDayReport(fetchDate, { enabled: !!fetchDate });

  const activeDayReport  = fetchToday ? todayReport : dayReport;
  const dayReportLoading = fetchToday ? todayLoading : dayLoading;
  const dayReportError   = fetchToday ? todayError   : dayError;
  const dayReportErr     = fetchToday ? todayErr     : dayErr;
  const dayReportActive  = fetchToday || !!fetchDate;

  // Pie data
  const total = r?.totalApplications ?? 0;
  const statusPieData = r?.applicationsByStatus
    ? Object.entries(r.applicationsByStatus)
        .filter(([, v]) => v > 0)
        .map(([name, value]) => ({ name, value, pct: total > 0 ? ((value / total) * 100).toFixed(0) : 0 }))
        .sort((a, b) => b.value - a.value)
    : [];

  const monthlyData = r?.applicationsByMonth
    ? Object.entries(r.applicationsByMonth).map(([month, count]) => ({ month, count }))
    : [];

  const loanAmountData = r?.loanAmountByDay
    ? Object.entries(r.loanAmountByDay).map(([date, amount]) => ({ date, amount: Number(amount) }))
    : [];

  const dailyData = mergeByDate(
    Object.entries(r?.approvalsByDay  ?? {}).map(([date, count]) => ({ date, count })),
    Object.entries(r?.rejectionsByDay ?? {}).map(([date, count]) => ({ date, count }))
  );

  // Approval/rejection sub text
  const approvalSub  = r ? `${r.totalApproved ?? 0} of ${total}` : '—';
  const rejectionSub = r ? `${r.totalRejected ?? 0} of ${total}` : '—';
  const closedSub    = 'Completed';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reports &amp; analytics</h1>
        {r?.generatedAt && (
          <p className="mt-1 text-xs text-gray-400">Last updated: {String(r.generatedAt)}</p>
        )}
      </div>

      {rLoading && <div className="flex justify-center py-16"><Spinner size="lg" /></div>}
      {rError   && <ErrorMessage message={rErr?.message ?? 'Failed to load report.'} />}

      {r && (
        <div className="flex flex-col gap-6">

          {/* Overview metrics — 4 col grid */}
          <section>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Overview</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {METRIC_CONFIG.map(({ key, label, sub, color, valueColor }) => (
                <MetricCard key={key} label={label} value={r[key]} sub={sub} color={color} valueColor={valueColor} />
              ))}
            </div>

            {/* Rates row */}
            <div className="mt-3 grid grid-cols-3 gap-3">
              <RateCard label="APPROVAL RATE"  value={r.approvalRate}  sub={approvalSub}  highlight />
              <RateCard label="REJECTION RATE" value={r.rejectionRate} sub={rejectionSub} />
              <RateCard label="CLOSED"         value={r.totalClosed}   sub={closedSub}    />
            </div>
          </section>

          {/* Charts row — pie + monthly area */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Pie chart */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <SectionTitle title="Applications by status" subtitle="Distribution across all statuses" />
              {statusPieData.length > 0 ? (
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0">
                    <ResponsiveContainer width={160} height={160}>
                      <PieChart>
                        <Pie data={statusPieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={2} dataKey="value" startAngle={90} endAngle={-270}>
                          {statusPieData.map((entry) => (
                            <Cell key={entry.name} fill={PIE_COLORS[entry.name] ?? '#94a3b8'} />
                          ))}
                        </Pie>
                        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-sm font-bold fill-gray-900">
                          <tspan x="50%" dy="-6" fontSize="20" fontWeight="bold" fill="#111">{total}</tspan>
                          <tspan x="50%" dy="18" fontSize="11" fill="#9ca3af">total</tspan>
                        </text>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <PieLegend data={statusPieData} />
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-gray-400">No data available.</p>
              )}
            </section>

            {/* Monthly area chart */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <SectionTitle title="Applications per month" subtitle="Monthly submission trend" />
              {monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorMonth" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#60a5fa" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip content={<CountTooltip />} />
                    <Area type="monotone" dataKey="count" name="Applications" stroke="#60a5fa" strokeWidth={2} fill="url(#colorMonth)" dot={{ r: 4, fill: '#60a5fa', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-8 text-center text-sm text-gray-400">No monthly data available.</p>
              )}
            </section>
          </div>

          {/* Loan amount per day */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <SectionTitle title="Loan amount disbursed per day" subtitle="Total loan value approved each day" />
            {loanAmountData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={loanAmountData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorLoan" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#a78bfa" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CurrencyTooltip />} />
                  <Area type="monotone" dataKey="amount" name="Loan Amount" stroke="#7c3aed" strokeWidth={2} fill="url(#colorLoan)" dot={{ r: 4, fill: '#7c3aed', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-8 text-center text-sm text-gray-400">No loan amount data available.</p>
            )}
          </section>

          {/* Daily approvals & rejections */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <SectionTitle title="Daily approvals &amp; rejections" subtitle="Day-by-day decision trend" />
            {dailyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={dailyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorApprove" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="colorReject" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CountTooltip />} />
                  <Legend />
                  <Area type="monotone" dataKey="approvals"  name="Approvals"  stroke="#22c55e" strokeWidth={2} fill="url(#colorApprove)" dot={{ r: 4, fill: '#22c55e', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                  <Area type="monotone" dataKey="rejections" name="Rejections" stroke="#ef4444" strokeWidth={2} fill="url(#colorReject)"  dot={{ r: 4, fill: '#ef4444', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-8 text-center text-sm text-gray-400">No daily data available.</p>
            )}
          </section>

          {/* Daily report picker */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <SectionTitle title="Daily report" subtitle="Fetch stats for a specific date" />
            <div className="flex flex-wrap items-end gap-3">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="flex-1 min-w-[180px] rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <Button variant="primary" onClick={() => { if (!selectedDate) return; setFetchToday(false); setFetchDate(selectedDate); }} disabled={!selectedDate}>
                Fetch report
              </Button>
              <Button variant="secondary" onClick={() => { setFetchDate(''); setFetchToday(true); }}>
                Today
              </Button>
            </div>

            {dayReportActive && (
              <div className="mt-4">
                {dayReportLoading ? (
                  <div className="flex justify-center py-6"><Spinner /></div>
                ) : dayReportError ? (
                  <ErrorMessage message={dayReportErr?.message ?? 'Failed to load daily report.'} />
                ) : activeDayReport ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
                    {[
                      { label: 'Total',       value: activeDayReport.totalApplications, color: 'bg-teal-50 border-teal-200 text-teal-700' },
                      { label: 'Approved',    value: activeDayReport.approved ?? activeDayReport.totalApproved, color: 'bg-green-50 border-green-200 text-green-700' },
                      { label: 'Rejected',    value: activeDayReport.rejected ?? activeDayReport.totalRejected, color: 'bg-red-50 border-red-200 text-red-700' },
                      { label: 'Loan Amount', value: formatCurrency(activeDayReport.totalLoanAmountApproved ?? activeDayReport.totalLoanRequested ?? 0), color: 'bg-purple-50 border-purple-200 text-purple-700' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className={`rounded-xl border p-4 shadow-sm ${color}`}>
                        <p className="text-xs font-medium uppercase tracking-wide opacity-70">{label}</p>
                        <p className="text-xl font-bold mt-1">{value ?? 0}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </section>

        </div>
      )}
    </div>
  );
}
