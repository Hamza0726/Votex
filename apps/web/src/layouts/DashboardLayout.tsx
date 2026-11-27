import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  CheckSquare,
  Eye,
  FileSearch,
  FileText,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  Vote,
  X,
} from 'lucide-react';
import { useVotexWeb } from '../services/VotexWebContext';
import { DemoBanner, VotexLogo } from '../components/ui';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/elections', label: 'Elections', icon: Vote },
  { to: '/admin/voters', label: 'Voter Management', icon: Users },
  { to: '/admin/monitoring', label: 'Live Monitoring', icon: Activity },
  { to: '/admin/tally', label: 'Closure & Tallying', icon: CheckSquare },
  { to: '/admin/audit', label: 'Audit & Reports', icon: FileText },
];

const OBSERVER_NAV = [
  { to: '/observer', label: 'Observer Overview', icon: Eye, end: true },
  { to: '/observer/explorer', label: 'Blockchain Explorer', icon: Search },
  { to: '/observer/audit', label: 'Election Audit', icon: FileSearch },
  { to: '/observer/results', label: 'Result Verification', icon: BarChart3 },
];

export const DashboardLayout: React.FC = () => {
  const { session, logout, switchRoleDevOnly, resetDemoState } = useVotexWeb();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const isAdmin = session.role === 'admin';
  const navItems = isAdmin ? ADMIN_NAV : OBSERVER_NAV;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleDevRoleSwitch = (role: 'admin' | 'observer') => {
    switchRoleDevOnly(role);
    navigate(role === 'admin' ? '/admin' : '/observer');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#102A43] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <VotexLogo light />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-3">
        <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Active Workspace
            </span>
            {isAdmin ? (
              <span className="inline-flex items-center gap-1 rounded bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-semibold">
                <ShieldCheck className="h-3 w-3" />
                ADMIN
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                <Lock className="h-3 w-3" />
                READ-ONLY
              </span>
            )}
          </div>
          <p className="mt-1 truncate text-xs font-medium text-white">
            {session.displayName}
          </p>
          <p className="truncate font-mono text-[11px] text-slate-300">
            Session {session.sessionId}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Development-only role switcher: excluded from production builds */}
      {import.meta.env.DEV && (
        <div className="mx-3 mb-3 rounded-lg border border-amber-400/30 bg-amber-500/10 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
            <ShieldAlert className="h-3.5 w-3.5" />
            Dev-Only Role Switcher
          </div>
          <p className="mt-1 text-[11px] text-slate-300">
            Hidden in production builds. Voter role runs in the mobile app.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleDevRoleSwitch('admin')}
              className={`rounded px-2 py-1 text-xs font-semibold transition ${
                isAdmin
                  ? 'bg-white text-[#102A43]'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => handleDevRoleSwitch('observer')}
              className={`rounded px-2 py-1 text-xs font-semibold transition ${
                !isAdmin
                  ? 'bg-white text-[#102A43]'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              Observer
            </button>
          </div>
        </div>
      )}

      <div className="space-y-1 border-t border-white/10 p-3">
        <button
          type="button"
          onClick={resetDemoState}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Demo Data
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-500/20 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-50 w-64">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-[#172B4D] hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-sm font-semibold text-[#172B4D] sm:text-base">
                {isAdmin
                  ? 'Election Administration Console'
                  : 'Independent Election Observer Portal'}
              </h1>
              <p className="hidden text-xs text-[#64748B] sm:block">
                One Person. One Vote. Zero Compromise on Privacy.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isAdmin && (
              <span className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 sm:inline-flex">
                <Lock className="h-3.5 w-3.5" />
                Read-Only Access
              </span>
            )}
            <div className="hidden text-right md:block">
              <div className="text-xs font-semibold text-[#172B4D]">
                {session.email}
              </div>
              <div className="text-[11px] text-[#64748B]">
                2FA Verified • {new Date(session.loggedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 sm:p-6">
          <DemoBanner roleLabel={isAdmin ? 'Administrator' : 'Read-Only Observer'} />
          <Outlet />
        </main>
      </div>
    </div>
  );
};
