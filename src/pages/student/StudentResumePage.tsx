import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { mockStudentService } from '@/services/mockStudentService';
import { ResumeVersion } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Modal } from '@/components/common/Modal';
import { StudentLayout } from './StudentLayout';

export const StudentResumePage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    dataset,
    uploadStudentResume,
    setPrimaryStudentResume,
    deleteStudentResume,
  } = useDemoData();
  const { showToast } = useToast();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewResume, setPreviewResume] = useState<ResumeVersion | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResumeVersion | null>(null);

  const [title, setTitle] = useState('');
  const [targetRole, setTargetRole] = useState('Software Development Engineer');
  const [setPrimary, setSetPrimary] = useState(true);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [selectedFileSize, setSelectedFileSize] = useState('');
  const [selectedDataUrl, setSelectedDataUrl] = useState('');

  // Simulated Resume Analysis & JD Matching state
  const publishedDrives = dataset.drives.filter((d) => d.status === 'Published');
  const [selectedDriveId, setSelectedDriveId] = useState<string>(publishedDrives[0]?.id ?? '');
  const [customJdText, setCustomJdText] = useState('');

  const selectedDrive = publishedDrives.find((d) => d.id === selectedDriveId) ?? null;

  const analysis = useMemo(() => {
    if (!student) return null;
    return mockStudentService.analyzeResumeSimulated(
      student,
      customJdText.trim() ? null : selectedDrive,
      customJdText
    );
  }, [student, selectedDrive, customJdText]);

  if (!student) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      showToast('PDF file recommended', 'warning', 'Selected file will still preview locally.');
    }
    setSelectedFileName(file.name);
    setSelectedFileSize(`${Math.max(12, Math.round(file.size / 1024))} KB`);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '));
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalFileName = selectedFileName || `${student.name.replace(/\s+/g, '_')}_MITAOE.pdf`;
    uploadStudentResume(student.id, {
      title: title.trim() || 'Campus Placement Resume',
      fileName: finalFileName,
      fileSizeLabel: selectedFileSize || '210 KB',
      isPrimary: setPrimary,
      targetRole: targetRole.trim() || 'Software Engineer',
      previewDataUrl: selectedDataUrl || undefined,
      summaryText: `${student.name} • ${student.branch} (CGPA ${student.cgpa.toFixed(2)}) • ${student.skills
        .map((s) => s.name)
        .join(', ')}`,
    });
    setUploadOpen(false);
    setTitle('');
    setSelectedFileName('');
    setSelectedDataUrl('');
    showToast('Resume saved locally', 'success', 'Local browser preview attached to your profile.');
  };

  const handleDownload = (resume: ResumeVersion) => {
    const blobUrl =
      resume.previewDataUrl ||
      URL.createObjectURL(
        new Blob(
          [
            `MITAOE PLACEMENT PORTAL - RESUME EXPORT\n\nCandidate: ${student.name}\nPRN: ${student.prn}\nBranch: ${student.branch}\nCGPA: ${student.cgpa.toFixed(2)}\nResume Title: ${resume.title}\n\nSummary:\n${resume.summaryText || student.bio}\n\nSkills:\n${student.skills.map((s) => `${s.name} (${s.proficiency})`).join(', ')}`,
          ],
          { type: 'text/plain;charset=utf-8' }
        )
      );

    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = resume.previewDataUrl ? resume.fileName : `${resume.fileName.replace(/\.pdf$/i, '')}_summary.txt`;
    a.click();
    showToast('Download started', 'info', 'Exported from local browser storage.');
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Resume Management &amp; Skill Match
            </h1>
            <p className="text-xs text-[#667085]">
              Upload PDF resumes with local preview, manage versions, and match keywords against drives.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" /> Upload PDF Resume
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Resume Versions */}
          <div className="space-y-4 lg:col-span-7">
            <Card>
              <CardHeader
                title={`Resume Versions (${student.resumes.length})`}
                subtitle="Your primary resume is attached automatically when applying to drives"
              />

              <div className="mt-4 space-y-3">
                {student.resumes.map((res) => (
                  <div
                    key={res.id}
                    className={`rounded-xl border p-4 transition ${
                      res.isPrimary
                        ? 'border-[#075A96] bg-[#EFF6FF]/50'
                        : 'border-[#E2E7EE] bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#14264B] text-white">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-[#14264B]">{res.title}</h3>
                            {res.isPrimary && (
                              <Badge tone="success">
                                <Star className="h-3 w-3" /> Primary
                              </Badge>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs font-mono text-slate-500">
                            {res.fileName} • {res.fileSizeLabel}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            Uploaded {formatDateTime(res.uploadedAt)}
                            {res.targetRole ? ` • Target: ${res.targetRole}` : ''}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3">
                      <Button variant="outline" size="xs" onClick={() => setPreviewResume(res)}>
                        <Eye className="h-3.5 w-3.5" /> Preview
                      </Button>
                      <Button variant="outline" size="xs" onClick={() => handleDownload(res)}>
                        <Download className="h-3.5 w-3.5" /> Download
                      </Button>
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => {
                          setTitle(`${res.title} (Updated)`);
                          setTargetRole(res.targetRole || 'Software Development Engineer');
                          setSetPrimary(res.isPrimary);
                          setUploadOpen(true);
                        }}
                      >
                        <Upload className="h-3.5 w-3.5" /> Replace
                      </Button>
                      {!res.isPrimary && (
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => {
                            setPrimaryStudentResume(student.id, res.id);
                            showToast('Primary resume updated', 'success', res.title);
                          }}
                        >
                          Set as Primary
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => setDeleteTarget(res)}
                        className="ml-auto text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right: Resume Keyword Matcher */}
          <div className="space-y-4 lg:col-span-5">
            <Card className="border-[#E2E7EE]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-[#075A96]" />
                  <h2 className="text-base font-bold text-[#14264B]">Resume Analysis</h2>
                </div>
                <Badge tone="brand">Keyword Match</Badge>
              </div>
              <p className="mt-1 text-xs text-[#667085]">
                Client-side keyword matching against published campus job descriptions.
              </p>

              {/* Target Drive or JD Matcher */}
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Match Against Published Drive
                  </label>
                  <select
                    value={selectedDriveId}
                    onChange={(e) => {
                      setSelectedDriveId(e.target.value);
                      setCustomJdText('');
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    {publishedDrives.map((d) => {
                      const comp = dataset.companies.find((c) => c.id === d.companyId);
                      return (
                        <option key={d.id} value={d.id}>
                          {comp?.name} – {d.jobTitle}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Or Paste Custom Job Description Keywords
                  </label>
                  <textarea
                    rows={2}
                    value={customJdText}
                    onChange={(e) => setCustomJdText(e.target.value)}
                    placeholder="e.g., Looking for Java, Spring Boot, React, Kubernetes, AWS..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {analysis && (
                <div className="mt-5 space-y-4 border-t border-slate-200 pt-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#EFF6FF] p-3 text-center">
                      <p className="font-semibold text-[#075A96]">Resume Completeness</p>
                      <p className="mt-1 text-2xl font-extrabold text-[#14264B] tabular-nums">
                        {analysis.completenessScore}%
                      </p>
                    </div>
                    <div className="rounded-xl bg-emerald-50 p-3 text-center">
                      <p className="font-semibold text-emerald-800">JD Skill Match</p>
                      <p className="mt-1 text-2xl font-extrabold text-emerald-900 tabular-nums">
                        {analysis.matchPercentage}%
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="font-bold text-slate-800">Skills Detected ({analysis.detectedSkills.length})</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {analysis.detectedSkills.map((sk) => (
                        <Badge key={sk} tone="success">
                          {sk}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="font-bold text-slate-800">Missing / Recommended Keywords</p>
                    {analysis.missingSkills.length === 0 ? (
                      <p className="mt-1 flex items-center gap-1.5 text-emerald-700 font-medium">
                        <CheckCircle2 className="h-4 w-4" /> All required JD skills matched!
                      </p>
                    ) : (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {analysis.missingSkills.map((sk) => (
                          <Badge key={sk} tone="warning">
                            + {sk}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="font-bold text-slate-800">Suggested Improvements</p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-600">
                      {analysis.suggestions.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload PDF Resume (Local Preview)"
        subtitle="Files remain locally in your browser session (not uploaded to a backend server)"
        size="md"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700">Select PDF File</label>
            <label className="mt-1 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center hover:border-[#095395]">
              <Upload className="h-6 w-6 text-[#095395]" />
              <span className="mt-2 text-xs font-semibold text-slate-700">
                {selectedFileName || 'Click to choose a local PDF resume'}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-400">
                {selectedFileSize || 'Previewed directly in browser via FileReader'}
              </span>
              <input type="file" accept=".pdf,application/pdf" onChange={handleFileSelect} className="hidden" />
            </label>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Resume Version Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Cloud & Microservices Resume v2"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Target Role</label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={setPrimary}
              onChange={(e) => setSetPrimary(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#095395]"
            />
            Set as Primary Resume for drive applications
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Resume Version
            </Button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewResume)}
        onClose={() => setPreviewResume(null)}
        title={previewResume?.title || 'Resume Preview'}
        subtitle={previewResume?.fileName}
        size="xl"
        footer={
          <div className="flex gap-2">
            {previewResume && (
              <Button variant="outline" size="sm" onClick={() => handleDownload(previewResume)}>
                <Download className="h-4 w-4" /> Download
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={() => setPreviewResume(null)}>
              Close
            </Button>
          </div>
        }
      >
        {previewResume &&
          (previewResume.previewDataUrl ? (
            <iframe
              title="Local PDF Resume Preview"
              src={previewResume.previewDataUrl}
              className="h-[520px] w-full rounded-lg border border-slate-200"
            />
          ) : (
            <div className="mx-auto max-w-2xl rounded-xl border border-slate-300 bg-white p-8 shadow-sm">
              <div className="border-b-2 border-[#14264B] pb-4">
                <h2 className="text-2xl font-extrabold text-[#14264B]">{student.name}</h2>
                <p className="text-xs font-medium text-slate-600">
                  {student.branch} • MIT Academy of Engineering, Pune • PRN {student.prn}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {student.email} • {student.phone} • CGPA: {student.cgpa.toFixed(2)}
                </p>
              </div>
              <div className="mt-4 space-y-4 text-xs text-slate-700">
                <div>
                  <h3 className="font-extrabold uppercase tracking-wider text-[#075A96]">
                    Professional Summary
                  </h3>
                  <p className="mt-1 leading-relaxed">
                    {previewResume.summaryText || student.bio}
                  </p>
                </div>
                <div>
                  <h3 className="font-extrabold uppercase tracking-wider text-[#075A96]">
                    Technical Skills
                  </h3>
                  <p className="mt-1">
                    {student.skills.map((s) => `${s.name} (${s.proficiency})`).join(' • ')}
                  </p>
                </div>
                <div>
                  <h3 className="font-extrabold uppercase tracking-wider text-[#075A96]">
                    Projects ({student.projects.length})
                  </h3>
                  <ul className="mt-1.5 space-y-2">
                    {student.projects.map((p) => (
                      <li key={p.id}>
                        <p className="font-bold text-slate-900">
                          {p.title} ({p.duration})
                        </p>
                        <p className="text-slate-600">{p.description}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className="mt-6 border-t border-slate-200 pt-3 text-[11px] italic text-slate-400">
                Structured preview for this resume version. Upload a PDF file above to render native browser PDF preview.
              </p>
            </div>
          ))}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteStudentResume(student.id, deleteTarget.id);
            showToast('Resume removed', 'info', deleteTarget.title);
          }
        }}
        title="Delete Resume Version"
        description={`Delete "${deleteTarget?.title}" from your resume versions?`}
        confirmLabel="Delete"
      />
    </StudentLayout>
  );
};
