'use client';
import React, { useState, useEffect } from 'react';
import StatCard from '@/components/admin/StatCard';
import BreakdownChart from '@/components/admin/BreakdownChart';
import MonthlySalesChart from '@/components/admin/MonthlySalesChart';
import PageLoader from '@/components/ui/PageLoader';
import WelcomeBanner from '@/components/ui/WelcomeBanner';
import { useAuth } from '@/lib/auth-context';

const TIME_RANGES = [
  { value: '1D', label: 'Daily (Hours)' },
  { value: '1W', label: '1 Week (Days)' },
  { value: '1M', label: '1 Month (Dates)' },
  { value: '3M', label: '3 Months (Bi-Weekly)' },
  { value: '6M', label: '6 Months (Monthly)' },
  { value: '1Y', label: '1 Year (Quarterly)' },
];

const generateData = (range) => {
  const map = {
    '1D': ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:59'].map((l) => ({
      label: l,
      sales: Math.floor(Math.random() * 5000) + 1000,
    })),
    '1W': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((l) => ({
      label: l,
      sales: Math.floor(Math.random() * 15000) + 5000,
    })),
    '1M': ['1', '5', '10', '15', '20', '25', '30'].map((l) => ({
      label: l,
      sales: Math.floor(Math.random() * 20000) + 8000,
    })),
    '3M': ['M1-Start', 'M1-Mid', 'M2-Start', 'M2-Mid', 'M3-Start', 'M3-Mid'].map((l) => ({
      label: l,
      sales: Math.floor(Math.random() * 40000) + 15000,
    })),
    '6M': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((l) => ({
      label: l,
      sales: Math.floor(Math.random() * 60000) + 20000,
    })),
    '1Y': ['Q1', 'Q2', 'Q3', 'Q4'].map((l) => ({
      label: l,
      sales: Math.floor(Math.random() * 150000) + 50000,
    })),
  };
  return map[range] || [];
};

const breakdownData = [
  { name: 'X-Ray Department', value: 42, revenue: 18400 },
  { name: 'ECG Department', value: 24, revenue: 12000 },
  { name: 'Laboratory', value: 14, revenue: 9600 },
];

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState('1M');
  const [salesData, setSalesData] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    setSalesData(generateData('1M'));
    setInitialLoading(false);
  }, []);

  // Silently update on range change — no full-page loading flash
  const handleRangeChange = (e) => {
    const range = e.target.value;
    setTimeRange(range);
    setSalesData(generateData(range));
  };

  if (initialLoading) return <PageLoader show />;

  return (
    <div>
      <WelcomeBanner userName={user?.name} role={user?.role} />

      {/* Stat Cards */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-6 mb-8">
        <StatCard
          title="Total Tests"
          value="80"
          icon="fa-flask"
          trend={{ type: 'up', value: 12 }}
          color="primary"
        />
        <StatCard
          title="Revenue"
          value="Rs. 60,000"
          icon="fa-money"
          trend={{ type: 'up', value: 8 }}
          color="blue"
        />
        <StatCard title="Total Patients" value="156" icon="fa-user" color="orange" />
        <StatCard title="Staff Active" value="12" icon="fa-users" color="purple" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-[1fr_minmax(300px,380px)] gap-6">
        {/* Revenue Trends */}
        <div className="card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold m-0">Revenue Trends</h2>
            </div>
            <select
              value={timeRange}
              onChange={handleRangeChange}
              className="p-[0.5rem_0.75rem] rounded-lg border border-[var(--color-border)] text-sm cursor-pointer outline-none"
            >
              {TIME_RANGES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div className="h-[320px]">
            <MonthlySalesChart key={timeRange} data={salesData} xAxisKey="label" />
          </div>
        </div>

        {/* Department Breakdown */}
        <div className="card">
          <div className="mb-4">
            <h3 className="text-base font-bold m-0">Department Breakdown</h3>
          </div>
          <div className="h-[280px]">
            <BreakdownChart data={breakdownData} />
          </div>
          <hr className="border-[var(--color-border)] my-4" />
          <div className="flex flex-col gap-3">
            {breakdownData.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-sm text-[var(--color-text-muted)]">{item.name}</span>
                <span className="text-sm font-semibold text-[var(--color-text-main)]">
                  Rs. {item.revenue.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
