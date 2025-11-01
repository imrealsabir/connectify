'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { checkUsername, createBrandProfile } from './actions'; // server actions (run on server)
import { supabase } from '@/lib/supabase/client'; // client instance

export default function BrandSignupPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const form = e.currentTarget;
    const fd = new FormData(form);
    const brandName = (fd.get('brand_name') || '').toString().trim();
    const username = (fd.get('username') || '').toString().trim();
    const email = (fd.get('email') || '').toString().trim();
    const password = (fd.get('password') || '').toString();
    const terms = fd.get('terms');

    // client-side validation
    if (!brandName) return setError('Please enter your brand name.');
    if (!username) return setError('Please choose a username.');
    if (username.length < 3) return setError('Username must be at least 3 characters.');
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) return setError('Username can contain only letters, numbers, dot, dash and underscore.');
    if (!email) return setError('Please enter an email address.');
    if (!password || password.length < 8) return setError('Password must be at least 8 characters.');
    if (!terms) return setError('You must accept the Terms of Service and Privacy Policy.');

    setLoading(true);

    try {
      // 1) check username availability via server action (service role)
      const usernameRes = await checkUsername(username);
      if (usernameRes?.error) throw new Error(usernameRes.error);
      if (!usernameRes?.available) throw new Error('Username already taken. Choose another.');

      // 2) sign up client-side so browser gets session cookie
      // signUp returns data with user and session (if email confirmation isn't required)
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp(
        { email, password },
        { data: { role: 'brand', username } }
      );

      if (signUpError) {
        throw new Error(signUpError.message || 'Failed to sign up. Try again.');
      }

      const createdUser = signUpData?.user;
      const userId = createdUser?.id;
      if (!userId) {
        throw new Error('Could not create user. No user id returned.');
      }

      // 3) create the profiles row using server action (service role)
      const profileRes = await createBrandProfile({
        userId,
        email,
        brandName,
        username,
      });

      if (profileRes?.error) {
        throw new Error(profileRes.error || 'Failed to create profile row.');
      }

      // If session exists (email confirmation not required), ensure cookies are set and redirect
      if (signUpData?.session) {
        // Refresh session to ensure cookies are properly set
        await supabase.auth.refreshSession();
        setSuccess('Account created successfully! Redirecting...');
        // Give cookies time to be set
        await new Promise(resolve => setTimeout(resolve, 1000));
        router.push('/brand/dashboard');
      } else {
        // Email confirmation required
        setSuccess('Account created! Please check your email to verify your account.');
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      }
    } catch (err) {
      setError(err?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link href="/" className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            CONNECTIFY
          </Link>
          <p className="mt-2 text-sm text-gray-600">Create your brand account</p>
          <p className="text-sm text-gray-500">Join the collaboration platform</p>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg">
          <h2 className="w-full text-center text-2xl font-bold text-gray-900">Join as a Brand</h2>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
          {success && <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>}

          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            <div>
              <label htmlFor="brand-name" className="block text-sm font-medium text-gray-700">Brand Name</label>
              <input type="text" id="brand-name" name="brand_name" required disabled={loading} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900" placeholder="Your brand name" autoComplete="organization" />
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username</label>
              <input type="text" id="username" name="username" required disabled={loading} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900" placeholder="unique username (e.g. acme_co)" autoComplete="username" />
              <p className="mt-1 text-xs text-gray-500">3–32 chars. Letters, numbers, dot, dash, underscore.</p>
            </div>

            <div>
              <label htmlFor="brand-email" className="block text-sm font-medium text-gray-700">Email</label>
              <input type="email" id="brand-email" name="email" required disabled={loading} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="you@company.com" inputMode="email" autoComplete="email" />
            </div>

            <div>
              <label htmlFor="brand-password" className="block text-sm font-medium text-gray-700">Password</label>
              <input type="password" id="brand-password" name="password" required minLength={8} disabled={loading} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="••••••••" autoComplete="new-password" />
              <p className="mt-1 text-xs text-gray-500">Must be at least 8 characters</p>
            </div>

            <div className="flex items-start">
              <input type="checkbox" id="brand-terms" name="terms" required disabled={loading} className="mt-1 h-4 w-4 text-gray-900 border-gray-300 rounded disabled:opacity-50" />
              <label htmlFor="brand-terms" className="ml-2 block text-sm text-gray-700">
                I agree to the{' '}
                <a href="#" className="text-gray-900 hover:underline">Terms of Service</a>{' '}
                and{' '}
                <a href="#" className="text-gray-900 hover:underline">Privacy Policy</a>
              </label>
            </div>

            <button type="submit" disabled={loading} className="w-full px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium">
              {loading ? 'Creating Account...' : 'Create Brand Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-gray-900 font-medium hover:underline">Sign in</Link>
            <br />
            <Link href="/creator-signup" className="text-gray-900 font-medium hover:underline">Join as a Creator</Link>
          </p>
        </div>

        <div className="text-center">
          <Link href="/" className="text-sm text-gray-600 hover:text-gray-900">← Back to home</Link>
        </div>
      </div>
    </div>
  );
}
