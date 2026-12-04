import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import App from '../App';
import api from '../services/api';
import { User } from '../types';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('sileo', () => ({
  Toaster: () => null,
  sileo: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
  },
}));

vi.mock('../pages/students/StudentWorkspace', () => ({
  StudentWorkspace: ({ currentTab }: { currentTab: string }) => (
    <div data-testid="workspace-student">StudentWorkspace:{currentTab}</div>
  ),
}));

vi.mock('../pages/courses/LecturerWorkspace', () => ({
  LecturerWorkspace: ({ currentTab }: { currentTab: string }) => (
    <div data-testid="workspace-lecturer">LecturerWorkspace:{currentTab}</div>
  ),
}));

vi.mock('../pages/students/RegistrarWorkspace', () => ({
  RegistrarWorkspace: ({ currentTab }: { currentTab: string }) => (
    <div data-testid="workspace-registrar">RegistrarWorkspace:{currentTab}</div>
  ),
}));

vi.mock('../pages/dashboard/AuditorWorkspace', () => ({
  AuditorWorkspace: ({ currentTab }: { currentTab: string }) => (
    <div data-testid="workspace-auditor">AuditorWorkspace:{currentTab}</div>
  ),
}));

vi.mock('../pages/dashboard/AdminWorkspace', () => ({
  AdminWorkspace: ({ currentTab }: { currentTab: string }) => (
    <div data-testid="workspace-admin">AdminWorkspace:{currentTab}</div>
  ),
}));

const getMockUser = (roleNames: string[], overrides?: Partial<User>): User => ({
  id: 'user-1',
  username: `${roleNames[0] || 'user'}1`,
  email: 'user1@unitrack.edu',
  is_active: true,
  roles: roleNames.map((name, idx) => ({ id: idx + 1, name })),
  ...overrides,
});

const LocationTracker = () => {
  const location = useLocation();
  return <div data-testid="current-location">{`${location.pathname}${location.search}`}</div>;
};

const renderAppAt = (initialEntry: string) => {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <LocationTracker />
      <App />
    </MemoryRouter>
  );
};

describe('Role-based URL routing & access guards', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
    vi.clearAllMocks();
    (api.get as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {
        current_semester: '2026-2027-HK1',
        academic_year: 'AY 2026 - 2027',
        semester_name: 'Semester 1',
        available_semesters: [],
      },
    });
  });

  it('redirects unauthenticated users from protected role routes to /login', async () => {
    renderAppAt('/student/grades');

    expect(await screen.findByText('Sign in to your account')).toBeInTheDocument();
    expect(screen.getByTestId('current-location')).toHaveTextContent('/login');
  });

  it('renders session expired alert when visiting /login?expired=1', async () => {
    renderAppAt('/login?expired=1');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your session has expired. Please sign in again.'
    );
  });

  it('navigates to /auditor/overview after auditor login (instead of staying on /login)', async () => {
    const auditorUser = getMockUser(['auditor'], { username: 'auditor_user' });
    (api.post as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: { access_token: 'tok-123', roles: ['auditor'] },
    });
    (api.get as ReturnType<typeof vi.fn>).mockImplementation((url: string) => {
      if (url === '/auth/me') return Promise.resolve({ data: auditorUser });
      return Promise.resolve({ data: { available_semesters: [] } });
    });

    renderAppAt('/login');

    await screen.findByText('Sign in to your account');
    fireEvent.click(screen.getByRole('button', { name: 'Security Auditor' }));
    fireEvent.click(screen.getByRole('button', { name: /Sign in to UniTrack/i }));

    expect(await screen.findByTestId('workspace-auditor')).toHaveTextContent(
      'AuditorWorkspace:overview'
    );
    expect(screen.getByTestId('current-location')).toHaveTextContent('/auditor/overview');
  });

  it('preserves an authorized deep-link after login', async () => {
    const lecturerUser = getMockUser(['lecturer'], { username: 'lecturer1' });
    (api.post as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: { access_token: 'tok-lec', roles: ['lecturer'] },
    });
    (api.get as ReturnType<typeof vi.fn>).mockImplementation((url: string) => {
      if (url === '/auth/me') return Promise.resolve({ data: lecturerUser });
      return Promise.resolve({ data: { available_semesters: [] } });
    });

    renderAppAt('/lecturer/grading');

    await screen.findByText('Sign in to your account');
    fireEvent.click(screen.getByRole('button', { name: /Sign in to UniTrack/i }));

    expect(await screen.findByTestId('workspace-lecturer')).toHaveTextContent(
      'LecturerWorkspace:grading'
    );
    expect(screen.getByTestId('current-location')).toHaveTextContent('/lecturer/grading');
  });

  it('updates browser URL when clicking sidebar navigation links', async () => {
    const studentUser = getMockUser(['student']);
    localStorage.setItem('unitrack_token', 'tok-stu');
    localStorage.setItem('unitrack_user', JSON.stringify(studentUser));
    localStorage.setItem('unitrack_active_role', 'student');

    renderAppAt('/student/dashboard');

    expect(await screen.findByTestId('workspace-student')).toHaveTextContent(
      'StudentWorkspace:dashboard'
    );

    fireEvent.click(screen.getByRole('link', { name: 'My Grades' }));

    expect(await screen.findByTestId('workspace-student')).toHaveTextContent(
      'StudentWorkspace:grades'
    );
    expect(screen.getByTestId('current-location')).toHaveTextContent('/student/grades');
  });

  it('redirects unauthorized role URLs back to the user active workspace', async () => {
    const studentUser = getMockUser(['student']);
    localStorage.setItem('unitrack_token', 'tok-stu');
    localStorage.setItem('unitrack_user', JSON.stringify(studentUser));
    localStorage.setItem('unitrack_active_role', 'student');

    renderAppAt('/admin/users');

    expect(await screen.findByTestId('workspace-student')).toHaveTextContent(
      'StudentWorkspace:dashboard'
    );
    expect(screen.queryByTestId('workspace-admin')).not.toBeInTheDocument();
    expect(screen.getByTestId('current-location')).toHaveTextContent('/student/dashboard');
  });

  it('redirects invalid tab or unknown path to active role default route', async () => {
    const registrarUser = getMockUser(['registrar'], { username: 'registrar_user' });
    localStorage.setItem('unitrack_token', 'tok-reg');
    localStorage.setItem('unitrack_user', JSON.stringify(registrarUser));
    localStorage.setItem('unitrack_active_role', 'registrar');

    renderAppAt('/registrar/invalid-tab');

    expect(await screen.findByTestId('workspace-registrar')).toHaveTextContent(
      'RegistrarWorkspace:dashboard'
    );
    expect(screen.getByTestId('current-location')).toHaveTextContent('/registrar/dashboard');
  });

  it('syncs activeRole when a multi-role user navigates directly to another authorized role URL', async () => {
    const multiUser = getMockUser(['student', 'lecturer'], { username: 'dual_user' });
    localStorage.setItem('unitrack_token', 'tok-dual');
    localStorage.setItem('unitrack_user', JSON.stringify(multiUser));
    localStorage.setItem('unitrack_active_role', 'student');

    renderAppAt('/lecturer/courses');

    expect(await screen.findByTestId('workspace-lecturer')).toHaveTextContent(
      'LecturerWorkspace:courses'
    );
    expect(screen.getByTestId('current-location')).toHaveTextContent('/lecturer/courses');
    await waitFor(() => {
      expect(localStorage.getItem('unitrack_active_role')).toBe('lecturer');
    });
  });

  it('updates URL when multi-role user changes role from the sidebar switcher', async () => {
    const multiUser = getMockUser(['student', 'admin'], { username: 'dual_admin' });
    localStorage.setItem('unitrack_token', 'tok-dual2');
    localStorage.setItem('unitrack_user', JSON.stringify(multiUser));
    localStorage.setItem('unitrack_active_role', 'student');

    renderAppAt('/student/grades');

    expect(await screen.findByTestId('workspace-student')).toHaveTextContent(
      'StudentWorkspace:grades'
    );

    const roleSelect = screen.getByRole('combobox', { name: 'Switch Role' });
    fireEvent.change(roleSelect, { target: { value: 'admin' } });

    expect(await screen.findByTestId('workspace-admin')).toHaveTextContent(
      'AdminWorkspace:dashboard'
    );
    expect(screen.getByTestId('current-location')).toHaveTextContent('/admin/dashboard');
  });
});
