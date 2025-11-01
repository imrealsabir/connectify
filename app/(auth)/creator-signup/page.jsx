'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { creatorSignup } from './actions';
import { supabase } from '@/lib/supabase/client';

export default function CreatorSignupPage() {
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
    const full_name = (fd.get('full_name') || '').toString().trim();
    const username = (fd.get('username') || '').toString().trim();
    const email = (fd.get('email') || '').toString().trim();
    const password = (fd.get('password') || '').toString();
    const terms = fd.get('terms');

    // client-side validation
    if (!full_name) {
      setError('Please enter your full name.');
      return;
    }
    if (!username) {
      setError('Please choose a username.');
      return;
    }
    if (username.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
      setError('Username can contain only letters, numbers, dot, dash and underscore.');
      return;
    }
    if (!email) {
      setError('Please enter an email address.');
      return;
    }
    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (!terms) {
      setError('You must accept the Terms of Service and Privacy Policy.');
      return;
    }

    setLoading(true);
    try {
      const result = await creatorSignup(fd);

      if (result && result.error) {
        throw new Error(result.error);
      }

      // After successful signup, user is created with admin.createUser which doesn't create a session
      // We need to sign in the user
      if (result?.userId) {
        // Sign in the newly created user
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInData?.user && signInData?.session) {
          // Refresh session to ensure cookies are properly set
          await supabase.auth.refreshSession();
          setSuccess('Account created successfully! Redirecting to onboarding...');
          // Give cookies time to be set
          await new Promise(resolve => setTimeout(resolve, 1000));
          router.push('/creator-onboarding');
        } else {
          // Couldn't auto-login, redirect to login
          setSuccess('Account created! Please sign in.');
          setTimeout(() => {
            router.push('/login');
          }, 1500);
        }
      } else {
        // Fallback: redirect to login
        setSuccess('Account created. Redirecting to login...');
        setTimeout(() => {
          router.push('/login');
        }, 500);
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
          <p className="mt-2 text-sm text-gray-600">Create your creator account</p>
          <p className="text-sm text-gray-500">Join the collaboration platform</p>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg">
          <h2 className="w-full text-center text-2xl font-bold text-gray-900">Join as a Creator</h2>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
              {success}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            <div>
              <label htmlFor="creator-name" className="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                type="text"
                id="creator-name"
                name="full_name"
                required
                disabled={loading}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all duration-200 disabled:opacity-50"
                placeholder="Your full name"
                autoComplete="name"
              />
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                required
                disabled={loading}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all duration-200 disabled:opacity-50"
                placeholder="unique username (e.g. creator_name)"
                autoComplete="username"
              />
              <p className="mt-1 text-xs text-gray-500">3–32 chars. Letters, numbers, dot, dash, underscore.</p>
            </div>

            <div>
              <label htmlFor="creator-email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                id="creator-email"
                name="email"
                required
                disabled={loading}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all duration-200 disabled:opacity-50"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="creator-password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                id="creator-password"
                name="password"
                required
                minLength={8}
                disabled={loading}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all duration-200 disabled:opacity-50"
                placeholder="••••••••"
                autoComplete="new-password"
              />
              <p className="mt-1 text-xs text-gray-500">Must be at least 8 characters</p>
            </div>

            <div className="flex items-start">
              <input
                type="checkbox"
                id="creator-terms"
                name="terms"
                required
                disabled={loading}
                className="mt-1 h-4 w-4 text-gray-900 border-gray-300 rounded disabled:opacity-50"
              />
              <label htmlFor="creator-terms" className="ml-2 block text-sm text-gray-700">
                I agree to the{' '}
                <a href="#" className="text-gray-900 hover:underline">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="text-gray-900 hover:underline">
                  Privacy Policy
                </a>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Account...' : 'Create Creator Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-gray-900 font-medium hover:underline">
              Sign in
            </Link>
            <br />
            <Link href="/brand-signup" className="text-gray-900 font-medium hover:underline">
              Join as a Brand
            </Link>
          </p>
        </div>

        <div className="text-center">
          <Link href="/" className="text-sm text-gray-600 hover:text-gray-900">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
