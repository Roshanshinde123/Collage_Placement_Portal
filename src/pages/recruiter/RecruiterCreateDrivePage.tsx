import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Save,
  Send,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { DriveType, EngineeringBranch } from '@/types';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { RecruiterLayout } from './RecruiterLayout';

const ALL_BRANCHES: EngineeringBranch[] = [
  'Computer Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Mechanical Engineering',
  'Chemical Engineering',
  'Civil Engineering',
];

const STEPS = ['Basic Details', 'Eligibility Criteria', 'Recruitment Process', 'Review & Submit'];

export const RecruiterCreateDrivePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, createDrive, updateDraftDrive, submitDriveForApproval } = useDemoData();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editDriveId = searchParams.get('editDriveId');
  const existingDraft = editDriveId
    ? dataset.drives.find((d) => d.id === editDriveId && d.companyId === currentUser?.companyId)
    : undefined;

  const company = dataset.companies.find((c) => c.id === currentUser?.companyId);

  const [step, setStep] = useState(0);
  const [jobTitle, setJobTitle] = useState('Associate Full-Stack Software Engineer');
  const [jobDescription, setJobDescription] = useState(
    'Design scalable RESTful APIs in Java/Spring Boot and build modern TypeScript + React dashboards for enterprise cloud infrastructure.'
  );
  const [jobType, setJobType] = useState<DriveType>('Full-Time');
  const [location, setLocation] = useState('Hinjewadi Phase II, Pune');
  const [openings, setOpenings] = useState(6);
  const [packageLpa, setPackageLpa] = useState(9.0);
  const [packageLabel, setPackageLabel] = useState('₹9.0 LPA');

  const [eligibleBranches, setEligibleBranches] = useState<EngineeringBranch[]>([
    'Computer Engineering',
    'Information Technology',
  ]);
  const [minimumCgpa, setMinimumCgpa] = useState(7.5);
  const [maximumBacklogs, setMaximumBacklogs] = useState(0);
  const [graduationYear, setGraduationYear] = useState(2027);
  const [requiredSkillsText, setRequiredSkillsText] = useState(
    'Java, TypeScript, React, Spring Boot, MySQL'
  );

  const [applicationDeadline, setApplicationDeadline] = useState('2027-03-15');
  const [selectionProcess, setSelectionProcess] = useState(
    'Online Technical Assessment → Technical Interview → HR Interview'
  );
  const [roundsText, setRoundsText] = useState(
    'Resume Screening, Online Assessment, Technical Interview, HR Interview'
  );
  const [instructions, setInstructions] = useState(
    'Keep updated primary PDF resume and university transcripts ready for verification.'
  );

  useEffect(() => {
    if (existingDraft) {
      setJobTitle(existingDraft.jobTitle);
      setJobDescription(existingDraft.jobDescription);
      setJobType(existingDraft.jobType);
      setLocation(existingDraft.location);
      setOpenings(existingDraft.openings);
      setPackageLpa(existingDraft.packageLpa);
      setPackageLabel(existingDraft.packageLabel);
      setEligibleBranches(existingDraft.eligibleBranches);
      setMinimumCgpa(existingDraft.minimumCgpa);
      setMaximumBacklogs(existingDraft.maximumBacklogs);
      setGraduationYear(existingDraft.graduationYear);
      setRequiredSkillsText(existingDraft.requiredSkills.join(', '));
      setApplicationDeadline(existingDraft.applicationDeadline);
      setSelectionProcess(existingDraft.selectionProcess);
      setRoundsText(existingDraft.recruitmentRounds.join(', '));
      setInstructions(existingDraft.instructions);
    }
  }, [existingDraft]);

  if (!company) return null;

  const toggleBranch = (b: EngineeringBranch) => {
    setEligibleBranches((prev) =>
      prev.includes(b) ? prev.filter((item) => item !== b) : [...prev, b]
    );
  };

  const buildPayload = () => ({
    jobTitle: jobTitle.trim(),
    jobDescription: jobDescription.trim(),
    jobType,
    location: location.trim(),
    openings: Number(openings),
    packageLpa: Number(packageLpa),
    packageLabel: packageLabel.trim() || `₹${packageLpa} LPA`,
    eligibleBranches,
    minimumCgpa: Number(minimumCgpa),
    maximumBacklogs: Number(maximumBacklogs),
    graduationYear: Number(graduationYear),
    requiredSkills: requiredSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    applicationDeadline,
    selectionProcess: selectionProcess.trim(),
    recruitmentRounds: roundsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    instructions: instructions.trim(),
  });

  const validateBeforeSave = (): boolean => {
    if (!jobTitle.trim() || !jobDescription.trim()) {
      showToast('Missing basic details', 'warning', 'Job title and description are required.');
      setStep(0);
      return false;
    }
    if (eligibleBranches.length === 0) {
      showToast('Select eligible branches', 'warning', 'Choose at least one engineering branch.');
      setStep(1);
      return false;
    }
    if (!applicationDeadline) {
      showToast('Application deadline required', 'warning');
      setStep(2);
      return false;
    }
    return true;
  };

  const handleAction = (submitForApproval: boolean) => {
    if (!validateBeforeSave()) return;
    const payload = buildPayload();

    try {
      if (existingDraft) {
        updateDraftDrive(existingDraft.id, payload);
        if (
          submitForApproval &&
          (existingDraft.status === 'Draft' || existingDraft.status === 'Changes Requested')
        ) {
          submitDriveForApproval(existingDraft.id);
          showToast(
            'Drive submitted for TPO approval',
            'success',
            `"${payload.jobTitle}" is now in TPO Drive Approvals.`
          );
        } else {
          showToast('Job posting updated', 'success', payload.jobTitle);
        }
      } else {
        createDrive(company.id, payload, submitForApproval);
        showToast(
          submitForApproval ? 'Drive submitted for TPO approval' : 'Drive saved as Draft',
          'success',
          submitForApproval
            ? 'MITAOE TPO will review and publish once company is verified.'
            : 'You can edit or submit this draft from Placement Drives.'
        );
      }
      navigate('/recruiter/drives');
    } catch (err) {
      showToast(
        'Action failed',
        'error',
        err instanceof Error ? err.message : 'Unable to save placement drive'
      );
    }
  };

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
              {existingDraft ? 'Edit Placement Drive Draft' : 'Create Placement Drive'}
            </h1>
            <p className="text-xs text-slate-500">
              Multi-step recruitment drive builder • Recruiter cannot directly publish or self-approve drives.
            </p>
          </div>
          <Badge status={company.verificationStatus}>Company: {company.verificationStatus}</Badge>
        </div>

        {company.verificationStatus !== 'Verified' && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong>Verification Notice:</strong> {company.name} is currently{' '}
              <strong>{company.verificationStatus}</strong>. You may save a draft or submit this
              drive for TPO review, but TPO can only publish it after company verification is{' '}
              <strong>Verified</strong>.
            </span>
          </div>
        )}

        {/* Stepper */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((label, idx) => {
            const active = idx === step;
            const done = idx < step;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(idx)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? 'border-[#095395] bg-[#EFF6FF] text-[#141D49]'
                    : done
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-500'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    active
                      ? 'bg-[#095395] text-white'
                      : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        <Card>
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-[#141D49]">Step 1: Basic Drive Details</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">Job Title</label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Job Type</label>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value as DriveType)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Internship">Internship</option>
                    <option value="Internship + PPO">Internship + PPO</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Number of Openings</label>
                  <input
                    type="number"
                    min={1}
                    value={openings}
                    onChange={(e) => setOpenings(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700">Numeric LPA</label>
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      value={packageLpa}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setPackageLpa(v);
                        setPackageLabel(`₹${v} LPA`);
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700">Display Package</label>
                    <input
                      type="text"
                      value={packageLabel}
                      onChange={(e) => setPackageLabel(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">Job Description</label>
                  <textarea
                    rows={4}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-[#141D49]">Step 2: Eligibility Criteria</h2>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Eligible Engineering Branches
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ALL_BRANCHES.map((branch) => {
                    const checked = eligibleBranches.includes(branch);
                    return (
                      <label
                        key={branch}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                          checked
                            ? 'border-[#095395] bg-[#EFF6FF] text-[#141D49]'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleBranch(branch)}
                          className="h-4 w-4 rounded border-slate-300 text-[#095395]"
                        />
                        {branch}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Minimum CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    value={minimumCgpa}
                    onChange={(e) => setMinimumCgpa(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Maximum Active Backlogs
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={maximumBacklogs}
                    onChange={(e) => setMaximumBacklogs(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Graduation Year</label>
                  <input
                    type="number"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Required Technical Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={requiredSkillsText}
                  onChange={(e) => setRequiredSkillsText(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-[#141D49]">
                Step 3: Recruitment Timeline &amp; Rounds
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Application Deadline
                  </label>
                  <input
                    type="date"
                    value={applicationDeadline}
                    onChange={(e) => setApplicationDeadline(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Selection Process Summary
                  </label>
                  <input
                    type="text"
                    value={selectionProcess}
                    onChange={(e) => setSelectionProcess(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Recruitment Rounds (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={roundsText}
                    onChange={(e) => setRoundsText(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Candidate Instructions
                  </label>
                  <textarea
                    rows={3}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#141D49]">Step 4: Review &amp; Submit</h2>
                <Button variant="ghost" size="xs" onClick={() => setStep(0)}>
                  Edit Details
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-slate-500">Company &amp; Role</span>
                  <p className="mt-0.5 text-sm font-bold text-[#141D49]">
                    {jobTitle} ({jobType})
                  </p>
                  <p className="text-slate-600">{company.name}</p>
                </div>
                <div>
                  <span className="text-slate-500">Package &amp; Location</span>
                  <p className="mt-0.5 text-sm font-bold text-[#095395]">{packageLabel}</p>
                  <p className="text-slate-600">
                    {location} • {openings} openings
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500">Description</span>
                  <p className="mt-0.5 text-slate-700">{jobDescription}</p>
                </div>
                <div>
                  <span className="text-slate-500">Eligibility</span>
                  <p className="mt-0.5 font-bold text-slate-800">
                    CGPA ≥ {minimumCgpa} • Max Backlogs ≤ {maximumBacklogs} • Batch {graduationYear}
                  </p>
                  <p className="text-slate-600">{eligibleBranches.join(', ')}</p>
                </div>
                <div>
                  <span className="text-slate-500">Deadline &amp; Rounds</span>
                  <p className="mt-0.5 font-bold text-slate-800">{applicationDeadline}</p>
                  <p className="text-slate-600">{roundsText}</p>
                </div>
              </div>
            </div>
          )}

          {/* Step Navigation Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <Button
              variant="outline"
              size="sm"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" /> Previous
            </Button>

            <div className="flex flex-wrap items-center gap-2">
              {step < 3 ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setStep((s) => Math.min(3, s + 1))}
                >
                  Next Step <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <>
                  {(!existingDraft ||
                    existingDraft.status === 'Draft' ||
                    existingDraft.status === 'Changes Requested') && (
                    <Button variant="outline" size="sm" onClick={() => handleAction(false)}>
                      <Save className="h-4 w-4" /> Save Draft
                    </Button>
                  )}
                  <Button variant="primary" size="sm" onClick={() => handleAction(true)}>
                    <Send className="h-4 w-4" />{' '}
                    {existingDraft &&
                    existingDraft.status !== 'Draft' &&
                    existingDraft.status !== 'Changes Requested'
                      ? 'Save Changes'
                      : 'Submit for TPO Approval'}
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
      </div>
    </RecruiterLayout>
  );
};
