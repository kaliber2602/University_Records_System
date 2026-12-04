import React, { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { sileo } from 'sileo';
import { useAuth } from '../../context/AuthContext';
import { resolvePostLoginPath } from '../../config/routes';
import { Button } from '../../components/common/Button';
import { ShieldCheck, Lock, User, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import backgroundImage from '../../assets/images/background.jpg';
import heroImage from '../../assets/images/college-hero.jpg';
import logoImage from '../../assets/images/logo.jpg';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isSessionExpired = searchParams.get('expired') === '1';
  const intendedPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const [username, setUsername] = useState('student1');
  const [password, setPassword] = useState('Password123!');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      sileo.warning({ title: 'Missing Credentials', description: 'Please provide both username and password.' });
      return;
    }

    setIsLoading(true);

    try {
      const res = await api.post('/auth/login', { username: username.trim(), password });
      const { access_token, roles } = res.data;
      
      // Store token and load full user data
      localStorage.setItem('unitrack_token', access_token);
      const userRes = await api.get('/auth/me');
      login(access_token, userRes.data, roles);
      const targetPath = resolvePostLoginPath(roles, roles[0] || '', intendedPath);
      navigate(targetPath, { replace: true });
      sileo.success({ title: 'Authentication Successful', description: `Welcome back, ${userRes.data?.full_name || username.trim()}!` });
    } catch (err: any) {
      const detail = err.response?.data?.detail || 'Unable to authenticate. Please check your network connection.';
      sileo.error({ title: 'Authentication Failed', description: detail });
    } finally {
      setIsLoading(false);
    }
  };

  const demoRoles = [
    { id: 'student1', label: 'Student' },
    { id: 'lecturer1', label: 'Lecturer' },
    { id: 'registrar_user', label: 'Registrar' },
    { id: 'auditor_user', label: 'Security Auditor' },
    { id: 'admin_user', label: 'Administrator' },
    { id: 'disabled_student', label: 'Disabled Account' },
  ];

  return (
    <div
      className="min-h-[100dvh] w-full flex items-center justify-center p-4 md:p-6 bg-cover bg-center bg-no-repeat relative selection:bg-brand selection:text-white"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      {/* Subtle overlay for the outer background to give depth & maintain focus */}
      <div className="absolute inset-0 bg-neutral-900/10 backdrop-blur-[1px] pointer-events-none" />

      <div className="relative z-10 max-w-4xl w-full grid md:grid-cols-2 rounded-shell overflow-hidden bg-surface/95 backdrop-blur-md border border-white/60 shadow-elevated">
        
        {/* Left: Editorial Hero Panel with College Hero Image (Low Saturation) */}
        <div className="relative bg-neutral-900 text-white p-8 md:p-12 flex flex-col justify-between overflow-hidden min-h-[460px] md:min-h-[580px]">
          {/* Low saturation hero background image - bright enough to clearly see the campus & architecture */}
          <div className="absolute inset-0 z-0">
            <img
              src={heroImage}
              alt="University Campus Hero"
              className="w-full h-full object-cover object-center saturate-[0.45] brightness-[0.85] contrast-[1.02]"
            />
            {/* Gentle, balanced gradient overlay so the photo stays clearly visible while keeping text legible */}
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-neutral-950/35 to-neutral-950/45" />
          </div>

          {/* Decorative ambient subtle glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none z-10"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none z-10"></div>

          {/* Hero Content Top */}
          <div className="relative z-20">
            {/* Brand Logo & Title */}
            <div className="flex items-center gap-3.5 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-xl border border-white/30 overflow-hidden shrink-0">
                <img
                  src={logoImage}
                  alt="UniTrack Logo"
                  className="w-full h-full object-contain scale-125"
                />
              </div>
              <div>
                <h1 className="font-heading text-2xl font-bold tracking-tight text-white flex items-center gap-1.5 drop-shadow-md">
                  UniTrack
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shadow-sm animate-pulse"></span>
                </h1>
                <p className="text-xs text-neutral-200 font-medium drop-shadow-sm">University Records System</p>
              </div>
            </div>

            <p className="text-sm text-neutral-100 leading-relaxed font-normal drop-shadow">
              Secure academic administration platform adhering to strict least-privilege standards, multi-tenant student boundaries, and append-only audit trail governance.
            </p>
          </div>

          {/* Hero Footer */}
          <div className="pt-6 border-t border-white/20 mt-8 relative z-20">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-950/40 backdrop-blur-md text-xs text-neutral-200 font-medium border border-white/10 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>TDTU Software & Database Security 2026-2027</span>
            </div>
          </div>
        </div>

        {/* Right: Login Form & Clean Role Selectors */}
        <div className="p-8 md:p-12 flex flex-col justify-between bg-surface relative z-10">
          <div>
            <div className="mb-6">
              {/* Mobile-only brand badge */}
              <div className="md:hidden flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-white p-1 border border-borderDefault shadow-sm overflow-hidden flex items-center justify-center">
                  <img src={logoImage} alt="UniTrack Logo" className="w-full h-full object-contain scale-125" />
                </div>
                <span className="font-heading font-bold text-dark text-lg">UniTrack</span>
              </div>
              <h2 className="font-heading text-2xl font-bold text-dark tracking-tight">Sign in to your account</h2>
              <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
                Choose a pre-configured role below or enter credentials manually.
              </p>
            </div>

            {isSessionExpired && (
              <div
                role="alert"
                className="mb-4 px-3 py-2.5 rounded-btn bg-status-warningBg text-status-warningText border border-amber-200 flex items-center gap-2 text-xs font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Your session has expired. Please sign in again.</span>
              </div>
            )}

            {/* Role Login Buttons (Text Only - No Icons / No Emojis) */}
            <div className="mb-6 p-3 bg-subtle rounded-card border border-borderDefault">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                  Select Role Account
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">Demo Accounts</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {demoRoles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      setUsername(role.id);
                      setPassword('Password123!');
                    }}
                    className={`text-xs py-2 px-2.5 rounded-btn font-medium transition-all text-center ${
                      username === role.id
                        ? 'bg-dark text-white shadow-sm'
                        : 'bg-surface text-neutral-700 hover:text-dark hover:bg-neutral-100 border border-borderDefault'
                    }`}
                  >
                    {role.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. student1, lecturer1, admin_user"
                    className="w-full h-11 bg-surface border border-borderDefault rounded-btn pl-10 pr-4 text-xs text-dark placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-dark focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-11 bg-surface border border-borderDefault rounded-btn pl-10 pr-4 text-xs text-dark placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-dark focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Submit Button (Dark Themed) */}
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="w-full h-11 mt-2 text-xs font-semibold tracking-wide shadow-sm active:scale-[0.99] transition-all bg-dark hover:bg-neutral-800 text-white"
              >
                Sign in to UniTrack
              </Button>
            </form>
          </div>

          <div className="pt-6 mt-6 border-t border-borderDefault text-center">
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Default password for all accounts: <code className="bg-subtle px-1.5 py-0.5 rounded font-mono text-neutral-600 border border-borderDefault">Password123!</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};


