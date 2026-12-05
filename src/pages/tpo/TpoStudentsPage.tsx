import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, ShieldAlert } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { StudentProfile } from '@/types';
import { calculateProfileCompletion, formatDate } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { DataTable, TableColumn } from '@/components/common/DataTable';
import { Modal } from '@/components/common/Modal';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Tabs } from '@/components/common/Tabs';
import { TpoLayout } from './TpoLayout';

export const TpoStudentsPage: React.FC = () => {
  const { dataset, updateStudentProfile } = useDemoData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [gradFilter, setGradFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState<'cgpa' | 'name'>('cgpa');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [detailTab, setDetailTab] = useState('profile');

  const getPlacementStatus = (studentId: string): string => {
    const stuOffers = dataset.offers.filter((o) => o.studentId === studentId);
    if (stuOffers.some((o) => o.status === 'Accepted')) return 'Placed';
    if (stuOffers.some((o) => o.status === 'Released')) return 'Offer Released';
    const stuApps = dataset.applications.filter((a) => a.studentId === studentId);
    if (
      stuApps.some((a) =>
        ['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected'].includes(a.status)
      )
    )
      return 'In Process';
    return 'Not Placed';
  };

  const filtered = useMemo(() => {
    return dataset.students
      .filter((s) => {
        if (branchFilter !== 'ALL' && s.branch !== branchFilter) return false;
        if (gradFilter !== 'ALL' && String(s.graduationYear) !== gradFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const hay = `${s.name} ${s.prn} ${s.branch} ${s.email}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortKey === 'name') {
          return sortDirection === 'asc'
            ? a.name.localeCompare(b.name)
            : b.name.localeCompare(a.name);
        }
        return sortDirection === 'asc' ? a.cgpa - b.cgpa : b.cgpa - a.cgpa;
      });
  }, [dataset.students, branchFilter, gradFilter, search, sortKey, sortDirection]);

  const handleSort = (key: string) => {
    const k = key as 'cgpa' | 'name';
    if (sortKey === k) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(k);
      setSortDirection(k === 'cgpa' ? 'desc' : 'asc');
    }
  };

  const toggleVerifyAcademic = (stu: StudentProfile) => {
    updateStudentProfile(stu.id, { academicVerified: !stu.academicVerified });
    setSelectedStudent((prev) =>
      prev && prev.id === stu.id ? { ...prev, academicVerified: !stu.academicVerified } : prev
    );
    showToast(
      !stu.academicVerified ? 'Student record verified' : 'Verification revoked',
      !stu.academicVerified ? 'success' : 'warning',
      stu.name
    );
  };

  const columns: TableColumn<StudentProfile>[] = [
    {
      key: 'name',
      header: 'Student & PRN',
      sortable: true,
      render: (s) => (
        <div>
          <p className="font-bold text-[#141D49]">{s.name}</p>
          <p className="text-[11px] font-mono text-slate-500">{s.prn}</p>
        </div>
      ),
    },
    {
      key: 'branch',
      header: 'Branch & Year',
      render: (s) => (
        <div className="text-xs">
          <p className="font-medium text-slate-800">{s.branch}</p>
          <p className="text-slate-500">Batch {s.graduationYear}</p>
        </div>
      ),
    },
    {
      key: 'cgpa',
      header: 'CGPA / Backlogs',
      sortable: true,
      render: (s) => (
        <div className="text-xs tabular-nums">
          <p className="font-bold text-[#095395]">{s.cgpa.toFixed(2)} CGPA</p>
          <p className="text-slate-500">
            {s.activeBacklogs} active • {s.academicVerified ? 'Verified' : 'Unverified'}
          </p>
        </div>
      ),
    },
    {
      key: 'completion',
      header: 'Completion',
      render: (s) => {
        const pct = calculateProfileCompletion(s).percentage;
        return <span className="text-xs font-bold text-slate-700 tabular-nums">{pct}%</span>;
      },
    },
    {
      key: 'placement',
      header: 'Placement Status',
      render: (s) => {
        const st = getPlacementStatus(s.id);
        return (
          <Badge
            tone={
              st === 'Placed'
                ? 'success'
                : st === 'Offer Released'
                  ? 'brand'
                  : st === 'In Process'
                    ? 'warning'
                    : 'neutral'
            }
          >
            {st}
          </Badge>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (s) => (
        <Button
          variant="outline"
          size="xs"
          onClick={() => {
            setSelectedStudent(s);
            setDetailTab('profile');
          }}
        >
          <Eye className="h-3.5 w-3.5" /> Inspect
        </Button>
      ),
    },
  ];

  return (
    <TpoLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
            Student Directory &amp; Verification
          </h1>
          <p className="text-xs text-slate-500">
            Inspect student profiles, verify academic records, view resumes, and monitor placement status.
          </p>
        </div>

        <SearchFilterBar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search student name, PRN, branch..."
          filters={[
            {
              id: 'branchFilter',
              label: 'Branch filter',
              value: branchFilter,
              onChange: (v) => {
                setBranchFilter(v);
                setPage(1);
              },
              options: [
                { label: 'All Branches', value: 'ALL' },
                { label: 'Computer Engineering', value: 'Computer Engineering' },
                { label: 'Information Technology', value: 'Information Technology' },
                { label: 'Electronics & Telecommunication', value: 'Electronics & Telecommunication' },
                { label: 'Mechanical Engineering', value: 'Mechanical Engineering' },
                { label: 'Chemical Engineering', value: 'Chemical Engineering' },
                { label: 'Civil Engineering', value: 'Civil Engineering' },
              ],
            },
            {
              id: 'gradFilter',
              label: 'Batch filter',
              value: gradFilter,
              onChange: (v) => {
                setGradFilter(v);
                setPage(1);
              },
              options: [
                { label: 'All Batches', value: 'ALL' },
                { label: '2026', value: '2026' },
                { label: '2027', value: '2027' },
                { label: '2028', value: '2028' },
              ],
            },
          ]}
        />

        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(s) => s.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          page={page}
          pageSize={8}
          onPageChange={setPage}
          mobileCardRender={(s) => {
            const st = getPlacementStatus(s.id);
            return (
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#141D49]">{s.name}</p>
                    <p className="text-xs text-slate-500">
                      {s.prn} • {s.branch} ({s.graduationYear})
                    </p>
                  </div>
                  <Badge tone={st === 'Placed' ? 'success' : 'brand'}>{st}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>
                    CGPA <strong>{s.cgpa.toFixed(2)}</strong> • Backlogs {s.activeBacklogs}
                  </span>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      setSelectedStudent(s);
                      setDetailTab('profile');
                    }}
                  >
                    Inspect
                  </Button>
                </div>
              </div>
            );
          }}
        />
      </div>

      {/* Detailed Student Inspection Modal */}
      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name || ''}
        subtitle={
          selectedStudent
            ? `PRN ${selectedStudent.prn} • ${selectedStudent.branch} • Class of ${selectedStudent.graduationYear}`
            : ''
        }
        size="lg"
        footer={
          selectedStudent && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <Button
                variant={selectedStudent.academicVerified ? 'outline' : 'success'}
                size="sm"
                onClick={() => toggleVerifyAcademic(selectedStudent)}
              >
                {selectedStudent.academicVerified ? (
                  <>
                    <ShieldAlert className="h-4 w-4 text-amber-600" /> Mark Record Unverified
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Verify Academic Record
                  </>
                )}
              </Button>
              <Button variant="primary" size="sm" onClick={() => setSelectedStudent(null)}>
                Close
              </Button>
            </div>
          )
        }
      >
        {selectedStudent && (
          <div className="space-y-4">
            <Tabs
              activeTab={detailTab}
              onChange={setDetailTab}
              tabs={[
                { id: 'profile', label: 'Profile' },
                { id: 'academics', label: 'Academics' },
                { id: 'skills', label: 'Skills & Resume' },
                { id: 'applications', label: 'Applications' },
              ]}
            />

            {detailTab === 'profile' && (
              <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-xs border border-slate-200 sm:grid-cols-2">
                <div>
                  <span className="text-slate-500">Email</span>
                  <p className="font-bold text-slate-900">{selectedStudent.email}</p>
                </div>
                <div>
                  <span className="text-slate-500">Phone</span>
                  <p className="font-bold text-slate-900">{selectedStudent.phone}</p>
                </div>
                <div>
                  <span className="text-slate-500">Department</span>
                  <p className="font-bold text-slate-900">{selectedStudent.department}</p>
                </div>
                <div>
                  <span className="text-slate-500">Academic Verification</span>
                  <div className="mt-0.5">
                    <Badge status={selectedStudent.academicVerified ? 'Verified' : 'Pending'}>
                      {selectedStudent.academicVerified ? 'Verified' : 'Pending Verification'}
                    </Badge>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500">Bio</span>
                  <p className="mt-0.5 text-slate-700">{selectedStudent.bio}</p>
                </div>
              </div>
            )}

            {detailTab === 'academics' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                  <div>
                    <span className="text-slate-500">CGPA</span>
                    <p className="text-lg font-extrabold text-[#095395]">
                      {selectedStudent.cgpa.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Active Backlogs</span>
                    <p className="text-lg font-extrabold text-slate-900">
                      {selectedStudent.activeBacklogs}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Previous Backlogs</span>
                    <p className="text-lg font-extrabold text-slate-900">
                      {selectedStudent.previousBacklogs}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {selectedStudent.semesterResults.map((sem) => (
                    <div
                      key={sem.semester}
                      className="rounded-lg border border-slate-200 p-2.5 flex items-center justify-between"
                    >
                      <span className="font-semibold">Sem {sem.semester}</span>
                      <span className="font-bold text-[#141D49]">{sem.sgpa.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {detailTab === 'skills' && (
              <div className="space-y-4 text-xs">
                <div>
                  <p className="font-bold text-slate-800">Skills</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selectedStudent.skills.map((sk) => (
                      <Badge key={sk.id} tone="brand">
                        {sk.name} ({sk.proficiency})
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-bold text-slate-800">Resumes ({selectedStudent.resumes.length})</p>
                  {selectedStudent.resumes.map((r) => (
                    <div
                      key={r.id}
                      className="mt-2 rounded-lg border border-slate-200 p-3 bg-slate-50"
                    >
                      <p className="font-bold text-[#141D49]">
                        {r.title} {r.isPrimary && '(Primary)'}
                      </p>
                      <p className="font-mono text-slate-500">{r.fileName}</p>
                      <p className="mt-1 text-slate-600">{r.summaryText}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {detailTab === 'applications' && (
              <div className="space-y-2 text-xs">
                {dataset.applications
                  .filter((a) => a.studentId === selectedStudent.id)
                  .map((app) => {
                    const comp = dataset.companies.find((c) => c.id === app.companyId);
                    const drv = dataset.drives.find((d) => d.id === app.driveId);
                    return (
                      <div
                        key={app.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-3"
                      >
                        <div>
                          <p className="font-bold text-[#141D49]">{drv?.jobTitle}</p>
                          <p className="text-slate-500">
                            {comp?.name} • Applied {formatDate(app.appliedAt)}
                          </p>
                        </div>
                        <Badge status={app.status}>{app.status}</Badge>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}
      </Modal>
    </TpoLayout>
  );
};
