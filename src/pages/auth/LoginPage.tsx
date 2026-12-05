import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ROLE_DASHBOARD_PATH } from '@/services/mockAuthService';
import { Button } from '@/components/common/Button';

export const LoginPage: React.FC = () => {
  const { login, isAuthenticated, currentUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      navigate(ROLE_DASHBOARD_PATH[currentUser.role], { replace: true });
    }
  }, [isAuthenticated, currentUser, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg('Please enter your institutional email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    const res = login(trimmedEmail, password, rememberMe);
    if (!res.success || !res.user) {
      setErrorMsg(res.error || 'Authentication failed. Please check your credentials.');
      return;
    }

    showToast(`Welcome, ${res.user.name}`, 'success');
    navigate(ROLE_DASHBOARD_PATH[res.user.role], { replace: true });
  };

  return (
    <div className="min-h-screen grid grid-cols-1 bg-[#F4F6F9] lg:grid-cols-12">
      {/* LEFT SECTION: Authentic MITAOE Academic Building Photograph */}
      <div className="relative hidden overflow-hidden bg-[#14264B] lg:block lg:col-span-6 xl:col-span-7">
        <img
          src="/img/campus/mitaoe-building.jpg"
          alt="MIT Academy of Engineering Main Academic Building, Alandi, Pune"
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(20,38,75,0.18) 0%, rgba(20,38,75,0.68) 100%)',
          }}
        />
        <div className="absolute bottom-8 left-8 right-8 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-100">
            Alandi (D), Pune
          </p>
          <p className="mt-1 text-xl font-bold tracking-tight">
            MIT Academy of Engineering
          </p>
        </div>
      </div>

      {/* RIGHT SECTION: Official Logo + Login Form */}
      <div className="flex items-center justify-center bg-white px-5 py-10 sm:px-10 lg:col-span-6 xl:col-span-5">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <img
              src="/img/branding/mitaoe-logo.png"
              alt="MIT Academy of Engineering"
              className="h-11 w-auto object-contain"
            />
          </div>

          <h1 className="text-[26px] font-bold leading-tight text-[#14264B] sm:text-[28px]">
            Welcome to MITAOE Placement Portal
          </h1>
          <p className="mt-2 text-sm text-[#667085]">
            Sign in to access your placement and career management workspace.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#F6C2C2] bg-[#FDECEC] px-3.5 py-3 text-[13px] font-medium text-[#D64545]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-[13px] font-semibold text-[#202B3C]"
              >
                Institutional Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@mitaoe.ac.in"
                  className="w-full rounded-lg border border-[#E2E7EE] bg-white py-2.5 pl-9 pr-3 text-sm text-[#202B3C] transition focus:border-[#075A96] focus:outline-none focus:ring-2 focus:ring-[#075A96]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[13px] font-semibold text-[#202B3C]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-[#E2E7EE] bg-white py-2.5 pl-9 pr-10 text-sm text-[#202B3C] transition focus:border-[#075A96] focus:outline-none focus:ring-2 focus:ring-[#075A96]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#667085] hover:bg-slate-100 hover:text-[#202B3C]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[#667085]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E2E7EE] text-[#075A96] focus:ring-[#075A96]"
                />
                <span>Remember Me</span>
              </label>

              <Link
                to="/forgot-password"
                className="font-semibold text-[#075A96] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full">
              Sign In
            </Button>
          </form>

          <div className="mt-6 border-t border-[#E2E7EE] pt-5 text-center text-[13px] text-[#667085]">
            New student?{' '}
            <Link to="/signup" className="font-semibold text-[#075A96] hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
