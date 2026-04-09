'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaChevronRight, FaHome } from 'react-icons/fa';

const PATH_MAP = {
  receptionist: 'Receptionist',
  admin: 'Admin',
  phlebotomy: 'Phlebotomy',
  desk: 'Registration Desk',
  patients: 'Patients',
  search: 'Search',
  register: 'Register',
  tokens: 'Tokens',
  view: 'View',
  tests: 'Tests',
  checkout: 'Cash Closing',
  staff: 'Staff',
  reports: 'Reports',
  settings: 'Settings',
};

const Breadcrumb = () => {
  const pathname = usePathname();
  const pathSegments = pathname.split('/').filter((seg) => seg !== '');

  // Don't show breadcrumb on root or login
  if (pathSegments.length === 0) return null;

  return (
    <nav className="flex items-center gap-2 mb-6 text-sm animate-fade-in no-print">
      <Link
        href={`/${pathSegments[0]}`}
        className="flex items-center gap-1.5 text-slate-400 hover:text-primary transition-colors font-medium"
      >
        <FaHome size={14} className="opacity-70" />
        <span>{PATH_MAP[pathSegments[0]] || pathSegments[0]}</span>
      </Link>

      {pathSegments.slice(1).map((segment, index) => {
        const path = `/${pathSegments.slice(0, index + 2).join('/')}`;
        const isLast = index === pathSegments.length - 2;
        const label = PATH_MAP[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);

        return (
          <React.Fragment key={path}>
            <FaChevronRight size={10} className="text-slate-300" />
            {isLast ? (
              <span className="font-bold text-slate-800 tracking-tight">{label}</span>
            ) : (
              <Link
                href={path}
                className="text-slate-500 hover:text-primary transition-colors font-medium"
              >
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
