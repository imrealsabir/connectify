// app/(auth)/login/page.jsx
'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [remember, setRemember] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    const form = event.currentTarget;
    const email = (form['login-email']?.value || '').toString().trim();
    const password = (form['login-password']?.value || '').toString();

    if (!email) {
      setError('Please enter your email.');
      setLoading(false);
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      setLoading(false);
      return;
    }

    try {
      const { data, error: signErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signErr) {
        setError(signErr.message || 'Sign in failed. Please check your credentials.');
        setLoading(false);
        return;
      }

      const user = data?.user;
      if (!user) {
        setError('Sign in failed. Please try again.');
        setLoading(false);
        return;
      }

      // Fetch profile to determine role & onboarding status
      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('role, onboarding_complete')
        .eq('id', user.id)
        .maybeSingle();

      if (profileErr) {
        setError('Failed to load profile. Please try again.');
        setLoading(false);
        return;
      }

      if (!profile) {
        setError('Profile not found. Please sign up.');
        setLoading(false);
        return;
      }

      // Ensure session is refreshed and cookies are set before redirect
      await supabase.auth.refreshSession();
      
      // Wait a moment for cookies to be properly set
      await new Promise(resolve => setTimeout(resolve, 500));

      // Redirect based on role and onboarding status
      if (profile.role === 'brand') {
        router.push('/brand/dashboard');
      } else if (profile.role === 'creator') {
        if (profile.onboarding_complete) {
          router.push('/creator/dashboard');
        } else {
          router.push('/creator-onboarding');
        }
      } else {
        setError('Invalid user role');
        setLoading(false);
      }
    } catch (err) {
      setError(err?.message || 'An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-20 bg-gray-50">
      <div className="max-w-md w-full">
        <div className="text-center mb-8 animate-fadeIn">
          <Link href="/" className="text-2xl font-semibold tracking-tight mb-2 inline-block">CONNECTIFY</Link>
          <h1 className="text-3xl font-semibold tracking-tight mb-2">Welcome back</h1>
          <p className="text-gray-600">Sign in to your account</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm animate-scaleIn delay-100">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                name="login-email"
                type="email"
                id="login-email"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                placeholder="you@example.com"
                autoComplete="email"
                disabled={loading}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <Link href="/" className="text-sm text-gray-600 hover:text-gray-900">Forgot?</Link>
              </div>
              <input
                name="login-password"
                type="password"
                id="login-password"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                placeholder="••••••••"
                autoComplete="current-password"
                disabled={loading}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="remember-me"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 text-gray-900 border-gray-300 rounded"
                  disabled={loading}
                />
                <span className="ml-2 text-sm text-gray-700">Remember me</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Don't have an account?{' '}
            <Link href="/brand-signup" className="text-gray-900 font-medium hover:underline">Sign up</Link>
          </p>
        </div>

        <div className="text-center mt-6">
          <Link href="/" className="text-sm text-gray-600 hover:text-gray-900">← Back to home</Link>
        </div>
      </div>
    </div>
  );
}