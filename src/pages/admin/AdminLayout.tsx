import React from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  GraduationCap,
  Layers,
  LayoutDashboard,
  ScrollText,
  Settings,
  Shield,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { PortalShell, SidebarNavItem } from '@/components/layout/PortalShell';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();

  const unreadNotifs = dataset.notifications.filter(
    (n) => (n.recipientUserId === currentUser?.id || n.recipientUserId === 'ALL') && !n.isRead
  ).length;
  const pendingCompanies = dataset.companies.filter((c) => c.verificationStatus === 'Pending').length;

  const navItems: SidebarNavItem[] = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      to: '/admin/users',
      label: 'User Management',
      icon: <Users className="h-4 w-4" />,
      badge: dataset.users.length,
    },
    { to: '/admin/roles', label: 'Role Management', icon: <Shield className="h-4 w-4" /> },
    {
      to: '/admin/students',
      label: 'Student Management',
      icon: <GraduationCap className="h-4 w-4" />,
    },
    {
      to: '/admin/faculty',
      label: 'Faculty Management',
      icon: <UserCheck className="h-4 w-4" />,
    },
    {
      to: '/admin/companies',
      label: 'Company Management',
      icon: <Building2 className="h-4 w-4" />,
      badge: pendingCompanies,
    },
    { to: '/admin/tpo-accounts', label: 'TPO Management', icon: <Briefcase className="h-4 w-4" /> },
    {
      to: '/admin/departments',
      label: 'Department Management',
      icon: <Layers className="h-4 w-4" />,
    },
    {
      to: '/admin/settings',
      label: 'System Configuration',
      icon: <Settings className="h-4 w-4" />,
    },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: <ScrollText className="h-4 w-4" /> },
    {
      to: '/admin/notifications',
      label: 'Notifications',
      icon: <Bell className="h-4 w-4" />,
      badge: unreadNotifs,
    },
  ];

  const sidebarHeader = (
    <div className="rounded-xl bg-[#14264B] p-3 text-white">
      <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200">
        System Administration
      </p>
      <p className="mt-0.5 text-sm font-bold">{currentUser?.name}</p>
      <p className="text-[11px] text-blue-200">SUPER ADMIN • {dataset.settings.academicCycle}</p>
    </div>
  );

  return (
    <PortalShell
      navItems={navItems}
      sidebarHeader={sidebarHeader}
      brandSubtitle="System Governance & Institutional Control"
      headerVariant="admin"
      notificationsPath="/admin/notifications"
    >
      {children}
    </PortalShell>
  );
};
