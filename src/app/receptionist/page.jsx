'use client';
import { useState, useEffect } from 'react';
import { getReceptionistDashboardSummary } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import StatCard from '@/components/admin/StatCard';
import MonthlySalesChart from '@/components/admin/MonthlySalesChart';
import PageLoader from '@/components/ui/PageLoader';
import Link from 'next/link';
import { FaUserPlus, FaSearch, FaFileInvoiceDollar, FaHistory } from 'react-icons/fa';
import WelcomeBanner from '@/components/ui/WelcomeBanner';

export default function ReceptionistDashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [testCount, setTestCount] = useState(0);
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [patientCount, setPatientCount] = useState(0);
  const [tokenCount, setTokenCount] = useState(0);
  const [dailySalesData, setDailySalesData] = useState([]);
  const [monthlySalesData, setMonthlySalesData] = useState([]);

  useEffect(() => {
    getReceptionistDashboardSummary()
      .then((summary) => {
        setTestCount(summary.testCount);
        setPatientCount(summary.patientCount);
        setTokenCount(summary.tokenCount);
        setMonthlyRevenue(summary.monthlyRevenue);
        setDailySalesData(summary.dailySales);
        setMonthlySalesData(summary.monthlySales);
      })
      .catch(() => console.error('Failed to fetch receptionist dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader show />;

  return (
    <div>
      {/* Profile card */}
      {user && (
        <div className="card mb-6 flex items-center gap-6 flex-wrap">
          {user.imageUrl && (
            <img
              src={user.imageUrl}
              alt={user.name}
              className="w-20 h-20 rounded-xl object-cover shadow-[0_4px_8px_rgba(0,0,0,0.1)]"
            />
          )}
          <div>
            <p className="page-title text-xl">{user.name}</p>
            <p className="page-subtitle">
              {user.role} · {user.shift} Shift
            </p>
            <div className="grid grid-cols-[repeat(3,auto)] gap-y-2 gap-x-8 mt-3">
              {[
                ['Father', user.fatherName],
                ['Gender', user.gender],
                ['CNIC', user.cnic],
                ['Contact', user.contactNumber],
                ['Email', user.email],
                ['Address', user.address],
              ].map(([label, val]) => (
                <div key={label}>
                  <p className="text-[0.7rem] font-bold text-[var(--color-text-muted)] uppercase">
                    {label}
                  </p>
                  <p className="text-sm m-0">{val || '—'}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <WelcomeBanner userName={user?.name} role={user?.role} />

      {/* Stat Cards */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-6 mb-8">
        <StatCard title="Number of Tests" value={testCount} icon="fa-flask" color="primary" />
        <StatCard
          title="Monthly Revenue"
          value={`Rs. ${monthlyRevenue.toLocaleString()}`}
          icon="fa-money"
          color="blue"
        />
        <StatCard title="Total Patients" value={patientCount} icon="fa-user" color="orange" />
        <StatCard title="Tokens Generated" value={tokenCount} icon="fa-key" color="purple" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link
          href="/receptionist/desk"
          className="card flex items-center gap-4 p-5 hover:border-primary transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-primary-soft text-primary flex items-center justify-center text-xl group-hover:bg-primary group-hover:text-white transition-all">
            <FaUserPlus />
          </div>
          <div>
            <p className="text-sm font-black text-slate-800">Registration Desk</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
              Main Hub
            </p>
          </div>
        </Link>

        <Link
          href="/receptionist/patients/search"
          className="card flex items-center gap-4 p-5 hover:border-blue-500 transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center text-xl group-hover:bg-blue-500 group-hover:text-white transition-all">
            <FaSearch />
          </div>
          <div>
            <p className="text-sm font-black text-slate-800">Search Patient</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
              Database Lookup
            </p>
          </div>
        </Link>

        <Link
          href="/receptionist/checkout"
          className="card flex items-center gap-4 p-5 hover:border-emerald-500 transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center text-xl group-hover:bg-emerald-500 group-hover:text-white transition-all">
            <FaFileInvoiceDollar />
          </div>
          <div>
            <p className="text-sm font-black text-slate-800">Cash Closing</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
              Daily Sales
            </p>
          </div>
        </Link>

        <Link
          href="/receptionist/tokens/view"
          className="card flex items-center gap-4 p-5 hover:border-purple-500 transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-500 flex items-center justify-center text-xl group-hover:bg-purple-500 group-hover:text-white transition-all">
            <FaHistory />
          </div>
          <div>
            <p className="text-sm font-black text-slate-800">Test Reports</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
              View & Print
            </p>
          </div>
        </Link>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-base font-bold mb-4">Daily Sales</h3>
          <div className="h-[260px]">
            <MonthlySalesChart data={dailySalesData} xAxisKey="timeOfDay" />
          </div>
        </div>
        <div className="card">
          <h3 className="text-base font-bold mb-4">Monthly Sales</h3>
          <div className="h-[260px]">
            <MonthlySalesChart data={monthlySalesData} xAxisKey="dateOfMonth" />
          </div>
        </div>
      </div>
    </div>
  );
}
