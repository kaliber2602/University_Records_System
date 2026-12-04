import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { sileo } from 'sileo';
import { useAuth } from '../../context/AuthContext';
import { useSemester } from '../../context/SemesterContext';
import { getDefaultRoute, getRolePath, getRoleTabs } from '../../config/routes';
import api from '../../services/api';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import logoImage from '../../assets/images/logo.jpg';
import {
  BookOpen,
  Award,
  Users,
  Settings,
  LogOut,
  Bell,
  Sparkles,
  LayoutDashboard,
  Layers,
  FileCheck2,
  Key,
  Calendar,
} from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
  currentTab: string;
  activeRoleOverride?: string;
}

const TAB_ICONS: Record<string, React.ReactNode> = {
  dashboard: <LayoutDashboard className="w-4 h-4" />,
  overview: <LayoutDashboard className="w-4 h-4" />,
  profile: <Users className="w-4 h-4" />,
  students: <Users className="w-4 h-4" />,
  users: <Users className="w-4 h-4" />,
  grades: <Award className="w-4 h-4" />,
  grading: <Award className="w-4 h-4" />,
  enrollments: <BookOpen className="w-4 h-4" />,
  courses: <BookOpen className="w-4 h-4" />,
  logs: <FileCheck2 className="w-4 h-4" />,
  roles: <Settings className="w-4 h-4" />,
};

const getTabIcon = (role: string, tabId: string): React.ReactNode => {
  if (role === 'registrar' && tabId === 'enrollments') {
    return <Layers className="w-4 h-4" />;
  }
  return TAB_ICONS[tabId] ?? <LayoutDashboard className="w-4 h-4" />;
};

export const AppShell: React.FC<AppShellProps> = ({
  children,
  currentTab,
  activeRoleOverride,
}) => {
  const { user, roles, activeRole, setActiveRole, logout } = useAuth();
  const navigate = useNavigate();
  const { selectedSemester, setSelectedSemester, availableSemesters } = useSemester();
  const [isChangePwdOpen, setIsChangePwdOpen] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const displayRole = activeRoleOverride || activeRole;

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/change-password', {
        current_password: currentPwd,
        new_password: newPwd,
      });
      setIsChangePwdOpen(false);
      setCurrentPwd('');
      setNewPwd('');
      sileo.success({
        title: 'Password Changed',
        description: 'Your password has been changed successfully. Please log in again.'
      });
      logout();
    } catch (err: any) {
      sileo.error({
        title: 'Password Change Failed',
        description: err.response?.data?.detail || 'Failed to update password.'
      });
    }
  };

  // Navigation items based on active role (single source of truth in config/routes)
  const navItems = getRoleTabs(displayRole).map((item) => ({
    ...item,
    to: getRolePath(displayRole, item.id),
    icon: getTabIcon(displayRole, item.id),
  }));

  return (
    <div className="min-h-screen bg-app p-3 md:p-6 flex flex-col items-center">
      <div className="w-full max-w-[1440px] flex gap-5 items-start">
        
        {/* Viewport-adaptive Sticky Sidebar with sticky bottom profile */}
        <aside className="w-56 shrink-0 bg-surface rounded-shell border border-borderDefault shadow-soft sticky top-3 md:top-6 h-[calc(100dvh-1.5rem)] md:h-[calc(100dvh-3rem)] max-h-[calc(100dvh-1.5rem)] md:max-h-[calc(100dvh-3rem)] self-start flex flex-col justify-between overflow-hidden z-20">
          
          {/* Top Section: Brand Header & Scrollable Nav */}
          <div className="p-4 md:p-5 pb-2 flex flex-col flex-1 min-h-0 overflow-hidden">
            {/* UniTrack Brand */}
            <div className="flex items-center gap-3 px-1 py-2 mb-4 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-sm border border-borderDefault overflow-hidden shrink-0">
                <img
                  src={logoImage}
                  alt="UniTrack Logo"
                  className="w-full h-full object-contain scale-110"
                />
              </div>
              <div>
                <span className="font-heading font-bold text-base text-dark tracking-tight flex items-center gap-1.5">
                  UniTrack
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                </span>
                <p className="text-[10px] text-neutral-400 font-medium">Since 2026 &bull; TDTU FIT</p>
              </div>
            </div>

            {/* Navigation Menu (Scrollable if viewport is compact) */}
            <nav className="space-y-1 overflow-y-auto pr-1 flex-1 min-h-0" aria-label="Workspace navigation">
              {navItems.map((item) => {
                const isSelected = currentTab === item.id;
                return (
                  <NavLink
                    key={item.id}
                    to={item.to}
                    className={({ isActive }) =>
                      `w-full flex items-center gap-3 px-3 py-2.5 rounded-btn text-xs font-medium transition-all ${
                        isActive || isSelected
                          ? 'bg-dark text-white shadow-sm'
                          : 'text-neutral-600 hover:text-dark hover:bg-subtle'
                      }`
                    }
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Bottom Section: Sticky at bottom of the sidebar */}
          <div className="sticky bottom-0 bg-surface border-t border-borderDefault p-4 shrink-0 z-10 shadow-[0_-4px_12px_rgba(0,0,0,0.02)]">
            {/* Multi-role Switcher */}
            {roles.length > 1 && (
              <div className="mb-3 p-2 bg-subtle rounded-btn border border-borderDefault">
                <div className="flex items-center justify-between text-[10px] text-neutral-500 mb-1">
                  <span>Switch Role:</span>
                  <Sparkles className="w-3 h-3 text-brand" />
                </div>
                <select
                  aria-label="Switch Role"
                  value={displayRole}
                  onChange={(e) => {
                    const nextRole = e.target.value;
                    setActiveRole(nextRole);
                    navigate(getDefaultRoute(nextRole));
                  }}
                  className="w-full text-xs font-semibold bg-surface border border-borderDefault rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand text-dark capitalize"
                >
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {r.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* User Profile Bar & Logout */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-brand/10 text-brand flex items-center justify-center font-bold text-xs shrink-0">
                  {user?.username?.slice(0, 2).toUpperCase() || 'U'}
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-dark truncate">{user?.username}</p>
                  <p className="text-[10px] text-neutral-400 capitalize truncate">{displayRole}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => setIsChangePwdOpen(true)}
                  title="Change Password"
                  className="p-1.5 rounded-btn text-neutral-400 hover:text-brand hover:bg-brand/10 transition-colors"
                >
                  <Key className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={logout}
                  title="Logout"
                  className="p-1.5 rounded-btn text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Application Canvas */}
        <main className="flex-1 flex flex-col gap-5 min-w-0">
          {/* Top Header */}
          <header className="bg-surface rounded-card border border-borderDefault p-4 px-6 flex items-center justify-between shadow-soft">
            {/* Context Breadcrumb / Workspace Title */}
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">UniTrack</span>
              <span className="text-neutral-300">&bull;</span>
              <span className="text-xs font-bold text-dark capitalize">
                {displayRole} Workspace
              </span>
            </div>

            {/* Global Academic Semester Dropdown & Active Scope Badge */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-600 bg-subtle px-2.5 py-1.5 rounded-btn border border-borderDefault shadow-xs focus-within:ring-1 focus-within:ring-brand">
                <Calendar className="w-3.5 h-3.5 text-brand shrink-0" />
                <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider hidden sm:inline">Học Kỳ:</span>
                <select
                  aria-label="Select Academic Semester"
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(e.target.value)}
                  className="bg-transparent text-xs font-bold text-dark focus:outline-none cursor-pointer pr-1"
                >
                  <option value="all">Tất cả các kỳ (All Semesters)</option>
                  {availableSemesters.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.academic_year} &bull; {s.term} {s.is_current ? '★' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <Badge variant="info" className="capitalize">
                {displayRole} Scope
              </Badge>
              <button className="p-2 rounded-btn text-neutral-400 hover:text-dark hover:bg-subtle transition-colors relative">
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              </button>
            </div>
          </header>

          {/* Dynamic Content View */}
          <div className="flex-1 min-h-[82vh]">
            {children}
          </div>
        </main>
      </div>

      {/* SELF-SERVICE CHANGE PASSWORD MODAL */}
      <Modal
        isOpen={isChangePwdOpen}
        onClose={() => setIsChangePwdOpen(false)}
        title="Change Personal Password"
        subtitle="Update your account credentials. You will be required to sign in again."
      >
        <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Current Password *</label>
            <input
              type="password"
              required
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">New Password * (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderDefault">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsChangePwdOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm">
              Update Password & Re-login
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
