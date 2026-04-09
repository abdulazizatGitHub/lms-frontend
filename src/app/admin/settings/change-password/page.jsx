'use client';
import React, { useState } from 'react';
import { changePassword } from '@/lib/api';
import InputField from '@/components/ui/InputField';
import Button from '@/components/ui/Button';
import AlertModal from '@/components/ui/AlertModal';
import PageLoader from '@/components/ui/PageLoader';

export default function ChangePasswordPage() {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await changePassword({ oldPassword, newPassword });
      showAlert('Password changed successfully!', 'success');
      setOldPassword('');
      setNewPassword('');
    } catch {
      showAlert('Failed to change password. Please check your old password.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageLoader show={loading} />
      {alert.show && (
        <AlertModal
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      )}

      <div className="card max-w-120">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="Old Password"
            name="oldPassword"
            type="password"
            placeholder="Enter current password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
          />
          <InputField
            label="New Password"
            name="newPassword"
            type="password"
            placeholder="Enter new password (min 8 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <Button type="submit" disabled={loading} className="mt-2">
            {loading ? 'Updating…' : 'Change Password'}
          </Button>
        </form>
      </div>
    </div>
  );
}
