import {
  AccountStatus,
  AuthSession,
  Company,
  DemoUser,
  EngineeringBranch,
  StudentProfile,
  UserRole,
} from '@/types';
import { registerRuntimeCredential, verifyFrontendCredential } from '@/data/testAccounts';
import { generateId } from '@/utils/formatters';
import { loadDataset, loadSession, saveDataset, saveSession } from './storage';

/**
 * Future Microservice Target: Auth Service (:8081)
 * Endpoints: POST /api/v1/auth/login, POST /api/v1/auth/register, GET /api/v1/auth/me
 */
export interface LoginResult {
  success: boolean;
  session?: AuthSession;
  user?: DemoUser;
  error?: string;
}

export const ROLE_DASHBOARD_PATH: Record<UserRole, string> = {
  STUDENT: '/student/dashboard',
  FACULTY: '/faculty/dashboard',
  RECRUITER: '/recruiter/dashboard',
  TPO: '/tpo/dashboard',
  SUPER_ADMIN: '/admin/dashboard',
};

export interface StudentSignupInput {
  name: string;
  prn: string;
  email: string;
  branch: EngineeringBranch;
  department: string;
  graduationYear: number;
  password: string;
}

export interface CompanyRegistrationInput {
  companyName: string;
  industry: string;
  website: string;
  headquarters: string;
  companySize: string;
  hrLeadName: string;
  contactEmail: string;
  contactPhone: string;
  description: string;
}

export const mockAuthService = {
  login(email: string, password: string, rememberMe = true): LoginResult {
    const dataset = loadDataset();
    const normalizedEmail = email.trim().toLowerCase();
    const user = dataset.users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user) {
      return { success: false, error: 'No institutional account found for that email address.' };
    }
    if (!verifyFrontendCredential(normalizedEmail, password)) {
      return { success: false, error: 'Incorrect email or password. Please try again.' };
    }
    if (user.status !== 'Active') {
      return {
        success: false,
        error: 'This account is currently inactive. Please contact the portal administrator.',
      };
    }

    const now = new Date().toISOString();
    const updatedUsers = dataset.users.map((u) =>
      u.id === user.id ? { ...u, lastActiveAt: now } : u
    );
    const updatedActivity = [
      {
        id: generateId('sys'),
        eventType: 'LOGIN' as const,
        actorName: user.name,
        actorRole: user.role,
        summary: `Signed in (${user.role})`,
        timestamp: now,
      },
      ...dataset.systemActivities,
    ];

    saveDataset({
      ...dataset,
      users: updatedUsers,
      systemActivities: updatedActivity,
    });

    const session: AuthSession = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      loginAt: now,
      rememberMe,
    };
    saveSession(session);

    return { success: true, session, user };
  },

  registerStudent(input: StudentSignupInput): LoginResult {
    const dataset = loadDataset();
    const normalizedEmail = input.email.trim().toLowerCase();
    const cleanPrn = input.prn.trim();

    if (dataset.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { success: false, error: 'An account with this institutional email already exists.' };
    }
    if (dataset.students.some((s) => s.prn.toLowerCase() === cleanPrn.toLowerCase())) {
      return { success: false, error: 'A student profile with this PRN is already registered.' };
    }

    const now = new Date().toISOString();
    const userId = generateId('usr-stu');
    const studentId = generateId('stu');

    // Keep password strictly in memory for runtime session login (never persisted to localStorage)
    registerRuntimeCredential(normalizedEmail, input.password);

    const newUser: DemoUser = {
      id: userId,
      name: input.name.trim(),
      email: normalizedEmail,
      role: 'STUDENT',
      status: 'Active',
      avatarUrl: '/img/ui/default-avatar.png',
      departmentOrTitle: `B.Tech ${input.branch} (${input.graduationYear})`,
      studentId,
      createdAt: now,
      lastActiveAt: now,
    };

    const newStudent: StudentProfile = {
      id: studentId,
      userId,
      prn: cleanPrn,
      name: input.name.trim(),
      email: normalizedEmail,
      phone: '',
      dob: '',
      address: '',
      avatarUrl: '/img/ui/default-avatar.png',
      department: input.department,
      branch: input.branch,
      graduationYear: input.graduationYear,
      currentSemester: 6,
      cgpa: 0,
      activeBacklogs: 0,
      previousBacklogs: 0,
      academicVerified: false,
      assignedFacultyId:
        input.branch === 'Computer Engineering' || input.branch === 'Information Technology'
          ? 'usr-fac-1'
          : undefined,
      headline: `B.Tech ${input.branch} • Class of ${input.graduationYear}`,
      bio: '',
      placementPreferences: {
        preferredRoles: ['Software Engineer'],
        preferredLocations: ['Pune'],
        workMode: 'Any',
      },
      programmingLanguages: [],
      frameworks: [],
      toolsList: [],
      linkedinUrl: '',
      githubUrl: '',
      portfolioUrl: '',
      skills: [],
      projects: [],
      certifications: [],
      resumes: [],
      semesterResults: [],
      subjectMarks: [],
      backlogHistory: [],
      updatedAt: now,
    };

    const welcomeNotif = {
      id: generateId('notif'),
      recipientUserId: userId,
      title: 'Welcome to MITAOE Placement Portal',
      message:
        'Complete your profile, academic records, skills, and upload your PDF resume. Your faculty coordinator will verify academic eligibility.',
      category: 'ANNOUNCEMENT' as const,
      isRead: false,
      relatedPath: '/student/profile',
      createdAt: now,
    };

    saveDataset({
      ...dataset,
      users: [newUser, ...dataset.users],
      students: [newStudent, ...dataset.students],
      notifications: [welcomeNotif, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: userId,
          actorName: newUser.name,
          actorRole: 'STUDENT',
          action: 'STUDENT_REGISTERED',
          module: 'Auth',
          description: `New student registered via self-signup (${cleanPrn}, ${input.branch}).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    const session: AuthSession = {
      userId,
      email: newUser.email,
      name: newUser.name,
      role: 'STUDENT',
      loginAt: now,
      rememberMe: true,
    };
    saveSession(session);

    return { success: true, session, user: newUser };
  },

  submitCompanyRegistrationRequest(input: CompanyRegistrationInput): Company {
    const dataset = loadDataset();
    const normalizedEmail = input.contactEmail.trim().toLowerCase();

    if (dataset.companies.some((c) => c.name.toLowerCase() === input.companyName.trim().toLowerCase())) {
      throw new Error('A company registration with this name already exists.');
    }

    const now = new Date().toISOString();
    const companyId = generateId('comp');
    const recruiterUserId = generateId('usr-rec');

    const newRecruiterUser: DemoUser = {
      id: recruiterUserId,
      name: input.hrLeadName.trim(),
      email: normalizedEmail,
      role: 'RECRUITER',
      status: 'Inactive', // Inactive until TPO / Super Admin verifies request
      avatarUrl: '/img/ui/default-avatar.png',
      phone: input.contactPhone.trim(),
      departmentOrTitle: `Recruiter Request • ${input.companyName.trim()}`,
      companyId,
      createdAt: now,
      lastActiveAt: now,
    };

    const newCompany: Company = {
      id: companyId,
      name: input.companyName.trim(),
      logoUrl: '/img/companies/company-placeholder.png',
      industry: input.industry.trim(),
      description: input.description.trim(),
      website: input.website.trim(),
      headquarters: input.headquarters.trim(),
      companySize: input.companySize.trim(),
      contactEmail: normalizedEmail,
      contactPhone: input.contactPhone.trim(),
      hrLeadName: input.hrLeadName.trim(),
      recruiterUserId,
      verificationStatus: 'Pending',
      verificationNotes: 'Company registration request submitted online; awaiting TPO & Admin review.',
      submittedAt: now,
      verificationHistory: [
        {
          id: generateId('vh'),
          status: 'Pending',
          reviewedBy: input.hrLeadName.trim(),
          notes: 'Submitted corporate onboarding request via public company request form.',
          timestamp: now,
        },
      ],
      accountStatus: 'Inactive',
    };

    const adminAndTpoNotifs = dataset.users
      .filter((u) => u.role === 'TPO' || u.role === 'SUPER_ADMIN')
      .map((u) => ({
        id: generateId('notif'),
        recipientUserId: u.id,
        title: `New Company Registration Request: ${newCompany.name}`,
        message: `${newCompany.hrLeadName} (${newCompany.contactEmail}) requested recruiter onboarding.`,
        category: 'VERIFICATION' as const,
        isRead: false,
        relatedPath: u.role === 'TPO' ? '/tpo/companies' : '/admin/companies',
        createdAt: now,
      }));

    saveDataset({
      ...dataset,
      users: [newRecruiterUser, ...dataset.users],
      companies: [newCompany, ...dataset.companies],
      notifications: [...adminAndTpoNotifs, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: recruiterUserId,
          actorName: newCompany.hrLeadName,
          actorRole: 'RECRUITER',
          action: 'COMPANY_REGISTRATION_REQUESTED',
          module: 'Company Verification',
          description: `Company registration request submitted by ${newCompany.name} (Pending review).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return newCompany;
  },

  logout(): void {
    saveSession(null);
  },

  getCurrentSession(): AuthSession | null {
    const session = loadSession();
    if (!session) return null;
    const dataset = loadDataset();
    const user = dataset.users.find((u) => u.id === session.userId);
    if (!user || user.status !== 'Active') {
      saveSession(null);
      return null;
    }
    return {
      ...session,
      name: user.name,
      role: user.role,
      email: user.email,
    };
  },

  getCurrentUser(): DemoUser | null {
    const session = this.getCurrentSession();
    if (!session) return null;
    const dataset = loadDataset();
    return dataset.users.find((u) => u.id === session.userId) ?? null;
  },

  listUsers(): DemoUser[] {
    return loadDataset().users;
  },

  createUserByAdmin(
    actor: DemoUser,
    input: {
      name: string;
      email: string;
      role: UserRole;
      departmentOrTitle: string;
      phone?: string;
      assignedBranch?: EngineeringBranch;
      password: string;
    }
  ): DemoUser {
    if (actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only Super Admin can provision new accounts.');
    }
    const dataset = loadDataset();
    const normalizedEmail = input.email.trim().toLowerCase();
    if (dataset.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('A user with this email already exists.');
    }

    registerRuntimeCredential(normalizedEmail, input.password);
    const now = new Date().toISOString();
    const newUser: DemoUser = {
      id: generateId('usr'),
      name: input.name.trim(),
      email: normalizedEmail,
      role: input.role,
      status: 'Active',
      avatarUrl: '/img/ui/default-avatar.png',
      phone: input.phone?.trim(),
      departmentOrTitle: input.departmentOrTitle.trim(),
      assignedBranch: input.assignedBranch,
      createdAt: now,
      lastActiveAt: now,
    };

    saveDataset({
      ...dataset,
      users: [newUser, ...dataset.users],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'USER_PROVISIONED',
          module: 'System Administration',
          description: `Provisioned ${input.role} account for ${newUser.name} (${newUser.email}).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: 'ACCOUNT_STATUS',
          actorName: actor.name,
          actorRole: actor.role,
          summary: `Created ${input.role} user ${newUser.name}.`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });

    return newUser;
  },

  updateUserStatus(actor: DemoUser, targetUserId: string, status: AccountStatus): DemoUser {
    if (actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only Super Admin can change user activation status.');
    }
    const dataset = loadDataset();
    const target = dataset.users.find((u) => u.id === targetUserId);
    if (!target) throw new Error('User not found.');
    if (target.id === actor.id && status === 'Inactive') {
      throw new Error('Cannot deactivate your own active Super Admin session.');
    }

    const now = new Date().toISOString();
    const updatedUser: DemoUser = { ...target, status };
    saveDataset({
      ...dataset,
      users: dataset.users.map((u) => (u.id === targetUserId ? updatedUser : u)),
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: status === 'Active' ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
          module: 'System Administration',
          description: `Set account status of ${target.name} (${target.role}) to ${status}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: 'ACCOUNT_STATUS',
          actorName: actor.name,
          actorRole: actor.role,
          summary: `${status === 'Active' ? 'Activated' : 'Deactivated'} user ${target.name} (${target.email}).`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });
    return updatedUser;
  },

  updateUserProfileByAdmin(
    actor: DemoUser,
    targetUserId: string,
    patch: Partial<Pick<DemoUser, 'name' | 'phone' | 'departmentOrTitle' | 'role' | 'assignedBranch'>>
  ): DemoUser {
    if (actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only Super Admin can modify user accounts or roles.');
    }
    const dataset = loadDataset();
    const target = dataset.users.find((u) => u.id === targetUserId);
    if (!target) throw new Error('User not found.');

    const now = new Date().toISOString();
    const updatedUser: DemoUser = { ...target, ...patch };
    const roleChanged = patch.role && patch.role !== target.role;

    saveDataset({
      ...dataset,
      users: dataset.users.map((u) => (u.id === targetUserId ? updatedUser : u)),
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: roleChanged ? 'USER_ROLE_CHANGED' : 'USER_UPDATED',
          module: 'System Administration',
          description: roleChanged
            ? `Updated role of ${target.name} from ${target.role} to ${patch.role}.`
            : `Updated profile details for ${target.name}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: roleChanged ? 'ROLE_CHANGE' : 'ACCOUNT_STATUS',
          actorName: actor.name,
          actorRole: actor.role,
          summary: roleChanged
            ? `Updated role assignment: ${target.name} → ${patch.role}`
            : `Edited user profile metadata for ${target.name}`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });
    return updatedUser;
  },
};
