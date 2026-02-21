'use client';
import { useState, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { useLanguage } from '@/lib/LanguageContext';
import { motion } from 'framer-motion';
import { User, Mail, Briefcase, MapPin, Edit3, Save, Camera, Award, TrendingUp, Calendar, Target, Star, Clock, BookOpen } from 'lucide-react';

export default function ProfilePage() {
  const { state, dispatch } = useApp();
  const { user } = state;
  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    name: user.name || '',
    email: user.email || '',
    targetRole: user.targetRole || '',
    experience: user.experienceLevel || 'Mid-Level',
    bio: user.bio || '',
    location: user.location || '',
    linkedin: user.linkedin || '',
    github: user.github || '',
  });

  // Update form when user state changes (e.g., initial load)
  useEffect(() => {
    setForm({
      name: user.name || '',
      email: user.email || '',
      targetRole: user.targetRole || '',
      experience: user.experienceLevel || 'Mid-Level',
      bio: user.bio || '',
      location: user.location || '',
      linkedin: user.linkedin || '',
      github: user.github || '',
    });
  }, [user]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          targetRole: form.targetRole,
          experienceLevel: form.experience,
          bio: form.bio,
          location: form.location,
          linkedin: form.linkedin,
          github: form.github,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        dispatch({ type: 'UPDATE_USER', payload: data.user });
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Failed to save profile', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 500000) { // 500KB limit
      alert('Image size must be less than 500KB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result;

      // Optimistic update
      dispatch({ type: 'UPDATE_USER', payload: { ...user, profilePicture: base64String } });

      try {
        await fetch('/api/auth/me', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profilePicture: base64String }),
        });
      } catch (error) {
        console.error('Failed to upload image', error);
      }
    };
    reader.readAsDataURL(file);
  };

  const levelProgress = ((user.xp % 500) / 500) * 100;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Your Profile</h1>
        <p className="page-subtitle">Manage your account and track your journey</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '340px 1fr', gap: 'var(--space-xl)' }}>
        {/* Left - Profile Card */}
        <div>
          <div className="glass-card-accent" style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1rem' }}>
              <div className="avatar" style={{ width: 96, height: 96, fontSize: '2rem', background: 'var(--gradient-primary)', overflow: 'hidden' }}>
                {user.profilePicture ? (
                  <img src={user.profilePicture} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  user.name.split(' ').map(n => n[0]).join('')
                )}
              </div>
              <label style={{ position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: '50%', background: 'var(--accent-primary)', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Camera size={14} />
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
              </label>
            </div>
            <h2 style={{ fontWeight: 700, marginBottom: 4 }}>{user.name}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>{user.targetRole}</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <span className="badge badge-primary">Level {user.level}</span>
              <span className="badge badge-warning">🔥 {user.streak} day streak</span>
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                <span>Level {user.level}</span>
                <span>Level {user.level + 1}</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${levelProgress}%` }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{user.xp % 500} / 500 XP</div>
            </div>
          </div>

          {/* Stats */}
          <div className="glass-card-static">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem', fontSize: '0.95rem' }}>Statistics</h3>
            {[
              { icon: <Clock size={16} />, label: 'Member since', value: new Date(user.joinedDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) },
              { icon: <Target size={16} />, label: 'Avg Score', value: `${user.avgScore || 0}%` },
              { icon: <BookOpen size={16} />, label: 'Sessions', value: user.totalSessions },
              { icon: <Star size={16} />, label: 'XP Earned', value: user.xp.toLocaleString() },
              { icon: <Award size={16} />, label: 'Achievements', value: `${user.unlockedAchievements?.length || 0}/25` },
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: i < 4 ? '1px solid var(--border-color)' : 'none' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{s.icon} {s.label}</span>
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right - Edit Form */}
        <div>
          <div className="page-header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h1 className="page-title">{t('My Profile')}</h1>
                <p className="page-subtitle">{t('Manage your personal information')}</p>
              </div>
              <button
                className={`btn ${isEditing ? 'btn-success' : 'btn-primary'}`}
                onClick={isEditing ? handleSave : () => setIsEditing(true)}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : (isEditing ? <><Save size={18} /> {t('Save Changes')}</> : <><Edit3 size={18} /> {t('Edit Profile')}</>)}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
            <div className="input-group">
              <label>Full Name</label>
              <input className="input" value={form.name} disabled={!isEditing} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="input-group">
              <label>Email</label>
              <input className="input" value={form.email} disabled={true} style={{ opacity: 0.7 }} />
            </div>
            <div className="input-group">
              <label>Target Role</label>
              <input className="input" value={form.targetRole} disabled={!isEditing} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} />
            </div>
            <div className="input-group">
              <label>Experience Level</label>
              <select className="input select" value={form.experience} disabled={!isEditing} onChange={(e) => setForm({ ...form, experience: e.target.value })}>
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior">Senior</option>
                <option value="Lead">Lead</option>
                <option value="Executive">Executive</option>
              </select>
            </div>
            <div className="input-group">
              <label>Location</label>
              <input className="input" value={form.location} disabled={!isEditing} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="input-group">
              <label>LinkedIn</label>
              <input className="input" placeholder="linkedin.com/in/..." value={form.linkedin} disabled={!isEditing} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
            </div>
          </div>

          <div className="input-group" style={{ marginTop: 'var(--space-lg)' }}>
            <label>Bio</label>
            <textarea className="input textarea" style={{ minHeight: 80 }} value={form.bio} disabled={!isEditing} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>
        </div>

        {/* Recent Achievements on Profile */}
        <div className="glass-card-static" style={{ marginTop: 'var(--space-lg)' }}>
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>Recent Achievements</h3>
          <div className="grid grid-3" style={{ gap: 'var(--space-md)' }}>
            {[
              { icon: '🎯', title: 'First Session', desc: 'Completed first interview' },
              { icon: '🔥', title: 'Streak Starter', desc: '3 day streak' },
              { icon: '⭐', title: 'Rising Star', desc: 'Scored 80%+' },
            ].map((a, i) => (
              <div key={i} style={{ padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{a.icon}</div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{a.title}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
