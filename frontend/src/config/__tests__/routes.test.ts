import { describe, it, expect } from 'vitest';
import {
  getDefaultRoute,
  getDefaultTab,
  getRolePath,
  isValidRoleTab,
  resolveAuthorizedRoute,
  resolvePostLoginPath,
} from '../routes';

describe('Role route configuration & resolution', () => {
  describe('getDefaultTab & getDefaultRoute', () => {
    it('returns overview as default tab for auditor', () => {
      expect(getDefaultTab('auditor')).toBe('overview');
      expect(getDefaultRoute('auditor')).toBe('/auditor/overview');
    });

    it('returns dashboard as default tab for student, lecturer, registrar, and admin', () => {
      expect(getDefaultRoute('student')).toBe('/student/dashboard');
      expect(getDefaultRoute('lecturer')).toBe('/lecturer/dashboard');
      expect(getDefaultRoute('registrar')).toBe('/registrar/dashboard');
      expect(getDefaultRoute('admin')).toBe('/admin/dashboard');
    });

    it('falls back to /login for unknown role', () => {
      expect(getDefaultRoute('unknown')).toBe('/login');
      expect(getRolePath('unknown', 'dashboard')).toBe('/login');
    });
  });

  describe('isValidRoleTab', () => {
    it('validates role-specific tabs accurately', () => {
      expect(isValidRoleTab('student', 'grades')).toBe(true);
      expect(isValidRoleTab('auditor', 'logs')).toBe(true);
      expect(isValidRoleTab('auditor', 'dashboard')).toBe(false);
      expect(isValidRoleTab('student', 'users')).toBe(false);
    });
  });

  describe('resolveAuthorizedRoute', () => {
    it('allows access when role and tab are authorized', () => {
      expect(resolveAuthorizedRoute(['student'], 'student', 'student', 'grades')).toEqual({
        targetRole: 'student',
        targetTab: 'grades',
        redirectTo: null,
      });
    });

    it('redirects unauthorized role access to fallback active role default', () => {
      expect(resolveAuthorizedRoute(['student'], 'student', 'admin', 'users')).toEqual({
        targetRole: 'student',
        targetTab: 'dashboard',
        redirectTo: '/student/dashboard',
      });
    });

    it('redirects missing or invalid tab under an authorized role to that role default', () => {
      expect(resolveAuthorizedRoute(['auditor'], 'auditor', 'auditor', undefined)).toEqual({
        targetRole: 'auditor',
        targetTab: 'overview',
        redirectTo: '/auditor/overview',
      });

      expect(resolveAuthorizedRoute(['student'], 'student', 'student', 'nonexistent')).toEqual({
        targetRole: 'student',
        targetTab: 'dashboard',
        redirectTo: '/student/dashboard',
      });
    });

    it('allows and targets the URL role when a multi-role user owns that role', () => {
      expect(
        resolveAuthorizedRoute(['student', 'lecturer'], 'student', 'lecturer', 'grading')
      ).toEqual({
        targetRole: 'lecturer',
        targetTab: 'grading',
        redirectTo: null,
      });
    });

    it('redirects to /login when user has no valid roles', () => {
      expect(resolveAuthorizedRoute([], '', 'student', 'dashboard')).toEqual({
        targetRole: '',
        targetTab: '',
        redirectTo: '/login',
      });
    });
  });

  describe('resolvePostLoginPath', () => {
    it('preserves an authorized deep-link after login', () => {
      expect(
        resolvePostLoginPath(['student', 'lecturer'], 'student', '/lecturer/grading')
      ).toBe('/lecturer/grading');
    });

    it('ignores unauthorized deep-link and routes to user default workspace', () => {
      expect(resolvePostLoginPath(['student'], 'student', '/admin/users')).toBe(
        '/student/dashboard'
      );
    });

    it('normalizes role-only deep-link to default tab of that role', () => {
      expect(resolvePostLoginPath(['auditor'], 'auditor', '/auditor')).toBe(
        '/auditor/overview'
      );
    });

    it('falls back to preferred role default for root or login paths', () => {
      expect(resolvePostLoginPath(['registrar'], 'registrar', '/')).toBe('/registrar/dashboard');
      expect(resolvePostLoginPath(['admin'], 'admin', '/login')).toBe('/admin/dashboard');
    });
  });
});
