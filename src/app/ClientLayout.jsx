'use client';
import React from 'react';
import { useAuth } from '@/lib/auth-context';

export default function ClientLayout({ children }) {
  const { user } = useAuth();
  const isBlurred = user?.forcePasswordChange;

  return (
    <div
      className={isBlurred ? 'content-blurred' : ''}
      style={{
        minHeight: '100vh',
        transition: 'filter 0.5s ease-in-out',
        filter: isBlurred ? 'blur(8px)' : 'none',
        pointerEvents: isBlurred ? 'none' : 'auto',
        userSelect: isBlurred ? 'none' : 'auto',
      }}
    >
      {children}
    </div>
  );
}
