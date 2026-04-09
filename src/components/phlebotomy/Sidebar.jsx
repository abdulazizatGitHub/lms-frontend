'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaFlask, FaTachometerAlt, FaVial, FaHistory, FaUserCircle } from 'react-icons/fa';

const PhlebotomySidebar = ({ isOpen, onClose }) => {
  const pathname = usePathname();

  const handleLinkClick = () => {
    if (window.innerWidth < 1100) onClose();
  };

  return (
    <div
      className={`fixed top-0 left-0 w-[280px] h-screen bg-[var(--color-sidebar)] z-[1000] flex flex-col shadow-[4px_0_10px_rgba(0,0,0,0.15)] transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-7">
        <div className="w-9 h-9 bg-emerald-500 rounded-[10px] flex items-center justify-center shadow-[0_4px_10px_rgba(16,185,129,0.3)]">
          <FaFlask color="white" size={16} />
        </div>
        <span className="text-xl font-extrabold text-white tracking-wide">LabSystem</span>
      </div>

      <nav className="flex-1 px-3 overflow-y-auto custom-scrollbar">
        {/* Dashboard */}
        <Link
          href="/phlebotomy"
          onClick={handleLinkClick}
          className={`sidebar-link ${pathname === '/phlebotomy' ? 'bg-emerald-500 text-white' : ''}`}
        >
          <FaTachometerAlt size={16} /> Dashboard
        </Link>

        <p className="px-3 pt-5 pb-2 text-xs font-bold uppercase tracking-widest text-slate-500">
          Operations
        </p>

        <Link
          href="/phlebotomy/tests"
          onClick={handleLinkClick}
          className={`sidebar-link ${pathname.startsWith('/phlebotomy/tests') ? 'bg-emerald-500 text-white' : ''}`}
        >
          <FaVial size={16} /> Search Visits
        </Link>

        <Link
          href="/phlebotomy/reports/archive"
          onClick={handleLinkClick}
          className={`sidebar-link ${pathname.startsWith('/phlebotomy/reports') ? 'bg-emerald-500 text-white' : ''}`}
        >
          <FaHistory size={16} /> Report History
        </Link>

        <p className="px-3 pt-5 pb-2 text-xs font-bold uppercase tracking-widest text-slate-500">
          Profile
        </p>

        <Link href="/phlebotomy/profile" onClick={handleLinkClick} className="sidebar-link">
          <FaUserCircle size={16} /> My Account
        </Link>
      </nav>

      <div className="px-6 py-4 text-xs text-center text-slate-500 border-t border-white/5">
        Phlebotomy Portal
      </div>
    </div>
  );
};

export default PhlebotomySidebar;
