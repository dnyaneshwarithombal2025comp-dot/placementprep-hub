'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';

function SignInContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');
  const router = useRouter();
  const [isCandidate, setIsCandidate] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please enter email and password');
      return;
    }
    setLoading(true);
    setErrorMessage('');
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });
    if (result?.error) {
      setErrorMessage('Invalid email or password');
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Column – Branding & Welcome */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-700 to-indigo-900 text-white flex-col justify-between p-12">
        <div>
          <h1 className="text-4xl font-bold">PlacementPrep Hub</h1>
          <p className="text-blue-200 mt-2">Your smart companion for campus placements</p>
        </div>
        <div className="space-y-6">
          <p className="text-2xl font-light leading-snug">
            “The only way to do great work is to love what you do.”
          </p>
          <p className="text-blue-200">– Steve Jobs</p>
        </div>
        <div className="text-sm text-blue-200">
          © 2026 PlacementPrep Hub. All rights reserved.
        </div>
      </div>

      {/* Right Column – Sign‑in Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gray-100">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
          {/* Role Toggle */}
          <div className="flex gap-4 mb-8 border-b pb-2">
            <button
              onClick={() => setIsCandidate(true)}
              className={`text-lg font-medium pb-2 transition ${
                isCandidate
                  ? 'text-blue-700 border-b-2 border-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              I'm a Candidate
            </button>
            <button
              onClick={() => setIsCandidate(false)}
              className={`text-lg font-medium pb-2 transition ${
                !isCandidate
                  ? 'text-blue-700 border-b-2 border-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              I'm an Employer
            </button>
          </div>

          {/* Error Message */}
          {(error || errorMessage) && (
            <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-800 text-sm rounded-lg">
              {errorMessage || (error === 'CredentialsSignin' ? 'Invalid email or password' : 'Authentication failed')}
            </div>
          )}

          {/* GitHub Sign-in Button */}
          <div className="space-y-3">
            <button
              onClick={() => signIn('github', { callbackUrl: '/dashboard' })}
              className="w-full flex items-center justify-center gap-3 bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-900 transition font-medium"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.49.5.09.68-.21.68-.47 0-.23-.01-.85-.01-1.66-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02.8-.22 1.65-.33 2.5-.33.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85 0 1.34-.01 2.42-.01 2.75 0 .26.18.57.69.47C19.13 20.17 22 16.42 22 12c0-5.52-4.48-10-10-10z"/>
              </svg>
              Continue with GitHub
            </button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">OR</span>
            </div>
          </div>

          {/* Email / Password Section */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-gray-400 rounded-lg p-3 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">Password *</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border border-gray-400 rounded-lg p-3 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="text-center mt-4">
            <Link href="/auth/register" className="text-blue-700 hover:text-blue-900 text-sm font-medium">
              Don't have an account? Register
            </Link>
          </div>

          <p className="text-center text-xs text-gray-600 mt-6">
            By signing in, you accept the{' '}
            <a href="#" className="text-blue-700">Terms of Service</a> and acknowledge our{' '}
            <a href="#" className="text-blue-700">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="flex justify-center items-center h-screen">Loading...</div>}>
      <SignInContent />
    </Suspense>
  );
}