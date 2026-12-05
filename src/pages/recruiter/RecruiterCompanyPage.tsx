import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Edit3, Save, Send, ShieldCheck, Upload, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { Company } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { RecruiterLayout } from './RecruiterLayout';

export const RecruiterCompanyPage: React.FC<{ initialFocusVerification?: boolean }> = ({
  initialFocusVerification = false,
}) => {
  const { currentUser } = useAuth();
  const { dataset, updateCompanyProfile, submitCompanyVerification } = useDemoData();
  const { showToast } = useToast();

  const company = dataset.companies.find((c) => c.id === currentUser?.companyId);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Company | null>(company ?? null);
  const [verificationNotes, setVerificationNotes] = useState(
    'AY 2026–27 Corporate registration, compensation sheet, and MITAOE campus hiring authorization attached.'
  );
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  useEffect(() => {
    if (company && !editing) {
      setForm(company);
    }
  }, [company, editing]);

  if (!company || !form) {
    return (
      <RecruiterLayout>
        <Card>Company profile not found.</Card>
      </RecruiterLayout>
    );
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => (prev ? { ...prev, logoUrl: reader.result as string } : prev));
        showToast('Logo preview loaded', 'info', 'Click Save Profile to apply.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyProfile(company.id, {
      name: form.name,
      logoUrl: form.logoUrl,
      industry: form.industry,
      description: form.description,
      website: form.website,
      headquarters: form.headquarters,
      companySize: form.companySize,
      contactEmail: form.contactEmail,
      contactPhone: form.contactPhone,
      hrLeadName: form.hrLeadName,
    });
    setEditing(false);
    showToast('Company profile saved', 'success', company.name);
  };

  const handleSubmitVerification = () => {
    try {
      submitCompanyVerification(company.id, verificationNotes);
      showToast(
        'Verification submitted to TPO',
        'success',
        'TPO will review and verify your company profile.'
      );
    } catch (err) {
      showToast(
        'Submission error',
        'error',
        err instanceof Error ? err.message : 'Unable to submit verification'
      );
    }
  };

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
              {initialFocusVerification ? 'Company Verification Center' : 'Company Profile & Verification'}
            </h1>
            <p className="text-xs text-slate-500">
              Maintain corporate details and complete mandatory MITAOE TPO verification before publishing drives.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!editing ? (
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Edit3 className="h-4 w-4" /> Edit Company Profile
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setForm(company);
                    setEditing(false);
                  }}
                >
                  <X className="h-4 w-4" /> Cancel
                </Button>
                <Button type="submit" form="company-form" variant="success" size="sm">
                  <Save className="h-4 w-4" /> Save Profile
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Verification Action Banner */}
        <Card className="border-blue-200 bg-gradient-to-r from-[#EFF6FF] to-white">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#095395]" />
                <h2 className="text-base font-bold text-[#141D49]">
                  Corporate Verification Status:
                </h2>
                <Badge status={company.verificationStatus}>{company.verificationStatus}</Badge>
              </div>
              <p className="text-xs text-slate-600 max-w-2xl">
                {company.verificationNotes ||
                  'Verified companies can have placement drives approved and published directly by the MITAOE Placement Office.'}
              </p>
            </div>

            {company.verificationStatus !== 'Verified' && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {company.verificationStatus === 'Pending' ? (
                  <Badge tone="warning">Awaiting TPO Review</Badge>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setConfirmSubmitOpen(true)}
                  >
                    <Send className="h-4 w-4" /> Submit Verification to TPO
                  </Button>
                )}
              </div>
            )}
          </div>

          {company.verificationStatus !== 'Verified' && company.verificationStatus !== 'Pending' && (
            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700">
                Verification Submission Notes for TPO
              </label>
              <input
                type="text"
                value={verificationNotes}
                onChange={(e) => setVerificationNotes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          )}
        </Card>

        {/* Company Details Form */}
        <form id="company-form" onSubmit={handleSave}>
          <Card>
            <CardHeader
              title="Corporate & Recruiter Information"
              subtitle="Displayed to MITAOE Placement Office and eligible students on job listings"
            />

            <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-4">
              <img
                src={form.logoUrl || '/img/companies/company-placeholder.png'}
                alt={form.name}
                className="h-16 w-16 rounded-xl border border-slate-200 bg-white p-1 object-contain"
              />
              <div>
                <p className="text-sm font-bold text-[#141D49]">{form.name}</p>
                <p className="text-xs text-slate-500">{form.industry}</p>
                {editing && (
                  <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Upload className="h-3.5 w-3.5" /> Change Logo
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-600">Company Name</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Industry</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Website</label>
                <input
                  type="url"
                  disabled={!editing}
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Headquarters</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.headquarters}
                  onChange={(e) => setForm({ ...form, headquarters: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Company Size</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.companySize}
                  onChange={(e) => setForm({ ...form, companySize: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Lead Recruiter Name</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.hrLeadName}
                  onChange={(e) => setForm({ ...form, hrLeadName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Contact Email</label>
                <input
                  type="email"
                  disabled={!editing}
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Contact Phone</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600">Company Overview</label>
                <textarea
                  rows={3}
                  disabled={!editing}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
            </div>
          </Card>
        </form>

        {/* Verification Audit History */}
        <Card>
          <CardHeader
            title="Verification Audit History"
            subtitle="Documented submissions and MITAOE TPO review outcomes"
          />
          <div className="mt-4 space-y-3">
            {company.verificationHistory.map((h) => (
              <div
                key={h.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge status={h.status}>{h.status}</Badge>
                    <span className="text-xs font-bold text-slate-800">{h.reviewedBy}</span>
                  </div>
                  <p className="text-xs text-slate-600">{h.notes}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
                  <Clock className="h-3.5 w-3.5" /> {formatDateTime(h.timestamp)}
                </span>
              </div>
            ))}
            {company.verificationStatus === 'Verified' && (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Company verified for drive publication.
              </div>
            )}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmSubmitOpen}
        onClose={() => setConfirmSubmitOpen(false)}
        onConfirm={handleSubmitVerification}
        variant="primary"
        title="Submit Company Verification"
        description={`Submit ${company.name} to the MITAOE Training & Placement Office for AY 2026–27 verification?`}
        confirmLabel="Submit for Review"
      />
    </RecruiterLayout>
  );
};
