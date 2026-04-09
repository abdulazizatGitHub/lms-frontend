'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import PageLoader from '@/components/ui/PageLoader';
import AlertModal from '@/components/ui/AlertModal';
import InputField from '@/components/ui/InputField';
import Button from '@/components/ui/Button';

export default function ForcePasswordResetPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      // Call change-password API
      const { changePassword } = await import('@/lib/api');
      await changePassword({ newPassword: password });

      // Update local storage to reflect the change if necessary, or just redirect
      const updatedUser = { ...user, forcePasswordChange: false };
      localStorage.setItem('user', JSON.stringify(updatedUser));

      showAlert('Password updated! Redirecting to dashboard...', 'success');
      setTimeout(() => {
        const roleRoutes = {
          Receptionist: '/receptionist',
          Admin: '/admin',
          Phlebotomy: '/phelobotny',
          SuperAdmin: '/admin',
        };
        router.push(roleRoutes[user.role] || '/');
      }, 1500);
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to update password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#0F172A] to-[#1E293B] flex items-center justify-center p-4">
      <PageLoader show={loading} />
      {alert.show && (
        <AlertModal
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      )}
      <div className="bg-white/5 backdrop-blur-[20px] border border-white/10 rounded-3xl p-10 w-full max-w-105 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-[#F59E0B] rounded-[14px] flex items-center justify-center mx-auto mb-4 shadow-[0_8px_20px_rgba(245,158,11,0.4)]">
            <i className="fa fa-lock text-white text-2xl" />
          </div>
          <h1 className="text-white text-2xl font-extrabold m-0">Set New Password</h1>
          <p className="text-slate-400 text-sm mt-2">
            Your account requires a password change before continuing.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="New Password"
            name="password"
            type="password"
            placeholder="Enter new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            inputClassName="bg-white/10 border-white/20 text-white placeholder:text-slate-500"
          />
          <InputField
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            inputClassName="bg-white/10 border-white/20 text-white placeholder:text-slate-500"
          />
          {error && (
            <div className="bg-red-500/15 border border-red-500/30 rounded-lg p-3 text-red-300 text-sm text-center">
              {error}
            </div>
          )}
          <Button
            type="submit"
            disabled={loading}
            className="w-full justify-center mt-2 p-3.5 text-base"
          >
            {loading ? 'Updating…' : 'Update Password'}
          </Button>
        </form>
      </div>
    </div>
  );
}
