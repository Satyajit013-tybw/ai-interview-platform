'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/ThemeContext';
import { useLanguage } from '@/lib/LanguageContext';
import ThreeBackground from './ThreeBackground';
import AnnouncementBanner from '@/components/AnnouncementBanner';
import {
  LayoutDashboard, HelpCircle, Mic, BarChart3, FileText, Building2,
  Calendar, MessageCircle, Users, Trophy, Medal, User, Settings,
  Zap, Bell, Search, Menu, X, ChevronRight, LogOut, Sun, Moon, History,
  ClipboardCheck, Newspaper, Target, Lightbulb, Briefcase, TrendingDown
} from 'lucide-react';


const navItems = [
  { section: 'Main' },
  { href: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { href: '/questions', icon: <HelpCircle size={20} />, label: 'Question Bank' },
  { href: '/interview', icon: <Mic size={20} />, label: 'Practice Interview' },
  { href: '/history', icon: <History size={20} />, label: 'Interview History' },
  { href: '/analytics', icon: <BarChart3 size={20} />, label: 'Analytics' },
  { href: '/weaknesses', icon: <TrendingDown size={20} />, label: 'Weakness Tracker' },
  { href: '/jobs', icon: <Briefcase size={20} />, label: 'Jobs' },
  { section: 'Tools' },
  { href: '/resume', icon: <FileText size={20} />, label: 'Resume Analysis' },
  { href: '/company-prep', icon: <Building2 size={20} />, label: 'Company Prep' },
  { href: '/study-plan', icon: <Target size={20} />, label: 'Smart Study Plan' },
  { href: '/tips', icon: <Lightbulb size={20} />, label: 'Tips Library' },
  { href: '/battle', icon: <Zap size={20} />, label: 'Peer Battle' },
  { href: '/schedule', icon: <Calendar size={20} />, label: 'Schedule' },
  { href: '/ai-coach', icon: <MessageCircle size={20} />, label: 'AI Coach' },
  { href: '/checklist', icon: <ClipboardCheck size={20} />, label: 'Interview Checklist' },
  { section: 'Community' },
  { href: '/practice-rooms', icon: <Users size={20} />, label: 'Practice Rooms' },
  { href: '/community', icon: <Newspaper size={20} />, label: 'Community Feed' },
  { href: '/achievements', icon: <Trophy size={20} />, label: 'Achievements' },
  { href: '/leaderboard', icon: <Medal size={20} />, label: 'Leaderboard' },
  { section: 'Account' },
  { href: '/profile', icon: <User size={20} />, label: 'Profile' },
  { href: '/settings', icon: <Settings size={20} />, label: 'Settings' },
  { href: '/admin/companies', icon: <Building2 size={20} />, label: 'Company Manager', adminOnly: true },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, dispatch } = useApp();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = state.notifications.filter(n => !n.read).length;
  const userName = state.user?.name || 'User';
  const userInitials = userName.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      dispatch({ type: 'LOGOUT' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (state.loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div className="loading-spinner" style={{ width: 40, height: 40 }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      {/* Three.js Particle Background */}
      <ThreeBackground />

      {/* Sidebar */}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo"><Zap size={20} color="white" /></div>
          <span className="sidebar-brand">Interview<span className="text-gradient">AI</span></span>
          <button className="btn-icon-sm btn-ghost" onClick={() => setMobileOpen(false)} style={{ marginLeft: 'auto', display: 'none' }}>
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item, i) => {
            if (item.adminOnly && state.user?.role !== 'admin') return null;

            if (item.section) {
              return (
                <div key={i} className="sidebar-section">
                  <span className="sidebar-section-title">{t(item.section)}</span>
                </div>
              );
            }
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <span className="nav-item-icon">{item.icon}</span>
                <span>{t(item.label)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="avatar avatar-sm">{userInitials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 600 }} className="truncate">{userName}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }} className="truncate">Level {state.user.level}</div>
            </div>
            <button onClick={handleLogout} style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><LogOut size={16} /></button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content" style={{ flex: 1 }}>
        {/* Top Header */}
        <header className="top-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button className="btn btn-ghost btn-icon-sm" onClick={() => setMobileOpen(true)} style={{ display: 'none' }}>
              <Menu size={20} />
            </button>
            <div className="search-bar">
              <Search size={16} color="var(--text-muted)" />
              <input placeholder="Search questions, features..." />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Streak */}
            <div className="badge badge-warning" style={{ gap: '4px' }}>
              🔥 {state.user.streak || 0} day streak
            </div>

            {/* XP */}
            <div className="badge badge-primary">
              ⚡ {state.user.xp || 0} XP
            </div>

            {/* Theme Toggle */}
            <button
              className="btn btn-ghost btn-icon"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Notifications */}
            <div style={{ position: 'relative' }}>
              <button
                className="btn btn-ghost btn-icon"
                onClick={() => setShowNotifications(!showNotifications)}
                style={{ position: 'relative' }}
              >
                <Bell size={20} />
                {unreadCount > 0 && <span className="notification-dot" />}
              </button>

              {showNotifications && (
                <div style={{
                  position: 'absolute', top: '100%', right: 0, marginTop: 8,
                  width: 340, background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', zIndex: 200,
                  overflow: 'hidden',
                }}>
                  <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
                    Notifications
                  </div>
                  {state.notifications.map(n => (
                    <div
                      key={n.id}
                      style={{
                        padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--border-color)',
                        background: n.read ? 'transparent' : 'rgba(99,102,241,0.05)',
                        cursor: 'pointer', fontSize: '0.875rem',
                      }}
                      onClick={() => dispatch({ type: 'MARK_NOTIFICATION_READ', payload: n.id })}
                    >
                      <div style={{ color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)' }}>{n.text}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{n.date}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* User */}
            <Link href="/profile">
              <div className="avatar avatar-sm">{userInitials}</div>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          <AnnouncementBanner />
          {children}
        </main>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={() => setMobileOpen(false)}
        />
      )}
    </div>
  );
}
