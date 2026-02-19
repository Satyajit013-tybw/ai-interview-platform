'use client';
import { useApp } from '@/lib/store';
import { useLanguage } from '@/lib/LanguageContext';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Mic, Brain, BarChart3, FileText, MessageCircle, Trophy, TrendingUp,
  Clock, Target, Flame, ArrowRight, Play, Calendar, Star, Zap, CheckCircle
} from 'lucide-react';

const quickActions = [
  { href: '/interview', icon: <Play size={22} />, label: 'Start Interview', desc: 'Begin a practice session', color: '#6366f1' },
  { href: '/ai-coach', icon: <MessageCircle size={22} />, label: 'AI Coach', desc: 'Chat with your coach', color: '#06b6d4' },
  { href: '/resume', icon: <FileText size={22} />, label: 'Upload Resume', desc: 'Get personalized questions', color: '#8b5cf6' },
  { href: '/questions', icon: <Brain size={22} />, label: 'Question Bank', desc: 'Browse 100+ questions', color: '#10b981' },
];

const dailyGoals = [
  { text: 'Complete 1 practice session', done: true, xp: 25 },
  { text: 'Answer 5 questions', done: false, xp: 30 },
  { text: 'Review 3 past answers', done: false, xp: 15 },
  { text: 'Chat with AI Coach', done: true, xp: 20 },
];

export default function DashboardPage() {
  const { state } = useApp();
  const { t } = useLanguage();
  const { user, sessions, categoryScores } = state;
  const completedGoals = dailyGoals.filter(g => g.done).length;

  return (
    <div>
      {/* Welcome Section */}
      <div className="page-header">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="page-title">
            {t('Welcome back')}, <span className="text-gradient">{user.name ? user.name.split(' ')[0] : 'there'}</span> 👋
          </h1>
          <p className="page-subtitle">{t('Ready to ace your next interview?')}</p>
        </motion.div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-4" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        {[
          { icon: <Target size={20} />, label: t('Avg Score'), value: `${user.avgScore || 0}%`, change: user.totalSessions > 0 ? t('Keep improving!') : t('Start practicing!'), positive: true, color: '#6366f1' },
          { icon: <Clock size={20} />, label: t('Sessions'), value: user.totalSessions || 0, change: user.totalSessions > 0 ? `${user.totalSessions} total` : t('No sessions yet'), positive: true, color: '#06b6d4' },
          { icon: <Flame size={20} />, label: t('Streak'), value: `${user.streak || 0} ${t('days')}`, change: user.streak > 0 ? t('Keep going!') : t('Start today!'), positive: true, color: '#f59e0b' },
          { icon: <Zap size={20} />, label: t('XP'), value: (user.xp || 0).toLocaleString(), change: `${t('Level')} ${user.level || 1}`, positive: true, color: '#10b981' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            className="glass-card stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${stat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color }}>
                {stat.icon}
              </div>
              <span className={`stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                <TrendingUp size={12} /> {stat.change}
              </span>
            </div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="section-header">
        <h2 className="heading-5">{t('Quick Actions')}</h2>
      </div>
      <div className="grid grid-4" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        {quickActions.map((action, i) => (
          <Link key={i} href={action.href} style={{ textDecoration: 'none' }}>
            <motion.div
              className="glass-card"
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <div style={{ width: 48, height: 48, borderRadius: 12, background: `${action.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: action.color, flexShrink: 0 }}>
                {action.icon}
              </div>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 2 }}>{t(action.label)}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t(action.desc)}</div>
              </div>
              <ArrowRight size={16} color="var(--text-muted)" style={{ marginLeft: 'auto' }} />
            </motion.div>
          </Link>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 380px', gap: 'var(--space-xl)' }}>
        {/* Recent Sessions */}
        <div>
          <div className="section-header">
            <h2 className="heading-5">{t('Recent Sessions')}</h2>
            <Link href="/analytics" className="btn btn-ghost btn-sm">{t('View All')} <ArrowRight size={14} /></Link>
          </div>
          <div className="glass-card-static" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('Date')}</th>
                    <th>{t('Type')}</th>
                    <th>{t('Questions')}</th>
                    <th>{t('Score')}</th>
                    <th>{t('Duration')}</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.length > 0 ? sessions.slice(0, 5).map(session => (
                    <tr key={session.id}>
                      <td>{session.date}</td>
                      <td><span className="badge badge-primary">{session.type}</span></td>
                      <td>{session.questions}</td>
                      <td>
                        <span style={{ fontWeight: 600, color: session.score >= 80 ? 'var(--accent-success)' : session.score >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)' }}>
                          {session.score}%
                        </span>
                      </td>
                      <td>{session.duration} min</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        {t('No sessions yet. Start a practice interview to see your results here!')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Category Scores */}
          <div style={{ marginTop: 'var(--space-xl)' }}>
            <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>{t('Category Performance')}</h2>
            <div className="glass-card-static" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {Object.entries(categoryScores).map(([cat, score]) => (
                <div key={cat}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.875rem' }}>
                    <span style={{ fontWeight: 500 }}>{cat}</span>
                    <span style={{ fontWeight: 600, color: score >= 80 ? 'var(--accent-success)' : score >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)' }}>{score}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${score}%`, background: score >= 80 ? 'var(--gradient-success)' : score >= 60 ? 'linear-gradient(90deg, #f59e0b, #f97316)' : 'var(--gradient-danger)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Daily Goals */}
          <div className="glass-card-accent" style={{ marginBottom: 'var(--space-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{t('Daily Goals')}</h3>
              <span className="badge badge-success">{completedGoals}/{dailyGoals.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {dailyGoals.map((goal, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', opacity: goal.done ? 0.6 : 1 }}>
                  <CheckCircle size={18} color={goal.done ? 'var(--accent-success)' : 'var(--text-muted)'} />
                  <span style={{ flex: 1, fontSize: '0.875rem', textDecoration: goal.done ? 'line-through' : 'none' }}>{t(goal.text) || goal.text}</span>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>+{goal.xp} XP</span>
                </div>
              ))}
            </div>
            <div className="progress-bar" style={{ marginTop: '1rem' }}>
              <div className="progress-fill" style={{ width: `${(completedGoals / dailyGoals.length) * 100}%` }} />
            </div>
          </div>

          {/* Upcoming Sessions */}
          <div className="glass-card-static" style={{ marginBottom: 'var(--space-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{t('Upcoming Sessions')}</h3>
              <Link href="/schedule" className="btn btn-ghost btn-sm"><Calendar size={14} /></Link>
            </div>
            {state.scheduledSessions.slice(0, 3).map(session => (
              <div key={session.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ width: 40, height: 40, borderRadius: 8, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                  <Calendar size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{session.type} Practice</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{session.date} at {session.time} · {session.duration}min</div>
                </div>
              </div>
            ))}
          </div>

          {/* Achievement Widget */}
          <div className="glass-card-static">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{t('Achievements')}</h3>
              <Link href="/achievements" className="btn btn-ghost btn-sm">{t('View All')}</Link>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800 }} className="text-gradient">{state.unlockedAchievements.length}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('Unlocked')}</div>
              <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
                <div className="progress-fill" style={{ width: `${(state.unlockedAchievements.length / 25) * 100}%` }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{state.unlockedAchievements.length}/25 achievements</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
