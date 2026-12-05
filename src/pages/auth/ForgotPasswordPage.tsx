import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Button } from '@/components/common/Button';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const clean = email.trim();
    if (!clean) {
      setErrorMsg('Please enter your institutional email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F6F9] px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-[#E2E7EE] bg-white p-6 shadow-panel sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <img
            src="/img/branding/mitaoe-logo.png"
            alt="MIT Academy of Engineering"
            className="h-9 w-auto object-contain"
          />
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#075A96] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
          </Link>
        </div>

        <h1 className="text-[24px] font-bold text-[#14264B]">Reset Portal Password</h1>
        <p className="mt-1.5 text-sm text-[#667085]">
          Enter your registered institutional email to initiate password recovery.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-[#F6C2C2] bg-[#FDECEC] px-3.5 py-2.5 text-[13px] text-[#D64545]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {submitted ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-2.5 rounded-lg border border-[#BBE5D3] bg-[#E8F5EF] p-4 text-[13px] text-[#16865B]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Frontend Prototype Mode</p>
                <p className="mt-1">
                  Password reset emails require a connected backend email service (planned for Spring
                  Boot Auth Integration). Contact your MITAOE portal administrator or refer to{' '}
                  <code>README.md</code> for frontend testing credentials.
                </p>
              </div>
            </div>
            <Link to="/login" className="block">
              <Button variant="primary" size="md" className="w-full">
                Return to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-[13px] font-semibold text-[#202B3C]"
              >
                Institutional Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@mitaoe.ac.in"
                  className="w-full rounded-lg border border-[#E2E7EE] px-3 py-2.5 pl-9 text-sm focus:border-[#075A96] focus:outline-none"
                />
              </div>
            </div>
            <Button type="submit" variant="primary" size="lg" className="w-full">
              Request Password Reset
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};
