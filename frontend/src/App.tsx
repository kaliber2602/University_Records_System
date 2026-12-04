import React, { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { Toaster } from 'sileo';
import 'sileo/styles.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SemesterProvider } from './context/SemesterContext';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/auth/LoginPage';
import { StudentWorkspace } from './pages/students/StudentWorkspace';
import { LecturerWorkspace } from './pages/courses/LecturerWorkspace';
import { RegistrarWorkspace } from './pages/students/RegistrarWorkspace';
import { AuditorWorkspace } from './pages/dashboard/AuditorWorkspace';
import { AdminWorkspace } from './pages/dashboard/AdminWorkspace';
import {
  AppRole,
  ROLE_ROUTE_CONFIG,
  getDefaultRoute,
  getTabLabel,
  resolveAuthorizedRoute,
  resolvePostLoginPath,
} from './config/routes';

const AppLoadingScreen: React.FC = () => (
  <div className="min-h-[100dvh] bg-app flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin"></div>
      <p className="text-xs text-neutral-500 font-medium">Initializing UniTrack...</p>
    </div>
  </div>
);

interface LocationState {
  from?: {
    pathname?: string;
  };
}

const LoginRoute: React.FC = () => {
  const { isAuthenticated, isLoading, roles, activeRole } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      document.title = 'Sign In — UniTrack';
    }
  }, [isAuthenticated]);

  if (isLoading) {
    return <AppLoadingScreen />;
  }

  if (isAuthenticated) {
    const intendedPath = (location.state as LocationState | null)?.from?.pathname;
    const redirectTo = resolvePostLoginPath(roles, activeRole || roles[0] || '', intendedPath);
    return <Navigate to={redirectTo} replace />;
  }

  return <LoginPage />;
};

const renderWorkspace = (role: AppRole | '', currentTab: string) => {
  switch (role) {
    case 'student':
      return <StudentWorkspace currentTab={currentTab} />;
    case 'lecturer':
      return <LecturerWorkspace currentTab={currentTab} />;
    case 'registrar':
      return <RegistrarWorkspace currentTab={currentTab} />;
    case 'auditor':
      return <AuditorWorkspace currentTab={currentTab} />;
    case 'admin':
      return <AdminWorkspace currentTab={currentTab} />;
    default:
      return (
        <div className="p-8 bg-surface rounded-card border border-borderDefault text-center">
          <h3 className="font-heading text-lg font-bold text-dark">Unknown Workspace</h3>
          <p className="text-xs text-neutral-500 mt-1">
            Role &apos;{role}&apos; has no assigned interface.
          </p>
        </div>
      );
  }
};

const RoleWorkspaceRoute: React.FC = () => {
  const { isAuthenticated, isLoading, roles, activeRole, setActiveRole } = useAuth();
  const { role, tab } = useParams<{ role?: string; tab?: string }>();
  const location = useLocation();

  const resolution = resolveAuthorizedRoute(roles, activeRole, role, tab);

  useEffect(() => {
    if (
      isAuthenticated &&
      !isLoading &&
      !resolution.redirectTo &&
      resolution.targetRole &&
      activeRole !== resolution.targetRole
    ) {
      setActiveRole(resolution.targetRole);
    }
  }, [isAuthenticated, isLoading, resolution.redirectTo, resolution.targetRole, activeRole, setActiveRole]);

  useEffect(() => {
    if (isAuthenticated && !isLoading && !resolution.redirectTo && resolution.targetRole) {
      const roleLabel = ROLE_ROUTE_CONFIG[resolution.targetRole].label;
      const tabLabel = getTabLabel(resolution.targetRole, resolution.targetTab);
      document.title = tabLabel
        ? `${tabLabel} · ${roleLabel} — UniTrack`
        : `${roleLabel} Workspace — UniTrack`;
    }
  }, [isAuthenticated, isLoading, resolution.redirectTo, resolution.targetRole, resolution.targetTab]);

  if (isLoading) {
    return <AppLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (resolution.redirectTo) {
    return <Navigate to={resolution.redirectTo} replace />;
  }

  return (
    <AppShell currentTab={resolution.targetTab} activeRoleOverride={resolution.targetRole}>
      {renderWorkspace(resolution.targetRole, resolution.targetTab)}
    </AppShell>
  );
};

const FallbackRedirect: React.FC = () => {
  const { isAuthenticated, isLoading, roles, activeRole } = useAuth();

  if (isLoading) {
    return <AppLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const fallbackRole = activeRole && roles.includes(activeRole) ? activeRole : roles[0] || '';
  return <Navigate to={getDefaultRoute(fallbackRole)} replace />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/:role" element={<RoleWorkspaceRoute />} />
      <Route path="/:role/:tab" element={<RoleWorkspaceRoute />} />
      <Route path="/" element={<FallbackRedirect />} />
      <Route path="*" element={<FallbackRedirect />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <SemesterProvider>
        <Toaster position="top-right" />
        <AppRoutes />
      </SemesterProvider>
    </AuthProvider>
  );
};

export default App;
