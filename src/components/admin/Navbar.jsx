'use client';
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaBars, FaLock, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '@/lib/auth-context';

const Navbar = ({ onToggleSidebar }) => {
  const router = useRouter();
  const { user, logoutContext } = useAuth();

  const handleLogout = async () => {
    await logoutContext();
    router.push('/');
  };

  const userAvatar =
    user?.image?.url ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || user?.username || 'User')}&background=10B981&color=fff`;

  return (
    <header className="w-full h-[72px] bg-[var(--color-surface)] flex justify-between items-center px-8 shadow-sm border-b border-[var(--color-border)] sticky top-0 z-[900] box-border no-print">
      {/* Left */}
      <div className="flex items-center gap-6">
        <button
          onClick={onToggleSidebar}
          className="btn-ghost flex items-center justify-center w-10 h-10 rounded-xl hover:bg-slate-50 transition-colors"
          aria-label="Toggle sidebar"
        >
          <FaBars size={18} className="text-slate-600" />
        </button>
        {/* Breadcrumb removed from here, now in main page content */}
      </div>

      {/* Right — profile dropdown */}
      <div className="relative group cursor-pointer">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl transition-all hover:bg-slate-50 border border-transparent hover:border-slate-100">
          {/* Name & role — hidden on mobile */}
          <div className="hidden md:flex flex-col items-end">
            <span className="text-sm font-bold text-[var(--color-text-main)]">
              {user?.name || user?.username}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              {user?.role}
            </span>
          </div>
          {/* Avatar */}
          <img
            src={userAvatar}
            alt="Profile"
            className="w-10 h-10 rounded-[12px] object-cover shadow-sm border-2 border-white"
          />
        </div>

        {/* Dropdown — visible on group hover */}
        <div className="absolute top-[calc(100%+8px)] right-0 min-w-[220px] bg-[var(--color-surface)] rounded-2xl shadow-xl border border-[var(--color-border)] p-2 hidden group-hover:block z-[1001] animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Invisible bridge */}
          <div className="absolute -top-3 left-0 right-0 h-3" />

          <div className="px-4 py-2 mb-1">
            <p className="text-[10px] uppercase font-black tracking-widest text-[var(--color-text-muted)] mb-0.5">
              Current Session
            </p>
            <p className="text-xs font-bold text-[var(--color-text-main)] truncate">
              {user?.email || user?.userName}
            </p>
          </div>

          <hr className="border-[var(--color-border)] my-1 mx-2" />

          <Link
            href="/admin/settings/change-password"
            className="flex items-center gap-3 p-3 rounded-xl text-[var(--color-text-main)] text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
              <FaLock size={12} />
            </div>
            Security Settings
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 p-3 rounded-xl text-red-500 text-sm font-semibold hover:bg-red-50 transition-colors w-full border-none bg-none cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-500">
              <FaSignOutAlt size={12} />
            </div>
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
