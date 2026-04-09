'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import Sidebar from '@/components/admin/Sidebar';
import Navbar from '@/components/admin/Navbar';
import PageLoader from '@/components/ui/PageLoader';
import Breadcrumb from '@/components/ui/Breadcrumb';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  // Detect initial window size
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

  // Auth guard
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/');
        return;
      }
      const allowedRoles = ['Admin', 'SuperAdmin'];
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
      className={`block w-screen min-h-screen bg-[var(--color-background)] relative overflow-x-hidden transition-[padding-left] duration-300 ease-[cubic-bezier(0.4,0,-0.2,1)] ${
        isSidebarOpen && isDesktop ? 'pl-[280px]' : 'pl-0'
      }`}
    >
      {/* Mobile backdrop */}
      {showBackdrop && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[999]"
        />
      )}

      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main content */}
      <div className="flex flex-col min-h-screen">
        <Navbar onToggleSidebar={() => setIsSidebarOpen((p) => !p)} />
        <main className="flex-1 p-[2rem_2.5rem] box-border">
          <Breadcrumb />
          {children}
        </main>
      </div>
    </div>
  );
}
