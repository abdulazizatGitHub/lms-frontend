'use client';
import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { changePassword } from '@/lib/api';
import InputField from '@/components/ui/InputField';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';
import AlertModal from '@/components/ui/AlertModal';

export default function ForcePasswordResetOverlay() {
  const { user, checkContext, logoutContext } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  if (!user || !user.forcePasswordChange) return null;

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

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
      await changePassword({ newPassword: password.trim() });
      showAlert('Password updated successfully! Unlocking dashboard...', 'success');

      // Refresh the context to update the forcePasswordChange flag
      // This will cause this component to return null and unblur the UI
      setTimeout(async () => {
        await checkContext();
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
    <div className="loader-overlay flex items-center z-[9999] bg-slate-900/60 backdrop-blur-[4px]">
      <PageLoader show={loading} />
      {alert.show && (
        <AlertModal
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      )}

      <div className="card max-w-[420px] w-full mx-4 bg-[#1E293B] border border-white/10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-amber-500 rounded-[14px] flex items-center justify-center mx-auto mb-4 shadow-[0_8px_20px_rgba(245,158,11,0.4)]">
            <i className="fa fa-lock text-white text-2xl" />
          </div>
          <h2 className="text-white text-2xl font-extrabold mb-2">Secure Your Account</h2>
          <p className="text-slate-400 text-sm m-0">
            A password reset is required before you can access the dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="New Password"
            name="password"
            type="password"
            placeholder="Min 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            inputClassName="bg-white/10 border-white/20 text-white"
          />
          <InputField
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            placeholder="Repeat new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            inputClassName="bg-white/10 border-white/20 text-white"
          />

          {error && (
            <div className="bg-red-500/15 border border-red-500/30 rounded-lg p-3 text-red-300 text-sm text-center">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full justify-center mt-2 p-[0.875rem] text-base"
          >
            {loading ? 'Updating…' : 'Activate Account'}
          </Button>
        </form>

        <div className="text-center mt-6 pt-4 border-t border-white/10">
          <button
            onClick={logoutContext}
            className="bg-none border-none text-slate-400 text-sm cursor-pointer underline hover:text-white transition-colors"
          >
            Sign out and back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
