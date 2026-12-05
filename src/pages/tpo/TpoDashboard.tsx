import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Building2,
  CheckSquare,
  FileCheck2,
  GraduationCap,
  ShieldCheck,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader, StatCard } from '@/components/common/Card';
import { BranchPlacementChart, CompanyRecruitmentChart } from '@/components/charts/PlacementCharts';
import { TpoLayout } from './TpoLayout';

export const TpoDashboard: React.FC = () => {
  const { dataset, reportSummary } = useDemoData();
  const navigate = useNavigate();

  const totalStudents = dataset.students.length;
  const registeredCompanies = dataset.companies.length;
  const verifiedCompanies = dataset.companies.filter((c) => c.verificationStatus === 'Verified').length;
  const pendingVerifications = dataset.companies.filter((c) => c.verificationStatus === 'Pending').length;
  const totalDrives = dataset.drives.length;
  const pendingDriveApprovals = dataset.drives.filter((d) => d.status === 'Pending Approval').length;
  const publishedDrives = dataset.drives.filter((d) => d.status === 'Published').length;
  const totalApplications = dataset.applications.length;
  const shortlistedStudents = new Set(
    dataset.applications
      .filter((a) =>
        ['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected', 'Offer Released'].includes(
          a.status
        )
      )
      .map((a) => a.studentId)
  ).size;
  const selectedStudents = reportSummary.placedStudentsCount;
  const placementPercentage = reportSummary.placementPercentage;

  const pendingCompanyQueue = dataset.companies.filter(
    (c) => c.verificationStatus === 'Pending' || c.verificationStatus === 'Not Submitted'
  );
  const pendingDriveQueue = dataset.drives.filter((d) => d.status === 'Pending Approval');

  return (
    <TpoLayout>
      <div className="space-y-6">
        {/* Institutional Control Banner */}
        <div className="rounded-xl bg-gradient-to-r from-[#14264B] to-[#075A96] p-6 text-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                Training &amp; Placement Cell • {dataset.settings.academicCycle}
              </p>
              <h1 className="mt-1 text-[26px] font-bold sm:text-[28px]">
                MITAOE Training &amp; Placement Control Center
              </h1>
              <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                Centralized verification, drive approvals, eligibility enforcement, faculty coordination, and reporting.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="bg-white text-[#14264B] hover:bg-blue-50"
                onClick={() => navigate('/tpo/verification')}
              >
                <ShieldCheck className="h-4 w-4" /> Company Verifications ({pendingVerifications})
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="border border-white/30 bg-[#075A96] hover:bg-[#054472]"
                onClick={() => navigate('/tpo/drive-approvals')}
              >
                <CheckSquare className="h-4 w-4" /> Job Approvals ({pendingDriveApprovals})
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-white/40 bg-white/10 text-white hover:bg-white/20"
                onClick={() => navigate('/tpo/announcements')}
              >
                Announcements
              </Button>
            </div>
          </div>
        </div>

        {/* All 11 Required Overview KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Students"
            value={totalStudents}
            sublabel={`${selectedStudents} Offer Holders • ${placementPercentage}% Placed`}
            icon={<GraduationCap className="h-5 w-5" />}
            tone="navy"
            onClick={() => navigate('/tpo/students')}
          />
          <StatCard
            label="Companies"
            value={`${verifiedCompanies} / ${registeredCompanies}`}
            sublabel={`${pendingVerifications} Pending Verification`}
            icon={<Building2 className="h-5 w-5" />}
            tone="brand"
            onClick={() => navigate('/tpo/verification')}
          />
          <StatCard
            label="Placement Drives"
            value={totalDrives}
            sublabel={`${publishedDrives} Published • ${pendingDriveApprovals} Pending`}
            icon={<Briefcase className="h-5 w-5" />}
            tone="warning"
            onClick={() => navigate('/tpo/drive-approvals')}
          />
          <StatCard
            label="Placement Percentage"
            value={`${placementPercentage}%`}
            sublabel={`Avg ₹${reportSummary.averagePackageLpa} LPA • High ₹${reportSummary.highestPackageLpa} LPA`}
            icon={<TrendingUp className="h-5 w-5" />}
            tone="success"
            onClick={() => navigate('/tpo/reports')}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Applications"
            value={totalApplications}
            sublabel="Across all campus drives"
            icon={<FileCheck2 className="h-5 w-5" />}
            tone="brand"
            onClick={() => navigate('/tpo/applications')}
          />
          <StatCard
            label="Shortlisted Students"
            value={shortlistedStudents}
            sublabel="Active in interviews & screening"
            icon={<UserCheck className="h-5 w-5" />}
            tone="navy"
            onClick={() => navigate('/tpo/monitoring')}
          />
          <StatCard
            label="Selected / Offers"
            value={`${selectedStudents} / ${reportSummary.totalOffers}`}
            sublabel={`${reportSummary.acceptedOffers} Accepted Offers`}
            icon={<Award className="h-5 w-5" />}
            tone="success"
            onClick={() => navigate('/tpo/offers')}
          />
        </div>

        {/* Action Queues */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Pending Company Verifications"
              subtitle="Verify corporate credentials before approving drives"
              action={
                <Button variant="outline" size="xs" onClick={() => navigate('/tpo/verification')}>
                  Review Queue
                </Button>
              }
            />
            <div className="mt-4 space-y-3">
              {pendingCompanyQueue.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  All companies reviewed.
                </p>
              ) : (
                pendingCompanyQueue.map((comp) => (
                  <div
                    key={comp.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#141D49]">{comp.name}</p>
                      <p className="text-xs text-slate-500">
                        {comp.industry} • HR: {comp.hrLeadName}
                      </p>
                    </div>
                    <Badge status={comp.verificationStatus}>{comp.verificationStatus}</Badge>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Pending Drive Approvals"
              subtitle="Drives submitted by recruiters awaiting TPO approval"
              action={
                <Button variant="outline" size="xs" onClick={() => navigate('/tpo/drive-approvals')}>
                  Approve Drives
                </Button>
              }
            />
            <div className="mt-4 space-y-3">
              {pendingDriveQueue.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  No drives awaiting approval right now.
                </p>
              ) : (
                pendingDriveQueue.map((d) => {
                  const comp = dataset.companies.find((c) => c.id === d.companyId);
                  return (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#141D49]">{d.jobTitle}</p>
                        <p className="text-xs text-slate-500">
                          {comp?.name} • {d.packageLabel} • Company: {comp?.verificationStatus}
                        </p>
                      </div>
                      <Badge status={d.status}>{d.status}</Badge>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        {/* Live Charts Preview */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Branch-wise Placement Overview"
              subtitle="Live placement outcomes grouped by MITAOE department"
            />
            <div className="mt-3">
              <BranchPlacementChart data={reportSummary.branchStats} />
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Company-wise Recruitment Funnel"
              subtitle="Applications, shortlisted candidates, and offers"
            />
            <div className="mt-3">
              <CompanyRecruitmentChart data={reportSummary.companyStats} />
            </div>
          </Card>
        </div>
      </div>
    </TpoLayout>
  );
};
