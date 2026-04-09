'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import ReceptionistSidebar from '@/components/receptionist/Sidebar';
import Navbar from '@/components/admin/Navbar';
import PageLoader from '@/components/ui/PageLoader';
import Breadcrumb from '@/components/ui/Breadcrumb';

export default function ReceptionistLayout({ children }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkDesktop = () => {
      const desktop = window.innerWidth >= 1100;
      setIsDesktop(desktop);
      setIsSidebarOpen(desktop);
    };
    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  // Auth guard for receptionist
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/');
        return;
      }
      const allowedRoles = ['Receptionist', 'Admin', 'SuperAdmin'];
      if (!allowedRoles.includes(user.role)) {
        router.push('/');
      }
    }
  }, [user, loading, router]);

  if (loading) return <PageLoader show />;
  if (!user) return null;

  const showBackdrop = isSidebarOpen && !isDesktop;

  return (
    <div
      className={`min-h-screen relative block w-screen bg-[var(--color-background)] overflow-x-hidden transition-[padding-left] duration-300 ease-[cubic-bezier(0.4,0,-0.2,1)] ${
        isSidebarOpen && isDesktop ? 'pl-[280px]' : 'pl-0'
      }`}
    >
      {showBackdrop && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="no-print fixed inset-0 bg-black/40 backdrop-blur-sm z-[999]"
        />
      )}
      <div className="no-print">
        <ReceptionistSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      </div>
      <div className="flex flex-col min-h-screen">
        <div className="no-print">
          <Navbar onToggleSidebar={() => setIsSidebarOpen((p) => !p)} />
        </div>
        <main className="flex-1 p-[2rem_2.5rem] box-border">
          <Breadcrumb />
          {children}
        </main>
      </div>
    </div>
  );
}
