import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  Sparkles,
  Map,
  BookOpen,
  FlaskConical,
  Bot,
  User,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import { useStudent } from '../context/StudentContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/discover', label: 'Discover Careers', icon: Sparkles },
  { to: '/lab', label: 'Career Try-Out Lab', icon: FlaskConical },
  { to: '/roadmap', label: 'My Roadmap', icon: Map },
  { to: '/learn', label: 'Learn & Upskill', icon: BookOpen },
  { to: '/agent', label: 'AI Career Agent', icon: Bot },
  { to: '/profile', label: 'My Profile', icon: User },
];

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data, setStudentId } = useStudent();
  const navigate = useNavigate();

  const handleReset = () => {
    setStudentId(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex bg-[#F8F7FC] text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 gradient-navy-purple text-white shrink-0 shadow-xl">
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
            <Compass className="w-6 h-6 text-purple-300" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight leading-none">Career Compass</h1>
            <p className="text-xs text-purple-200/80 mt-1">AI Career Companion</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white/15 text-white shadow-sm border border-white/10'
                      : 'text-purple-100/75 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          {data?.student ? (
            <div className="bg-white/10 rounded-xl p-3 mb-3">
              <p className="text-xs text-purple-200">Signed in as</p>
              <p className="font-semibold text-sm truncate">{data.student.name}</p>
              <p className="text-xs text-purple-300 truncate mt-0.5">
                {data.student.selected_career || 'Exploring Careers'}
              </p>
            </div>
          ) : null}
          <button
            onClick={handleReset}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-purple-200 hover:bg-white/10 hover:text-white transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Switch / New Student
          </button>
        </div>
      </aside>

      {/* Mobile Header & Drawer */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden gradient-navy-purple text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-md">
          <div className="flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-purple-300" />
            <span className="font-bold text-base">Career Compass</span>
          </div>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="p-2 rounded-lg hover:bg-white/10"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)}>
            <div
              className="w-64 h-full gradient-navy-purple text-white p-4 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <span className="font-bold">Navigation</span>
                <button onClick={() => setMobileOpen(false)} className="p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 py-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                          isActive ? 'bg-white/15 text-white' : 'text-purple-100/80 hover:bg-white/10'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
