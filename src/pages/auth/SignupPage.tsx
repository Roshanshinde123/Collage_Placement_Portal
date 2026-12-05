import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { EngineeringBranch } from '@/types';
import { Button } from '@/components/common/Button';
import { Tabs } from '@/components/common/Tabs';

const BRANCH_SCHOOL_MAP: Record<EngineeringBranch, string> = {
  'Computer Engineering': 'School of Computer Engineering & Technology',
  'Information Technology': 'School of Computer Engineering & Technology',
  'Electronics & Telecommunication': 'School of Electrical Engineering',
  'Mechanical Engineering': 'School of Mechanical & Civil Engineering',
  'Chemical Engineering': 'School of Chemical Engineering',
  'Civil Engineering': 'School of Mechanical & Civil Engineering',
};

export const SignupPage: React.FC = () => {
  const { registerStudent } = useAuth();
  const { submitCompanyRegistrationRequest } = useDemoData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'student' | 'company'>('student');

  // Student Registration Form State
  const [name, setName] = useState('');
  const [prn, setPrn] = useState('');
  const [email, setEmail] = useState('');
  const [branch, setBranch] = useState<EngineeringBranch>('Computer Engineering');
  const [graduationYear, setGraduationYear] = useState(2027);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [studentError, setStudentError] = useState('');

  // Company Registration Request State
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [headquarters, setHeadquarters] = useState('');
  const [companySize, setCompanySize] = useState('201–500 employees');
  const [hrLeadName, setHrLeadName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [description, setDescription] = useState('');
  const [companyError, setCompanyError] = useState('');
  const [companySubmittedName, setCompanySubmittedName] = useState('');

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStudentError('');

    if (!name.trim() || !prn.trim() || !email.trim() || !password || !confirmPassword) {
      setStudentError('Please complete all required registration fields.');
      return;
    }
    if (!/^[A-Za-z0-9]{8,16}$/.test(prn.trim())) {
      setStudentError('PRN must be 8–16 alphanumeric characters (e.g. 202301040042).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStudentError('Please enter a valid institutional email address.');
      return;
    }
    if (password.length < 8) {
      setStudentError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setStudentError('Password and Confirm Password do not match.');
      return;
    }
    if (!termsAccepted) {
      setStudentError('Please acknowledge the MITAOE Placement Cell portal terms.');
      return;
    }

    const res = registerStudent({
      name: name.trim(),
      prn: prn.trim(),
      email: email.trim(),
      branch,
      department: BRANCH_SCHOOL_MAP[branch],
      graduationYear: Number(graduationYear),
      password,
    });

    if (!res.success) {
      setStudentError(res.error || 'Registration failed.');
      return;
    }

    showToast('Student account created', 'success', 'Welcome to MITAOE Placement Portal.');
    navigate('/student/dashboard', { replace: true });
  };

  const handleCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCompanyError('');
    setCompanySubmittedName('');

    if (!companyName.trim() || !industry.trim() || !hrLeadName.trim() || !contactEmail.trim()) {
      setCompanyError('Please fill in company name, industry, HR contact name, and email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setCompanyError('Please enter a valid corporate contact email address.');
      return;
    }

    try {
      const created = submitCompanyRegistrationRequest({
        companyName,
        industry,
        website,
        headquarters,
        companySize,
        hrLeadName,
        contactEmail,
        contactPhone,
        description,
      });
      setCompanySubmittedName(created.name);
      showToast(
        'Company request submitted',
        'success',
        'Your request is marked Pending for TPO and Admin review.'
      );
      setCompanyName('');
      setIndustry('');
      setWebsite('');
      setHeadquarters('');
      setHrLeadName('');
      setContactEmail('');
      setContactPhone('');
      setDescription('');
    } catch (err) {
      setCompanyError(err instanceof Error ? err.message : 'Could not submit company request.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#075A96] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Sign In
          </Link>
          <img
            src="/img/branding/mitaoe-logo.png"
            alt="MIT Academy of Engineering"
            className="h-9 w-auto object-contain"
          />
        </div>

        <div className="rounded-xl border border-[#E2E7EE] bg-white p-6 shadow-panel sm:p-8">
          <h1 className="text-[24px] font-bold text-[#14264B] sm:text-[26px]">
            MITAOE Placement Portal Registration
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Students can register directly. Corporate recruiters may submit a company onboarding
            request for TPO verification.
          </p>

          <div className="mt-5">
            <Tabs
              activeTab={tab}
              onChange={(t) => setTab(t as 'student' | 'company')}
              tabs={[
                { id: 'student', label: 'Student Registration' },
                { id: 'company', label: 'Company Registration Request' },
              ]}
            />
          </div>

          {tab === 'student' ? (
            <form onSubmit={handleStudentSubmit} className="mt-6 space-y-4" noValidate>
              <div className="flex items-center gap-2 rounded-lg border border-[#DCEBF8] bg-[#EFF6FC] px-3.5 py-2.5 text-xs text-[#14264B]">
                <GraduationCap className="h-4 w-4 shrink-0 text-[#075A96]" />
                <span>
                  Self-registration is restricted to students. Faculty and TPO accounts are created
                  via institutional invitation; Super Admin accounts are provisioned centrally.
                </span>
              </div>

              {studentError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[#F6C2C2] bg-[#FDECEC] px-3.5 py-2.5 text-[13px] text-[#D64545]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{studentError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Tanmay Kulkarni"
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm focus:border-[#075A96] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    PRN Number
                  </label>
                  <input
                    type="text"
                    required
                    value={prn}
                    onChange={(e) => setPrn(e.target.value)}
                    placeholder="e.g., 202301040110"
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm font-mono focus:border-[#075A96] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Institutional Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student.name@mitaoe.ac.in"
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm focus:border-[#075A96] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Department / Branch
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value as EngineeringBranch)}
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm focus:border-[#075A96] focus:outline-none"
                  >
                    {(Object.keys(BRANCH_SCHOOL_MAP) as EngineeringBranch[]).map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Graduation Year
                  </label>
                  <select
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm focus:border-[#075A96] focus:outline-none"
                  >
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                    <option value={2028}>2028</option>
                    <option value={2029}>2029</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full rounded-lg border border-[#E2E7EE] px-3 py-2 pr-9 text-sm focus:border-[#075A96] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085]"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Confirm Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      type={showConfirmPass ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-lg border border-[#E2E7EE] px-3 py-2 pr-9 text-sm focus:border-[#075A96] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass((p) => !p)}
                      aria-label={showConfirmPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085]"
                    >
                      {showConfirmPass ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#667085]">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#E2E7EE] text-[#075A96]"
                />
                <span>
                  I confirm that my academic details and PRN will be verified by MITAOE Faculty and
                  the Training &amp; Placement Office before drive participation.
                </span>
              </label>

              <Button type="submit" variant="primary" size="lg" className="w-full">
                Create Student Account
              </Button>
            </form>
          ) : (
            <form onSubmit={handleCompanySubmit} className="mt-6 space-y-4" noValidate>
              <div className="flex items-center gap-2 rounded-lg border border-[#DCEBF8] bg-[#EFF6FC] px-3.5 py-2.5 text-xs text-[#14264B]">
                <Building2 className="h-4 w-4 shrink-0 text-[#075A96]" />
                <span>
                  Submitted company onboarding requests receive a <strong>Pending</strong> status
                  and appear in TPO &amp; Super Admin review queues.
                </span>
              </div>

              {companySubmittedName && (
                <div className="flex items-start gap-2 rounded-lg border border-[#BBE5D3] bg-[#E8F5EF] px-3.5 py-3 text-[13px] text-[#16865B]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Registration request for <strong>{companySubmittedName}</strong> submitted with{' '}
                    <strong>Pending</strong> status.
                  </span>
                </div>
              )}

              {companyError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[#F6C2C2] bg-[#FDECEC] px-3.5 py-2.5 text-[13px] text-[#D64545]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{companyError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Industry Sector
                  </label>
                  <input
                    type="text"
                    required
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g., Enterprise SaaS, Automotive"
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    HR Contact Name
                  </label>
                  <input
                    type="text"
                    required
                    value={hrLeadName}
                    onChange={(e) => setHrLeadName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Corporate Email
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Corporate Website
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://company.com"
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Headquarters Location
                  </label>
                  <input
                    type="text"
                    value={headquarters}
                    onChange={(e) => setHeadquarters(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Company Size
                  </label>
                  <select
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
                  >
                    <option value="1–50 employees">1–50 employees</option>
                    <option value="51–200 employees">51–200 employees</option>
                    <option value="201–500 employees">201–500 employees</option>
                    <option value="501–1,000 employees">501–1,000 employees</option>
                    <option value="1,000+ employees">1,000+ employees</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-[#202B3C]">
                    Company Overview &amp; Hiring Scope
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <Button type="submit" variant="navy" size="lg" className="w-full">
                Submit Company Registration Request
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
