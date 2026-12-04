export const APP_ROLES = ['student', 'lecturer', 'registrar', 'auditor', 'admin'] as const;

export type AppRole = (typeof APP_ROLES)[number];

export interface RoleTabDefinition {
  id: string;
  label: string;
}

export interface RoleRouteConfig {
  label: string;
  defaultTab: string;
  tabs: readonly RoleTabDefinition[];
}

export const ROLE_ROUTE_CONFIG: Record<AppRole, RoleRouteConfig> = {
  student: {
    label: 'Student',
    defaultTab: 'dashboard',
    tabs: [
      { id: 'dashboard', label: 'Dashboard' },
      { id: 'profile', label: 'My Profile' },
      { id: 'grades', label: 'My Grades' },
      { id: 'enrollments', label: 'Enrollments' },
    ],
  },
  lecturer: {
    label: 'Lecturer',
    defaultTab: 'dashboard',
    tabs: [
      { id: 'dashboard', label: 'Dashboard' },
      { id: 'courses', label: 'My Courses' },
      { id: 'grading', label: 'Grade Management' },
    ],
  },
  registrar: {
    label: 'Registrar',
    defaultTab: 'dashboard',
    tabs: [
      { id: 'dashboard', label: 'Dashboard' },
      { id: 'courses', label: 'Course Catalog' },
      { id: 'students', label: 'Student Records' },
      { id: 'enrollments', label: 'Enrollment Queue' },
      { id: 'grades', label: 'Academic Grades' },
    ],
  },
  auditor: {
    label: 'Auditor',
    defaultTab: 'overview',
    tabs: [
      { id: 'overview', label: 'Audit Overview' },
      { id: 'logs', label: 'Security Audit Logs' },
    ],
  },
  admin: {
    label: 'Admin',
    defaultTab: 'dashboard',
    tabs: [
      { id: 'dashboard', label: 'System Overview' },
      { id: 'users', label: 'User Accounts' },
      { id: 'roles', label: 'Role Assignments' },
    ],
  },
};

export const isAppRole = (value: string | undefined): value is AppRole => {
  return !!value && (APP_ROLES as readonly string[]).includes(value);
};

export const getRoleTabs = (role: string): readonly RoleTabDefinition[] => {
  if (!isAppRole(role)) return [];
  return ROLE_ROUTE_CONFIG[role].tabs;
};

export const getDefaultTab = (role: string): string => {
  if (!isAppRole(role)) return 'dashboard';
  return ROLE_ROUTE_CONFIG[role].defaultTab;
};

export const getRolePath = (role: string, tab?: string): string => {
  if (!isAppRole(role)) return '/login';
  const resolvedTab = tab && isValidRoleTab(role, tab) ? tab : getDefaultTab(role);
  return `/${role}/${resolvedTab}`;
};

export const getDefaultRoute = (role: string): string => {
  return getRolePath(role);
};

export const isValidRoleTab = (role: string, tab: string | undefined): boolean => {
  if (!isAppRole(role) || !tab) return false;
  return ROLE_ROUTE_CONFIG[role].tabs.some((item) => item.id === tab);
};

export const getTabLabel = (role: string, tab: string): string => {
  if (!isAppRole(role)) return '';
  return ROLE_ROUTE_CONFIG[role].tabs.find((item) => item.id === tab)?.label ?? '';
};

export interface RouteResolution {
  targetRole: AppRole | '';
  targetTab: string;
  redirectTo: string | null;
}

/**
 * Resolves a requested `/:role/:tab` route against the authenticated user's roles.
 * - Multi-role users navigating to another role they own are allowed and synced to that role.
 * - Unauthorized roles or unknown routes redirect to the fallback active role's default page.
 * - Missing or invalid tabs under an authorized role redirect to that role's default tab.
 */
export const resolveAuthorizedRoute = (
  userRoles: string[],
  activeRole: string,
  requestedRole?: string,
  requestedTab?: string
): RouteResolution => {
  const validUserRoles = userRoles.filter(isAppRole);
  const fallbackRole = isAppRole(activeRole) && validUserRoles.includes(activeRole)
    ? activeRole
    : validUserRoles[0];

  if (!fallbackRole) {
    return { targetRole: '', targetTab: '', redirectTo: '/login' };
  }

  if (!isAppRole(requestedRole) || !validUserRoles.includes(requestedRole)) {
    return {
      targetRole: fallbackRole,
      targetTab: getDefaultTab(fallbackRole),
      redirectTo: getDefaultRoute(fallbackRole),
    };
  }

  if (!isValidRoleTab(requestedRole, requestedTab)) {
    return {
      targetRole: requestedRole,
      targetTab: getDefaultTab(requestedRole),
      redirectTo: getDefaultRoute(requestedRole),
    };
  }

  return {
    targetRole: requestedRole,
    targetTab: requestedTab as string,
    redirectTo: null,
  };
};

/**
 * Determines the destination path immediately after authentication.
 * Preserves an intended deep-link only if it resolves to an authorized route for the user.
 */
export const resolvePostLoginPath = (
  userRoles: string[],
  preferredRole: string,
  intendedPath?: string
): string => {
  const validUserRoles = userRoles.filter(isAppRole);
  const fallbackRole = isAppRole(preferredRole) && validUserRoles.includes(preferredRole)
    ? preferredRole
    : validUserRoles[0];

  if (!fallbackRole) {
    return '/login';
  }

  if (intendedPath && intendedPath !== '/' && !intendedPath.startsWith('/login')) {
    const segments = intendedPath.split('?')[0].split('/').filter(Boolean);
    if (segments.length >= 1) {
      const [reqRole, reqTab] = segments;
      if (isAppRole(reqRole) && validUserRoles.includes(reqRole)) {
        return getRolePath(reqRole, reqTab);
      }
    }
  }

  return getDefaultRoute(fallbackRole);
};
