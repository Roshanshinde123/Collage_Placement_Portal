import React, { useEffect, useState } from 'react';
import { Camera, CheckCircle2, Edit3, Eye, Save, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { EngineeringBranch, StudentProfile } from '@/types';
import { calculateProfileCompletion } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { Modal } from '@/components/common/Modal';
import { StudentLayout } from './StudentLayout';

const BRANCHES: EngineeringBranch[] = [
  'Computer Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Mechanical Engineering',
  'Chemical Engineering',
  'Civil Engineering',
];

export const StudentProfilePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, updateStudentProfile } = useDemoData();
  const { showToast } = useToast();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  const [editing, setEditing] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [form, setForm] = useState<StudentProfile | null>(student ?? null);

  useEffect(() => {
    if (student && !editing) {
      setForm(student);
    }
  }, [student, editing]);

  if (!student || !form) {
    return (
      <StudentLayout>
        <Card>Student profile not found.</Card>
      </StudentLayout>
    );
  }

  const completion = calculateProfileCompletion(student);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => (prev ? { ...prev, avatarUrl: reader.result as string } : prev));
        showToast('Photo preview loaded', 'info', 'Click Save Changes to persist avatar.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudentProfile(student.id, {
      name: form.name,
      phone: form.phone,
      dob: form.dob,
      address: form.address,
      avatarUrl: form.avatarUrl,
      department: form.department,
      branch: form.branch,
      graduationYear: Number(form.graduationYear),
      currentSemester: Number(form.currentSemester),
      cgpa: Number(form.cgpa),
      activeBacklogs: Number(form.activeBacklogs),
      previousBacklogs: Number(form.previousBacklogs),
      headline: form.headline,
      bio: form.bio,
      programmingLanguages: form.programmingLanguages,
      frameworks: form.frameworks,
      toolsList: form.toolsList,
      linkedinUrl: form.linkedinUrl,
      githubUrl: form.githubUrl,
      portfolioUrl: form.portfolioUrl,
      placementPreferences: form.placementPreferences,
    });
    setEditing(false);
    showToast('Profile saved', 'success', 'Your student profile and placement preferences are updated.');
  };

  const handleCancel = () => {
    setForm(student);
    setEditing(false);
  };

  return (
    <StudentLayout>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">My Student Profile</h1>
            <p className="text-xs text-slate-500">
              Manage personal, academic, and professional details used for placement eligibility.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
              <Eye className="h-4 w-4" /> Preview Profile
            </Button>
            {!editing ? (
              <Button variant="primary" size="sm" onClick={() => setEditing(true)}>
                <Edit3 className="h-4 w-4" /> Edit Profile
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={handleCancel}>
                  <X className="h-4 w-4" /> Cancel
                </Button>
                <Button type="submit" variant="success" size="sm">
                  <Save className="h-4 w-4" /> Save Changes
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Profile Header Card */}
        <Card>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={form.avatarUrl || '/img/ui/default-avatar.png'}
                  alt={form.name}
                  className="h-20 w-20 rounded-full border-2 border-[#075A96]/20 object-cover"
                />
                {editing && (
                  <label className="absolute bottom-0 right-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#075A96] text-white shadow hover:bg-[#054472]">
                    <Camera className="h-3.5 w-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-[#14264B]">{form.name}</h2>
                  <Badge status={student.academicVerified ? 'Verified' : 'Pending'}>
                    {student.academicVerified ? 'Faculty / TPO Verified' : 'Verification Pending'}
                  </Badge>
                </div>
                <p className="text-xs font-mono text-slate-500">PRN: {form.prn} • {form.email}</p>
                <p className="mt-1 text-xs font-medium text-[#075A96]">{form.headline}</p>
              </div>
            </div>

            <div className="w-full rounded-xl border border-[#E2E7EE] bg-[#F4F6F9] p-3.5 sm:w-64">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#202B3C]">Profile Completion</span>
                <span className="text-[#075A96] tabular-nums">{completion.percentage}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#075A96] transition-all"
                  style={{ width: `${completion.percentage}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                {completion.missingItems.length === 0
                  ? 'All placement readiness fields completed.'
                  : `Next: ${completion.missingItems[0]}`}
              </p>
            </div>
          </div>
        </Card>

        {/* Personal Information */}
        <Card>
          <CardHeader title="Personal Information" subtitle="Identity & campus contact information" />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600">Full Name</label>
              <input
                type="text"
                disabled={!editing}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">PRN Number</label>
              <input
                type="text"
                disabled
                value={form.prn}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-mono text-slate-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Email</label>
              <input
                type="email"
                disabled
                value={form.email}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Phone</label>
              <input
                type="text"
                disabled={!editing}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Date of Birth</label>
              <input
                type="date"
                disabled={!editing}
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-semibold text-slate-600">Address</label>
              <input
                type="text"
                disabled={!editing}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
          </div>
        </Card>

        {/* Academic Information */}
        <Card>
          <CardHeader
            title="Academic Information"
            subtitle="Directly evaluated by the placement eligibility rule engine"
          />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600">Department / School</label>
              <input
                type="text"
                disabled={!editing}
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Branch</label>
              <select
                disabled={!editing}
                value={form.branch}
                onChange={(e) =>
                  setForm({ ...form, branch: e.target.value as EngineeringBranch })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Graduation Year</label>
              <input
                type="number"
                disabled={!editing}
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Current Semester</label>
              <input
                type="number"
                min={1}
                max={8}
                disabled={!editing}
                value={form.currentSemester}
                onChange={(e) => setForm({ ...form, currentSemester: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">CGPA (out of 10)</label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={10}
                disabled={!editing}
                value={form.cgpa}
                onChange={(e) => setForm({ ...form, cgpa: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Active Backlogs</label>
              <input
                type="number"
                min={0}
                disabled={!editing}
                value={form.activeBacklogs}
                onChange={(e) => setForm({ ...form, activeBacklogs: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Previous Backlogs</label>
              <input
                type="number"
                min={0}
                disabled={!editing}
                value={form.previousBacklogs}
                onChange={(e) => setForm({ ...form, previousBacklogs: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
          </div>
        </Card>

        {/* Professional Information */}
        <Card>
          <CardHeader
            title="Professional Information & Links"
            subtitle="Comma-separated technical stack and public portfolio URLs"
          />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600">Profile Headline</label>
              <input
                type="text"
                disabled={!editing}
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Programming Languages (comma-separated)
              </label>
              <input
                type="text"
                disabled={!editing}
                value={form.programmingLanguages.join(', ')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    programmingLanguages: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Frameworks (comma-separated)
              </label>
              <input
                type="text"
                disabled={!editing}
                value={form.frameworks.join(', ')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    frameworks: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Developer Tools (comma-separated)
              </label>
              <input
                type="text"
                disabled={!editing}
                value={form.toolsList.join(', ')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    toolsList: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">LinkedIn URL</label>
              <input
                type="url"
                disabled={!editing}
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">GitHub URL</label>
              <input
                type="url"
                disabled={!editing}
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Portfolio URL</label>
              <input
                type="url"
                disabled={!editing}
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600">Career Bio</label>
              <textarea
                rows={3}
                disabled={!editing}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
          </div>
        </Card>

        {/* Placement Preferences */}
        <Card>
          <CardHeader
            title="Placement Preferences"
            subtitle="Target job roles, locations, work mode, and compensation expectations"
          />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Preferred Roles (comma-separated)
              </label>
              <input
                type="text"
                disabled={!editing}
                value={(form.placementPreferences?.preferredRoles ?? []).join(', ')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    placementPreferences: {
                      preferredRoles: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                      preferredLocations: form.placementPreferences?.preferredLocations ?? [],
                      workMode: form.placementPreferences?.workMode ?? 'Any',
                      expectedPackageLpa: form.placementPreferences?.expectedPackageLpa,
                    },
                  })
                }
                placeholder="Software Engineer, Backend Developer"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Preferred Locations (comma-separated)
              </label>
              <input
                type="text"
                disabled={!editing}
                value={(form.placementPreferences?.preferredLocations ?? []).join(', ')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    placementPreferences: {
                      preferredRoles: form.placementPreferences?.preferredRoles ?? [],
                      preferredLocations: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                      workMode: form.placementPreferences?.workMode ?? 'Any',
                      expectedPackageLpa: form.placementPreferences?.expectedPackageLpa,
                    },
                  })
                }
                placeholder="Pune, Bengaluru, Hyderabad"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Preferred Work Mode</label>
              <select
                disabled={!editing}
                value={form.placementPreferences?.workMode ?? 'Any'}
                onChange={(e) =>
                  setForm({
                    ...form,
                    placementPreferences: {
                      preferredRoles: form.placementPreferences?.preferredRoles ?? [],
                      preferredLocations: form.placementPreferences?.preferredLocations ?? [],
                      workMode: e.target.value as 'Any' | 'On-site' | 'Hybrid' | 'Remote',
                      expectedPackageLpa: form.placementPreferences?.expectedPackageLpa,
                    },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              >
                <option value="Any">Any</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Expected Minimum Package (LPA)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                disabled={!editing}
                value={form.placementPreferences?.expectedPackageLpa ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    placementPreferences: {
                      preferredRoles: form.placementPreferences?.preferredRoles ?? [],
                      preferredLocations: form.placementPreferences?.preferredLocations ?? [],
                      workMode: form.placementPreferences?.workMode ?? 'Any',
                      expectedPackageLpa: e.target.value ? Number(e.target.value) : undefined,
                    },
                  })
                }
                placeholder="e.g., 8"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>
          </div>
        </Card>
      </form>

      {/* Profile Preview Modal */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Recruiter-Facing Student Profile Preview"
        subtitle="How verified MITAOE student details appear to recruiters"
        size="lg"
        footer={
          <Button variant="primary" size="sm" onClick={() => setPreviewOpen(false)}>
            Close Preview
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4 border-b border-slate-200 pb-4">
            <img
              src={form.avatarUrl || '/img/ui/default-avatar.png'}
              alt={form.name}
              className="h-16 w-16 rounded-full border border-slate-200 object-cover"
            />
            <div>
              <h3 className="text-lg font-extrabold text-[#14264B]">{form.name}</h3>
              <p className="text-xs text-slate-600">
                {form.branch} • Batch {form.graduationYear} • PRN {form.prn}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <Badge tone="brand">CGPA: {form.cgpa.toFixed(2)}</Badge>
                <Badge tone={form.activeBacklogs === 0 ? 'success' : 'warning'}>
                  Active Backlogs: {form.activeBacklogs}
                </Badge>
                {student.academicVerified && (
                  <Badge tone="success">
                    <CheckCircle2 className="h-3 w-3" /> Verified Record
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <p className="text-sm text-slate-700">{form.bio}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="font-bold text-[#141D49]">Languages</p>
              <p className="mt-1 text-slate-600">{form.programmingLanguages.join(', ') || '—'}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="font-bold text-[#141D49]">Frameworks</p>
              <p className="mt-1 text-slate-600">{form.frameworks.join(', ') || '—'}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="font-bold text-[#141D49]">Tools</p>
              <p className="mt-1 text-slate-600">{form.toolsList.join(', ') || '—'}</p>
            </div>
          </div>
        </div>
      </Modal>
    </StudentLayout>
  );
};
