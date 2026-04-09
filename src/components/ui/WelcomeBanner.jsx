'use client';
import React, { useState, useEffect } from 'react';
import { FaHandPaper } from 'react-icons/fa';

const WelcomeBanner = ({ userName, role }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!userName) return;

    const today = new Date().toDateString();
    const key = `welcome_${userName}_${today}`;
    if (localStorage.getItem(key)) {
      setIsVisible(false);
      return;
    }

    setTimeout(() => {
      setIsVisible(true);
      localStorage.setItem(key, 'true');
    }, 100);

    setTimeout(() => setIsExiting(true), 4200);
    setTimeout(() => setIsVisible(false), 5000);
  }, [userName]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed top-6 right-6 z-[2000] min-w-[320px] transition-all duration-700 ${isExiting ? 'opacity-0 translate-x-12' : 'opacity-100 translate-x-0'}`}
    >
      <div
        className="relative p-5 rounded-2xl bg-white/90 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden"
        style={{ border: '1px solid rgba(8, 145, 178, 0.1)' }}
      >
        <div
          className="absolute bottom-0 left-0 h-1 w-full"
          style={{ backgroundColor: 'rgba(8, 145, 178, 0.3)' }}
        />
        <div className="flex items-center gap-4 relative z-10">
          <div
            className="w-12 h-12 rounded-xl text-white flex items-center justify-center text-xl"
            style={{
              background: 'linear-gradient(135deg, rgb(34, 211, 238), rgb(8, 145, 178))',
              boxShadow: '0 10px 20px rgba(8, 145, 178, 0.2)',
            }}
          >
            <FaHandPaper />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Welcome, {userName}!</h2>
            <p className="text-[11px] font-semibold text-slate-500 mt-1">
              Role:{' '}
              <span
                style={{
                  color: '#0891B2',
                  backgroundColor: '#ECFEFF',
                  padding: '0.375rem 0.625rem',
                  borderRadius: '6px',
                  border: '1px solid rgba(8, 145, 178, 0.2)',
                  display: 'inline-block',
                }}
              >
                {role}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner;
