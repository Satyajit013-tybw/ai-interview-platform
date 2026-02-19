'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/ThemeContext';
import { useLanguage } from '@/lib/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Bell, Moon, Sun, Globe, Volume2, VolumeX, Shield, Key, Trash2, Download, Save, ToggleLeft, ToggleRight, Palette, X, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';

export default function SettingsPage() {
  const { state, dispatch } = useApp();
  const { theme, toggleTheme } = useTheme();
  const { language, changeLanguage, t, availableLanguages } = useLanguage();
  const [activeTab, setActiveTab] = useState('appearance');
  const [settings, setSettings] = useState({
    notifications: true, emailNotifications: true,
    soundEffects: true, autoSave: true, voiceGuidance: true,
    timezone: 'America/Los_Angeles',
    difficulty: 'Medium', sessionDuration: 30, questionsPerSession: 8,
  });
  const [saved, setSaved] = useState(false);

  // Change Password state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: '', newPass: '', confirm: '' });
  const [showPasswords, setShowPasswords] = useState({ current: false, newPass: false, confirm: false });
  const [passwordStatus, setPasswordStatus] = useState({ type: '', message: '' });
  const [changingPassword, setChangingPassword] = useState(false);

  // Export Data state
  const [exporting, setExporting] = useState(false);

  const toggle = (key) => setSettings(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLanguageChange = (lang) => {
    changeLanguage(lang);
  };

  // Change Password handler
  const handleChangePassword = async () => {
    setPasswordStatus({ type: '', message: '' });

    if (!passwordForm.current || !passwordForm.newPass || !passwordForm.confirm) {
      setPasswordStatus({ type: 'error', message: 'All fields are required.' });
      return;
    }
    if (passwordForm.newPass.length < 6) {
      setPasswordStatus({ type: 'error', message: 'New password must be at least 6 characters.' });
      return;
    }
    if (passwordForm.newPass !== passwordForm.confirm) {
      setPasswordStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }
    if (passwordForm.current === passwordForm.newPass) {
      setPasswordStatus({ type: 'error', message: 'New password must be different from current password.' });
      return;
    }

    setChangingPassword(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordForm.current,
          newPassword: passwordForm.newPass,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPasswordStatus({ type: 'success', message: 'Password changed successfully!' });
        setPasswordForm({ current: '', newPass: '', confirm: '' });
        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordStatus({ type: '', message: '' });
        }, 2000);
      } else {
        setPasswordStatus({ type: 'error', message: data.error || 'Failed to change password.' });
      }
    } catch (err) {
      setPasswordStatus({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setChangingPassword(false);
    }
  };

  // Export Data handler
  const handleExportData = async () => {
    setExporting(true);
    try {
      // Gather all user data
      const exportData = {
        exportDate: new Date().toISOString(),
        platform: 'InterviewAI',
        user: {
          name: state.user?.name || 'User',
          email: state.user?.email || '',
          level: state.user?.level || 1,
          xp: state.user?.xp || 0,
          streak: state.user?.streak || 0,
          joinedAt: state.user?.createdAt || new Date().toISOString(),
        },
        settings: {
          theme,
          language,
          ...settings,
        },
        statistics: {
          totalSessions: state.user?.totalSessions || 0,
          averageScore: state.user?.averageScore || 0,
          totalXP: state.user?.xp || 0,
          currentLevel: state.user?.level || 1,
          currentStreak: state.user?.streak || 0,
        },
        notifications: state.notifications || [],
      };

      // Try to fetch session history from API
      try {
        const sessionsRes = await fetch('/api/sessions');
        if (sessionsRes.ok) {
          const sessionsData = await sessionsRes.json();
          exportData.interviewHistory = sessionsData.sessions || [];
        }
      } catch (e) {
        exportData.interviewHistory = [];
      }

      // Create and download the JSON file
      const jsonStr = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `interviewai-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  /* Toggle component moved outside */

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">{t('Settings')}</h1>
            <p className="page-subtitle">{t('Customize your interview practice experience')}</p>
          </div>
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={16} /> {saved ? `✓ ${t('Saved!')}` : t('Save Changes')}
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 800, display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
        {/* Appearance */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Palette size={18} /> {t('Appearance')}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: theme === 'dark' ? 'linear-gradient(135deg, #1e293b, #334155)' : 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: theme === 'dark' ? '0 0 20px rgba(99, 102, 241, 0.3)' : '0 0 20px rgba(251, 191, 36, 0.3)'
                }}>
                  {theme === 'dark' ? <Moon size={24} color="#818cf8" /> : <Sun size={24} color="#fbbf24" />}
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{t('Theme Mode')}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {t('Currently using')} <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{t(theme === 'dark' ? 'Dark' : 'Light')}</span> {t('theme')}
                  </div>
                </div>
                <button
                  key={'theme-tab'}
                  onClick={() => setActiveTab('theme')}
                  className={`tab-btn ${activeTab === 'theme' ? 'active' : ''}`}
                >
                  {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                  {t('Switch to')} {t(theme === 'dark' ? 'Light' : 'Dark')}
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><div style={{ fontWeight: 500, marginBottom: 2 }}>{t('Language')}</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Interface language')}</div></div>
                <select className="input select" style={{ width: 160 }} value={language} onChange={(e) => handleLanguageChange(e.target.value)}>
                  {availableLanguages.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="glass-card-static">
            <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bell size={18} /> {t('Notifications')}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><div style={{ fontWeight: 500, marginBottom: 2 }}>{t('Push Notifications')}</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Receive browser notifications')}</div></div>
                <Toggle on={settings.notifications} onClick={() => toggle('notifications')} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><div style={{ fontWeight: 500, marginBottom: 2 }}>{t('Email Notifications')}</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Receive updates via email')}</div></div>
                <Toggle on={settings.emailNotifications} onClick={() => toggle('emailNotifications')} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><div style={{ fontWeight: 500, marginBottom: 2 }}>{t('Sound Effects')}</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Play sounds for actions')}</div></div>
                <Toggle on={settings.soundEffects} onClick={() => toggle('soundEffects')} />
              </div>
            </div>
          </div>

          {/* Interview Defaults */}
          <div className="glass-card-static">
            <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Settings size={18} /> {t('Interview Defaults')}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
              <div className="input-group">
                <label>{t('Default Difficulty')}</label>
                <select className="input select" value={settings.difficulty} onChange={(e) => setSettings({ ...settings, difficulty: e.target.value })}>
                  <option value="Easy">{t('Easy')}</option>
                  <option value="Medium">{t('Medium')}</option>
                  <option value="Hard">{t('Hard')}</option>
                </select>
              </div>
              <div className="input-group">
                <label>{t('Session Duration (min)')}</label>
                <select className="input select" value={settings.sessionDuration} onChange={(e) => setSettings({ ...settings, sessionDuration: parseInt(e.target.value) })}>
                  <option value={15}>15</option><option value={30}>30</option><option value={45}>45</option><option value={60}>60</option>
                </select>
              </div>
              <div className="input-group">
                <label>{t('Questions per Session')}</label>
                <input type="number" className="input" min={3} max={20} value={settings.questionsPerSession} onChange={(e) => setSettings({ ...settings, questionsPerSession: parseInt(e.target.value) })} />
              </div>
              <div className="input-group">
                <label>{t('Timezone')}</label>
                <select className="input select" value={settings.timezone} onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}>
                  <option>America/Los_Angeles</option><option>America/New_York</option><option>Europe/London</option><option>Asia/Kolkata</option><option>Asia/Tokyo</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: 'var(--space-lg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><div style={{ fontWeight: 500, marginBottom: 2 }}>{t('Voice Guidance')}</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Read questions aloud')}</div></div>
                <Toggle on={settings.voiceGuidance} onClick={() => toggle('voiceGuidance')} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><div style={{ fontWeight: 500, marginBottom: 2 }}>{t('Auto-save Answers')}</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Automatically save your responses')}</div></div>
                <Toggle on={settings.autoSave} onClick={() => toggle('autoSave')} />
              </div>
            </div>
          </div>

          {/* Account Actions */}
          <div className="glass-card-static">
            <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield size={18} /> {t('Account')}
            </h3>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary" onClick={() => { setShowPasswordModal(true); setPasswordStatus({ type: '', message: '' }); setPasswordForm({ current: '', newPass: '', confirm: '' }); }}>
                <Key size={16} /> {t('Change Password')}
              </button>
              <button className="btn btn-secondary" onClick={handleExportData} disabled={exporting}>
                <Download size={16} /> {exporting ? 'Exporting...' : t('Export Data')}
              </button>
              <button className="btn btn-danger"><Trash2 size={16} /> {t('Delete Account')}</button>
            </div>
          </div>
        </div>

        {/* Change Password Modal */}
        <AnimatePresence>
          {showPasswordModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 1000,
              }}
              onClick={() => setShowPasswordModal(false)}
            >
              <motion.div
                className="glass-card-accent"
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                style={{ width: '100%', maxWidth: 440, padding: '2rem' }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h2 className="heading-4">{t('Change Password')}</h2>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowPasswordModal(false)}>
                    <X size={18} />
                  </button>
                </div>

                {/* Status message */}
                {passwordStatus.message && (
                  <div style={{
                    padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem',
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    background: passwordStatus.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
                    border: `1px solid ${passwordStatus.type === 'error' ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`,
                  }}>
                    {passwordStatus.type === 'error' ? <AlertCircle size={16} color="#ef4444" /> : <CheckCircle size={16} color="#10b981" />}
                    <span style={{ fontSize: '0.85rem', color: passwordStatus.type === 'error' ? '#ef4444' : '#10b981' }}>
                      {passwordStatus.message}
                    </span>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {/* Current Password */}
                  <div className="input-group">
                    <label style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.4rem', display: 'block' }}>Current Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        className="input"
                        type={showPasswords.current ? 'text' : 'password'}
                        placeholder="Enter current password"
                        value={passwordForm.current}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, current: e.target.value }))}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
                      >
                        {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div className="input-group">
                    <label style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.4rem', display: 'block' }}>New Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        className="input"
                        type={showPasswords.newPass ? 'text' : 'password'}
                        placeholder="Enter new password (min 6 characters)"
                        value={passwordForm.newPass}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, newPass: e.target.value }))}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(prev => ({ ...prev, newPass: !prev.newPass }))}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
                      >
                        {showPasswords.newPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {passwordForm.newPass && (
                      <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: passwordForm.newPass.length >= 6 ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                        {passwordForm.newPass.length >= 6 ? '✓ Password length OK' : `✗ ${6 - passwordForm.newPass.length} more characters needed`}
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="input-group">
                    <label style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.4rem', display: 'block' }}>Confirm New Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        className="input"
                        type={showPasswords.confirm ? 'text' : 'password'}
                        placeholder="Re-enter new password"
                        value={passwordForm.confirm}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, confirm: e.target.value }))}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
                      >
                        {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {passwordForm.confirm && (
                      <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: passwordForm.newPass === passwordForm.confirm ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                        {passwordForm.newPass === passwordForm.confirm ? '✓ Passwords match' : '✗ Passwords do not match'}
                      </div>
                    )}
                  </div>

                  <button
                    className="btn btn-primary"
                    onClick={handleChangePassword}
                    disabled={changingPassword || !passwordForm.current || !passwordForm.newPass || !passwordForm.confirm}
                    style={{ marginTop: '0.5rem' }}
                  >
                    <Key size={16} /> {changingPassword ? 'Changing...' : t('Change Password')}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const Toggle = ({ on, onClick }) => (
  <button onClick={onClick} style={{ background: 'none', border: 'none', cursor: 'pointer', color: on ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
    {on ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
  </button>
);
