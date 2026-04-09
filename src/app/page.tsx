'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useForm, SubmitHandler } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { loginSchema } from '@/lib/validations/login.schema';
import { login } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { StaffRole } from '@/types/auth.types';
import InputField from '@/components/ui/InputField';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';

interface LoginFormData {
  username: string;
  password: string;
}

/**
 * Login Page
 *
 * Enterprise staff authentication portal
 * - Username/email + password login
 * - Updates auth context (no localStorage)
 * - Role-based redirect after successful login
 */
export default function LoginPage() {
  const router = useRouter();
  const { loginContext } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginFormData>({ resolver: yupResolver(loginSchema) });

  /**
   * Map staff roles to their dashboard homepages
   * Canonical role names must match backend StaffRole enum
   */
  const roleRoutes: Record<StaffRole, string> = {
    Receptionist: '/receptionist',
    Admin: '/admin',
    Phlebotomy: '/phlebotomy',
    SuperAdmin: '/admin',
  };

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    try {
      const response = await login(data.username, data.password);
      const { user } = response;

      // Update auth context (cookies are set by backend)
      loginContext(user);

      // Route to role-specific dashboard
      const destination = roleRoutes[user.role] || '/';
      router.push(destination);
    } catch {
      // Show generic error message for security
      setError('root', { message: 'Invalid Email or Password' });
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] flex items-center justify-center p-4 relative">
      <PageLoader show={isSubmitting} />

      {/* Glow decorations */}
      <div className="absolute top-[10%] left-[10%] w-75 h-75 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.15)_0%,transparent_70%)] blur-2xl pointer-events-none" />
      <div className="absolute bottom-[10%] right-[10%] w-50 h-50 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.15)_0%,transparent_70%)] blur-2xl pointer-events-none" />

      {/* Glass card */}
      <div className="bg-white/5 backdrop-blur-[20px] border border-white/10 rounded-3xl p-10 w-full max-w-105 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary rounded-[14px] flex items-center justify-center mx-auto mb-4 shadow-[0_8px_20px_rgba(16,185,129,0.4)]">
            <i className="fa fa-flask text-white text-2xl" />
          </div>
          <h1 className="text-white text-[1.75rem] font-extrabold m-0">LabSystem Core</h1>
          <p className="text-[#94A3B8] text-sm mt-2">Secure Enterprise Staff Portal</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <InputField
            label="Email or Employee ID"
            name="username"
            placeholder="e.g. staff@labsys.com or SA-001"
            error={errors.username?.message}
            registration={register('username')}
            inputClassName="bg-white/10 border-white/20 text-white placeholder:text-slate-500"
          />
          <InputField
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            registration={register('password')}
            inputClassName="bg-white/10 border-white/20 text-white placeholder:text-slate-500"
          />

          {errors.root && (
            <div className="bg-red-500/15 border border-red-500/30 rounded-lg p-3 text-red-300 text-sm text-center">
              {errors.root.message}
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full justify-center mt-2 p-3.5 text-base"
          >
            {isSubmitting ? 'Authenticating…' : 'Authenticate'}
          </Button>
        </form>
      </div>
    </div>
  );
}
