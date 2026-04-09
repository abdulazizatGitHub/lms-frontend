'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FaFlask,
  FaTachometerAlt,
  FaUserPlus,
  FaVial,
  FaHistory,
  FaFileAlt,
  FaFileInvoiceDollar,
} from 'react-icons/fa';

const ReceptionistSidebar = ({ isOpen, onClose }) => {
  const pathname = usePathname();

  const handleLinkClick = () => {
    if (window.innerWidth < 1100) onClose();
  };

  return (
    <div
      className={`fixed top-0 left-0 w-70 h-screen bg-sidebar z-1000 flex flex-col shadow-[4px_0_10px_rgba(0,0,0,0.15)] transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-7">
        <div className="w-9 h-9 bg-secondary rounded-btn flex items-center justify-center shadow-[0_4px_10px_rgba(99,102,241,0.3)]">
          <FaFlask color="white" size={16} />
        </div>
        <span className="text-xl font-extrabold text-white tracking-wide">LabSystem</span>
      </div>

      <nav className="flex-1 px-3 overflow-y-auto custom-scrollbar">
        {/* Dashboard */}
        <Link
          href="/receptionist"
          onClick={handleLinkClick}
          className={`sidebar-link ${pathname === '/receptionist' ? 'bg-secondary text-white' : ''}`}
        >
          <FaTachometerAlt size={16} /> Dashboard
        </Link>

        {/* Registration Desk */}
        <Link
          href="/receptionist/desk"
          onClick={handleLinkClick}
          className={`sidebar-link ${pathname === '/receptionist/desk' ? 'bg-secondary text-white' : ''}`}
        >
          <FaUserPlus size={16} /> Registration Desk
        </Link>

        <p className="px-3 pt-5 pb-2 text-xs font-bold uppercase tracking-widest text-slate-500">
          Management
        </p>

        {/* Patients */}
        <Link
          href="/receptionist/patients/search"
          onClick={handleLinkClick}
          className={`sidebar-link ${pathname === '/receptionist/patients/search' ? 'bg-secondary text-white' : ''}`}
        >
          <FaVial size={16} /> Search Patient
        </Link>

        <Link
          href="/receptionist/tokens/view"
          onClick={handleLinkClick}
          className={`sidebar-link ${pathname === '/receptionist/tokens/view' ? 'bg-secondary text-white' : ''}`}
        >
          <FaHistory size={16} /> View Test Report
        </Link>

        <Link
          href="/receptionist/tests/search"
          onClick={handleLinkClick}
          className={`sidebar-link ${pathname === '/receptionist/tests/search' ? 'bg-secondary text-white' : ''}`}
        >
          <FaFileAlt size={16} /> Search Test
        </Link>

        <Link
          href="/receptionist/checkout"
          onClick={handleLinkClick}
          className={`sidebar-link ${pathname === '/receptionist/checkout' ? 'bg-secondary text-white' : ''}`}
        >
          <FaFileInvoiceDollar size={16} /> Cash Closing
        </Link>
      </nav>

      <div className="px-6 py-4 text-xs text-center text-slate-500 border-t border-white/5">
        Version 1.0
      </div>
    </div>
  );
};

export default ReceptionistSidebar;
