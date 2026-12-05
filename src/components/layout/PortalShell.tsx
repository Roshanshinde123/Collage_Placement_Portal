import React, { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Send,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { ROLE_DASHBOARD_PATH } from '@/services/mockAuthService';
import { formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';

export interface SidebarNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: number | string;
}

interface PortalShellProps {
  navItems: SidebarNavItem[];
  sidebarHeader?: React.ReactNode;
  rightPanel?: React.ReactNode;
  brandSubtitle?: string;
  headerVariant?: 'student' | 'faculty' | 'recruiter' | 'tpo' | 'admin';
  notificationsPath: string;
  profilePath?: string;
  children: React.ReactNode;
}

const ROLE_DISPLAY_LABEL: Record<string, string> = {
  STUDENT: 'Student',
  FACULTY: 'Faculty Coordinator',
  RECRUITER: 'Corporate Recruiter',
  TPO: 'Training & Placement Officer',
  SUPER_ADMIN: 'Super Admin',
};

export const PortalShell: React.FC<PortalShellProps> = ({
  navItems,
  sidebarHeader,
  rightPanel,
  brandSubtitle = 'MITAOE Placement Portal',
  headerVariant = 'student',
  notificationsPath,
  profilePath,
  children,
}) => {
  const { currentUser, logout } = useAuth();
  const { dataset, markNotificationRead, markAllNotificationsRead, sendMessage, markMessageRead } =
    useDemoData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [messagesOpen, setMessagesOpen] = useState(false);

  const [msgRecipientId, setMsgRecipientId] = useState('');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');

  const homeDashboardPath = currentUser ? ROLE_DASHBOARD_PATH[currentUser.role] : '/login';

  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    return dataset.notifications
      .filter((n) => n.recipientUserId === currentUser.id || n.recipientUserId === 'ALL')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [dataset.notifications, currentUser]);

  const unreadCount = userNotifications.filter((n) => !n.isRead).length;

  const myMessages = useMemo(() => {
    if (!currentUser) return [];
    return dataset.messages
      .filter(
        (m) => m.recipientUserId === currentUser.id || m.senderUserId === currentUser.id
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [dataset.messages, currentUser]);

  const unreadMessagesCount = currentUser
    ? myMessages.filter((m) => m.recipientUserId === currentUser.id && !m.isRead).length
    : 0;

  const messageRecipients = useMemo(() => {
    if (!currentUser) return [];
    return dataset.users.filter((u) => u.id !== currentUser.id && u.status === 'Active');
  }, [dataset.users, currentUser]);

  const currentCompany = useMemo(() => {
    if (!currentUser?.companyId) return null;
    return dataset.companies.find((c) => c.id === currentUser.companyId) ?? null;
  }, [dataset.companies, currentUser]);

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully', 'info');
    navigate('/login');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = msgRecipientId || messageRecipients[0]?.id;
    if (!targetId || !msgSubject.trim() || !msgBody.trim()) {
      showToast('Recipient, subject, and message are required', 'warning');
      return;
    }
    try {
      sendMessage({ recipientUserId: targetId, subject: msgSubject, body: msgBody });
      setMsgSubject('');
      setMsgBody('');
      showToast('Message sent', 'success');
    } catch (err) {
      showToast('Error', 'error', err instanceof Error ? err.message : 'Unable to send');
    }
  };

  const renderNavLinks = (isCompact: boolean, onNavigate?: () => void) => (
    <nav className="space-y-1 px-2.5 py-3" aria-label="Portal navigation">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          title={isCompact ? item.label : undefined}
          className={({ isActive }) =>
            `flex items-center ${isCompact ? 'justify-center px-2' : 'justify-between px-3'} gap-2.5 rounded-lg py-2 text-[13px] font-medium transition ${
              isActive
                ? 'bg-[#EFF6FC] font-semibold text-[#075A96] shadow-[inset_3px_0_0_0_#075A96]'
                : 'text-[#475467] hover:bg-[#F4F6F9] hover:text-[#14264B]'
            }`
          }
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="shrink-0">{item.icon}</span>
            {!isCompact && <span className="truncate">{item.label}</span>}
          </span>
          {!isCompact && item.badge !== undefined && Number(item.badge) > 0 && (
            <span className="rounded-full bg-[#075A96] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
              {item.badge}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#202B3C]">
      {/* Shared Institutional Header */}
      <header className="sticky top-0 z-30 border-b border-[#E2E7EE] bg-white">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-3 sm:px-5">
          {/* Left: Mobile Drawer + Desktop Collapse + MITAOE Branding */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-[#E2E7EE] p-2 text-[#667085] hover:bg-[#F4F6F9] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden rounded-lg border border-[#E2E7EE] p-1.5 text-[#667085] hover:bg-[#F4F6F9] hover:text-[#14264B] lg:inline-flex"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <Link to={homeDashboardPath} className="flex min-w-0 items-center gap-3">
              <img
                src="/img/branding/mitaoe-logo.png"
                alt="MIT Academy of Engineering"
                className="h-8 w-auto shrink-0 object-contain sm:h-9"
              />
              <div className="hidden min-w-0 border-l border-[#E2E7EE] pl-3 sm:block">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-[#14264B]">
                    MITAOE Placement Portal
                  </span>
                  {headerVariant === 'recruiter' && currentCompany && (
                    <Badge status={currentCompany.verificationStatus}>
                      {currentCompany.name}
                    </Badge>
                  )}
                </div>
                <p className="truncate text-[11px] font-medium text-[#667085]">{brandSubtitle}</p>
              </div>
            </Link>
          </div>

          {/* Right: Messages + Notifications + Profile & Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Messages */}
            {headerVariant !== 'admin' && (
              <button
                type="button"
                onClick={() => {
                  setMessagesOpen(true);
                  setNotifOpen(false);
                  setProfileMenuOpen(false);
                }}
                aria-label="Messages"
                className="relative rounded-lg border border-[#E2E7EE] p-2 text-[#667085] transition hover:bg-[#F4F6F9] hover:text-[#14264B]"
              >
                <MessageSquare className="h-4 w-4" />
                {unreadMessagesCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#075A96] px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadMessagesCount}
                  </span>
                )}
              </button>
            )}

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileMenuOpen(false);
                }}
                aria-label="Notifications"
                className="relative rounded-lg border border-[#E2E7EE] p-2 text-[#667085] transition hover:bg-[#F4F6F9] hover:text-[#14264B]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D64545] px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute -right-12 mt-2 w-[min(21rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-[#E2E7EE] bg-white shadow-xl sm:right-0 sm:w-96 z-40">
                  <div className="flex items-center justify-between border-b border-[#E2E7EE] px-4 py-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#202B3C]">
                      Notifications ({unreadCount} unread)
                    </span>
                    {currentUser && unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markAllNotificationsRead(currentUser.id)}
                        className="text-xs font-semibold text-[#075A96] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 divide-y divide-[#E2E7EE] overflow-y-auto">
                    {userNotifications.slice(0, 5).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          if (n.relatedPath) navigate(n.relatedPath);
                        }}
                        className={`block w-full px-4 py-3 text-left transition hover:bg-[#F4F6F9] ${
                          !n.isRead ? 'bg-[#EFF6FC]/60' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-[#14264B]">{n.title}</p>
                          {!n.isRead && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#075A96]" />
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs text-[#667085]">{n.message}</p>
                        <p className="mt-1 text-[10px] text-[#667085]">
                          {formatDateTime(n.createdAt)}
                        </p>
                      </button>
                    ))}
                    {userNotifications.length === 0 && (
                      <p className="px-4 py-6 text-center text-xs text-[#667085]">
                        No notifications right now.
                      </p>
                    )}
                  </div>
                  <div className="border-t border-[#E2E7EE] bg-[#F4F6F9] px-4 py-2 text-center">
                    <Link
                      to={notificationsPath}
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-semibold text-[#075A96] hover:underline"
                    >
                      View All Notifications →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile & Logout Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-[#E2E7EE] bg-white px-2 py-1.5 text-left transition hover:bg-[#F4F6F9]"
              >
                <img
                  src={currentUser?.avatarUrl || '/img/ui/default-avatar.png'}
                  alt={currentUser?.name || 'User'}
                  className="h-7 w-7 rounded-full border border-[#E2E7EE] object-cover"
                />
                <div className="hidden text-left sm:block">
                  <p className="max-w-[140px] truncate text-xs font-bold text-[#14264B]">
                    {currentUser?.name}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#075A96]">
                    {currentUser ? ROLE_DISPLAY_LABEL[currentUser.role] : ''}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#667085]" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-[#E2E7EE] bg-white shadow-xl z-40">
                  <div className="border-b border-[#E2E7EE] bg-[#F4F6F9] px-4 py-3">
                    <p className="truncate text-sm font-bold text-[#14264B]">{currentUser?.name}</p>
                    <p className="truncate text-xs text-[#667085]">{currentUser?.email}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#075A96]">
                      {currentUser ? ROLE_DISPLAY_LABEL[currentUser.role] : ''}
                    </p>
                  </div>
                  <div className="p-1.5">
                    {profilePath && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          navigate(profilePath);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#202B3C] hover:bg-[#F4F6F9]"
                      >
                        <UserCheck className="h-4 w-4 text-[#075A96]" />
                        My Profile
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#D64545] hover:bg-[#FDECEC]"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Body Workspace */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-1">
        {/* Collapsible Desktop Sidebar */}
        <aside
          className={`hidden lg:flex lg:shrink-0 lg:flex-col border-r border-[#E2E7EE] bg-white transition-all duration-150 ${
            collapsed ? 'lg:w-16' : 'lg:w-64'
          }`}
        >
          <div className="sticky top-16 flex max-h-[calc(100vh-4rem)] flex-col overflow-y-auto">
            {!collapsed && sidebarHeader && (
              <div className="border-b border-[#E2E7EE] p-4">{sidebarHeader}</div>
            )}
            {renderNavLinks(collapsed)}
            <div className="mt-auto border-t border-[#E2E7EE] p-2.5">
              <button
                type="button"
                onClick={handleLogout}
                title={collapsed ? 'Logout' : undefined}
                className={`flex w-full items-center ${
                  collapsed ? 'justify-center px-2' : 'px-3'
                } gap-2.5 rounded-lg py-2 text-[13px] font-semibold text-[#D64545] transition hover:bg-[#FDECEC]`}
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Logout</span>}
              </button>
            </div>
          </div>
        </aside>

        {/* Responsive Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#14264B]/40 backdrop-blur-[1px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E2E7EE] px-4 py-3">
                <img
                  src="/img/branding/mitaoe-logo.png"
                  alt="MITAOE"
                  className="h-7 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-1.5 text-[#667085] hover:bg-[#F4F6F9]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {sidebarHeader && (
                  <div className="border-b border-[#E2E7EE] p-4">{sidebarHeader}</div>
                )}
                {renderNavLinks(false, () => setMobileMenuOpen(false))}
              </div>
              <div className="border-t border-[#E2E7EE] p-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#D64545] hover:bg-[#FDECEC]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 p-4 sm:p-6">
          {rightPanel ? (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="min-w-0 xl:col-span-8 2xl:col-span-9">{children}</div>
              <aside className="min-w-0 space-y-5 xl:col-span-4 2xl:col-span-3">{rightPanel}</aside>
            </div>
          ) : (
            <div className="mx-auto max-w-7xl">{children}</div>
          )}
        </main>
      </div>

      {/* Institutional Messaging Modal */}
      <Modal
        open={messagesOpen}
        onClose={() => setMessagesOpen(false)}
        title="Portal Messages"
        subtitle="Direct placement communication between students, faculty, recruiters, and TPO"
        size="lg"
      >
        <div className="space-y-5">
          <form
            onSubmit={handleSendMessage}
            className="space-y-3 rounded-xl border border-[#E2E7EE] bg-[#F4F6F9] p-4"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#14264B]">
              Send New Message
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#202B3C]">Recipient</label>
                <select
                  value={msgRecipientId || messageRecipients[0]?.id || ''}
                  onChange={(e) => setMsgRecipientId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-xs"
                >
                  {messageRecipients.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({ROLE_DISPLAY_LABEL[u.role]})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#202B3C]">Subject</label>
                <input
                  type="text"
                  required
                  value={msgSubject}
                  onChange={(e) => setMsgSubject(e.target.value)}
                  placeholder="Subject line..."
                  className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <textarea
                rows={2}
                required
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="Write message..."
                className="w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="primary" size="xs">
                <Send className="h-3.5 w-3.5" /> Send Message
              </Button>
            </div>
          </form>

          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {myMessages.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#667085]">No messages yet.</p>
            ) : (
              myMessages.map((m) => {
                const isIncoming = m.recipientUserId === currentUser?.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => {
                      if (isIncoming && !m.isRead) markMessageRead(m.id);
                    }}
                    className={`rounded-xl border p-3 text-xs ${
                      isIncoming && !m.isRead
                        ? 'border-[#075A96] bg-[#EFF6FC]/50 cursor-pointer'
                        : 'border-[#E2E7EE] bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-[#14264B]">
                        {m.subject}{' '}
                        <span className="font-normal text-[#667085]">
                          ({isIncoming ? `From ${m.senderName}` : `To ${m.recipientName}`})
                        </span>
                      </p>
                      <span className="text-[11px] text-[#667085]">
                        {formatDateTime(m.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[#202B3C]">{m.body}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
