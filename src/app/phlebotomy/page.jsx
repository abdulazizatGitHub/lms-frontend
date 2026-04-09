'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import PageLoader from '@/components/ui/PageLoader';
import {
  FaUserCircle,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaIdCard,
  FaClock,
  FaVial,
  FaCheckCircle,
} from 'react-icons/fa';
import WelcomeBanner from '@/components/ui/WelcomeBanner';

export default function PhlebotomyDashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) setLoading(false);
  }, [user]);

  if (loading) return <PageLoader show />;

  return (
    <div className="max-w-4xl mx-auto">
      <WelcomeBanner userName={user?.name} role={user?.role} />

      {user && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="card text-center">
              <div className="relative inline-block mb-4">
                {user.image?.url ? (
                  <img
                    src={user.image.url}
                    alt={user.name}
                    className="w-32 h-32 rounded-3xl object-cover mx-auto ring-4 ring-emerald-500/20"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-3xl bg-slate-100 flex items-center justify-center mx-auto">
                    <FaUserCircle className="text-slate-300 text-5xl" />
                  </div>
                )}
                <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-2 rounded-xl shadow-lg border-2 border-white">
                  <FaClock size={14} />
                </div>
              </div>
              <h2 className="text-xl font-black text-slate-900">{user.name}</h2>
              <p className="text-sm font-bold text-emerald-600 uppercase tracking-widest mt-1">
                {user.role}
              </p>
              <div className="mt-4 px-4 py-2 bg-slate-50 rounded-xl text-xs font-bold text-slate-500 uppercase">
                {user.shift} Shift · Active
              </div>
            </div>
          </div>

          {/* Details Card */}
          <div className="lg:col-span-2">
            <div className="card h-full">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">
                Staff Profile Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                    <FaIdCard />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">
                      Employee ID / CNIC
                    </p>
                    <p className="text-sm font-bold text-slate-800">{user.cnic || '—'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                    <FaEnvelope />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Email Address</p>
                    <p className="text-sm font-bold text-slate-800 lowercase">
                      {user.email || '—'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
                    <FaPhone />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">
                      Contact Number
                    </p>
                    <p className="text-sm font-bold text-slate-800">{user.contactNumber || '—'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                    <FaMapMarkerAlt />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Work Location</p>
                    <p className="text-sm font-bold text-slate-800">
                      {user.address || 'Batkhela Main Lab'}
                    </p>
                  </div>
                </div>
                <div className="md:col-span-2 border-t border-slate-50 pt-6 mt-2 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Father Name</p>
                    <p className="text-sm font-bold text-slate-800">{user.fatherName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase text-right">
                      Gender
                    </p>
                    <p className="text-sm font-bold text-slate-800 text-right">{user.gender}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        {[
          {
            label: 'Pending Visits',
            count: '12',
            color: 'bg-emerald-500',
            icon: <FaVial />,
            href: '/phlebotomy/tests?tab=pending',
          },
          {
            label: 'Today Entries',
            count: '8',
            color: 'bg-blue-500',
            icon: <FaClock />,
            href: '/phlebotomy/tests?tab=all',
          },
          {
            label: 'Reports Finalized',
            count: '45',
            color: 'bg-purple-500',
            icon: <FaCheckCircle />,
            href: '/phlebotomy/reports/archive',
          },
        ].map((action, i) => (
          <div
            key={i}
            className="card p-5 hover:border-emerald-200 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className={`p-3 rounded-2xl text-white shadow-lg shadow-black/5 ${action.color}`}
              >
                {action.icon}
              </div>
              <span className="text-2xl font-black text-slate-900">{action.count}</span>
            </div>
            <p className="text-sm font-bold text-slate-500 group-hover:text-slate-800 transition-colors uppercase tracking-tight">
              {action.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
