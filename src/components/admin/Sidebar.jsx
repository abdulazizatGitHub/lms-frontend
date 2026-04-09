'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaFlask, FaTachometerAlt, FaUserPlus, FaFileAlt, FaCaretDown } from 'react-icons/fa';

const Sidebar = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(false);

  const handleLinkClick = () => {
    if (window.innerWidth < 1100) onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '280px',
        height: '100vh',
        backgroundColor: 'var(--color-sidebar)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '4px 0 10px rgba(0,0,0,0.15)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-7">
        <div
          style={{
            width: 36,
            height: 36,
            backgroundColor: 'var(--color-primary)',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 10px rgba(16,185,129,0.3)',
          }}
        >
          <FaFlask color="white" size={16} />
        </div>
        <span className="text-xl font-extrabold text-white tracking-wide">LabSystem</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 overflow-y-auto">
        {/* Dashboard */}
        <Link
          href="/admin"
          onClick={handleLinkClick}
          className="sidebar-link"
          style={
            pathname === '/admin' ? { backgroundColor: 'var(--color-primary)', color: 'white' } : {}
          }
        >
          <FaTachometerAlt size={16} />
          Dashboard
        </Link>

        {/* Management section label */}
        <p
          className="px-3 pt-5 pb-2 text-xs font-bold uppercase tracking-widest"
          style={{ color: '#475569' }}
        >
          Management
        </p>

        {/* Registrations dropdown */}
        <button
          onClick={() => setRegistrationOpen(!registrationOpen)}
          className="sidebar-link w-full justify-between"
        >
          <span className="flex items-center gap-3">
            <FaUserPlus size={16} /> Registrations
          </span>
          <FaCaretDown
            size={12}
            style={{
              transition: 'transform 0.3s',
              transform: registrationOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              marginLeft: 'auto',
            }}
          />
        </button>
        <div
          className={
            registrationOpen ? 'dropdown-container dropdown-container-open' : 'dropdown-container'
          }
        >
          {[
            { href: '/admin/staff/register', label: 'Staff Registration' },
            { href: '/admin/staff', label: 'View Staff Record' },
            { href: '/admin/patients', label: 'View Patients' },
            { href: '/admin/tests', label: 'Order Details' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleLinkClick}
              className="sidebar-link"
              style={{
                paddingLeft: '3rem',
                fontSize: '0.875rem',
                ...(pathname === item.href ? { color: 'var(--color-primary)' } : {}),
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Reports dropdown */}
        <button
          onClick={() => setReportsOpen(!reportsOpen)}
          className="sidebar-link w-full justify-between"
        >
          <span className="flex items-center gap-3">
            <FaFileAlt size={16} /> Reports
          </span>
          <FaCaretDown
            size={12}
            style={{
              transition: 'transform 0.3s',
              transform: reportsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              marginLeft: 'auto',
            }}
          />
        </button>
        <div
          className={
            reportsOpen ? 'dropdown-container dropdown-container-open' : 'dropdown-container'
          }
        >
          {[
            { href: '/admin/reports/staff', label: 'Staff Report' },
            { href: '/admin/reports/monthly', label: 'Monthly Report' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleLinkClick}
              className="sidebar-link"
              style={{
                paddingLeft: '3rem',
                fontSize: '0.875rem',
                ...(pathname === item.href ? { color: 'var(--color-primary)' } : {}),
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Version */}
      <div
        className="px-6 py-4 text-xs text-center"
        style={{ color: '#64748B', borderTop: '1px solid rgba(255,255,255,0.05)' }}
      >
        Version 1.0
      </div>
    </div>
  );
};

export default Sidebar;
