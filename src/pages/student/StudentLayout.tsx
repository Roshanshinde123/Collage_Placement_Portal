import React from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Briefcase,
  CalendarCheck,
  Code2,
  FileCheck2,
  FileText,
  FolderGit2,
  Gift,
  LayoutDashboard,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { calculateProfileCompletion } from '@/utils/formatters';
import { PortalShell, SidebarNavItem } from '@/components/layout/PortalShell';

export const StudentLayout: React.FC<{
  children: React.ReactNode;
  rightPanel?: React.ReactNode;
}> = ({ children, rightPanel }) => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  const unreadNotifs = dataset.notifications.filter(
    (n) => (n.recipientUserId === currentUser?.id || n.recipientUserId === 'ALL') && !n.isRead
  ).length;
  const pendingOffers = student
    ? dataset.offers.filter((o) => o.studentId === student.id && o.status === 'Released').length
    : 0;
  const upcomingInterviews = student
    ? dataset.interviews.filter((i) => i.studentId === student.id && i.status === 'Scheduled')
        .length
    : 0;

  const completion = student ? calculateProfileCompletion(student).percentage : 0;

  const navItems: SidebarNavItem[] = [
    { to: '/student/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { to: '/student/profile', label: 'My Profile', icon: <User className="h-4 w-4" /> },
    { to: '/student/academics', label: 'Academics', icon: <BookOpen className="h-4 w-4" /> },
    { to: '/student/skills', label: 'Skills', icon: <Code2 className="h-4 w-4" /> },
    { to: '/student/projects', label: 'Projects', icon: <FolderGit2 className="h-4 w-4" /> },
    { to: '/student/certifications', label: 'Certifications', icon: <Award className="h-4 w-4" /> },
    { to: '/student/resume', label: 'Resume', icon: <FileText className="h-4 w-4" /> },
    { to: '/student/jobs', label: 'Jobs & Internships', icon: <Briefcase className="h-4 w-4" /> },
    { to: '/student/applications', label: 'Applications', icon: <FileCheck2 className="h-4 w-4" /> },
    {
      to: '/student/interviews',
      label: 'Interviews',
      icon: <CalendarCheck className="h-4 w-4" />,
      badge: upcomingInterviews,
    },
    {
      to: '/student/offers',
      label: 'Offers',
      icon: <Gift className="h-4 w-4" />,
      badge: pendingOffers,
    },
    {
      to: '/student/notifications',
      label: 'Notifications',
      icon: <Bell className="h-4 w-4" />,
      badge: unreadNotifs,
    },
  ];

  const sidebarHeader = student ? (
    <div>
      <div className="flex items-center gap-3">
        <img
          src={student.avatarUrl || '/img/ui/default-avatar.png'}
          alt={student.name}
          className="h-11 w-11 rounded-full border border-slate-200 object-cover"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#14264B]">{student.name}</p>
          <p className="truncate text-[11px] font-mono text-[#667085]">PRN: {student.prn}</p>
          <p className="truncate text-[11px] font-medium text-[#075A96]">{student.branch}</p>
        </div>
      </div>

      <div className="mt-3.5 rounded-lg border border-[#E2E7EE] bg-[#F4F6F9] p-2.5">
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <span className="text-[#667085]">Profile Completion</span>
          <span className="text-[#075A96] tabular-nums">{completion}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-[#075A96] transition-all"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>
    </div>
  ) : null;

  return (
    <PortalShell
      navItems={navItems}
      sidebarHeader={sidebarHeader}
      rightPanel={rightPanel}
      brandSubtitle="Student Placement & Career Portal"
      headerVariant="student"
      notificationsPath="/student/notifications"
      profilePath="/student/profile"
    >
      {children}
    </PortalShell>
  );
};
