'use client';
import { useLanguage } from '@/lib/LanguageContext';
import { motion } from 'framer-motion';
import { Crown, Medal, TrendingUp, Star, Flame, Target, Award, ChevronUp, ChevronDown } from 'lucide-react';

const mockLeaderboard = [
  { rank: 1, name: 'Sarah K.', score: 94, sessions: 48, streak: 22, xp: 4580, level: 12, change: 0 },
  { rank: 2, name: 'Alex M.', score: 91, sessions: 42, streak: 18, xp: 4120, level: 11, change: 1 },
  { rank: 3, name: 'Priya S.', score: 89, sessions: 39, streak: 15, xp: 3870, level: 10, change: -1 },
  { rank: 4, name: 'James L.', score: 87, sessions: 35, streak: 12, xp: 3450, level: 9, change: 2 },
  { rank: 5, name: 'You', score: 85, sessions: 28, streak: 7, xp: 2890, level: 8, change: 0, isUser: true },
  { rank: 6, name: 'Mia W.', score: 84, sessions: 32, streak: 9, xp: 2780, level: 8, change: -2 },
  { rank: 7, name: 'Ryan T.', score: 82, sessions: 27, streak: 5, xp: 2650, level: 7, change: 1 },
  { rank: 8, name: 'Emily R.', score: 80, sessions: 25, streak: 4, xp: 2410, level: 7, change: -1 },
  { rank: 9, name: 'David C.', score: 78, sessions: 22, streak: 3, xp: 2180, level: 6, change: 0 },
  { rank: 10, name: 'Lisa N.', score: 76, sessions: 20, streak: 2, xp: 1950, level: 6, change: 3 },
];

const RankIcon = ({ rank }) => {
  if (rank === 1) return <Crown size={20} color="#f59e0b" />;
  if (rank === 2) return <Medal size={20} color="#94a3b8" />;
  if (rank === 3) return <Medal size={20} color="#b45309" />;
  return <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>{rank}</span>;
};

export default function LeaderboardPage() {
  const { t } = useLanguage();
  const timeframe = 'weekly';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('Leaderboard')}</h1>
        <p className="page-subtitle">{t('Top Candidates')}</p>
      </div>

      {/* Top 3 Podium */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)', alignItems: 'flex-end' }}>
        {[mockLeaderboard[1], mockLeaderboard[0], mockLeaderboard[2]].map((user, i) => {
          const heights = [180, 220, 150];
          const colors = ['#94a3b8', '#f59e0b', '#b45309'];
          return (
            <motion.div
              key={i}
              className="glass-card"
              style={{ width: 200, textAlign: 'center', height: heights[i], display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
            >
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: `${colors[i]}20`, border: `2px solid ${colors[i]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.2rem', margin: '0 auto 0.75rem' }}>
                {user.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{user.name}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: colors[i], marginBottom: 4 }}>{user.score}%</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Level {user.level} · {user.xp} XP</div>
              <div style={{ fontSize: '1.5rem', marginTop: '0.5rem' }}>{i === 1 ? '🥇' : i === 0 ? '🥈' : '🥉'}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Full Table */}
      <div className="glass-card-static" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrapper" style={{ border: 'none' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 60 }}>{t('Rank')}</th>
                <th>{t('User')}</th>
                <th>{t('Score')}</th>
                <th>{t('Sessions')}</th>
                <th>{t('Streak')}</th>
                <th>XP</th>
                <th>{t('Level')}</th>
                <th style={{ width: 60 }}>{t('Change')}</th>
              </tr>
            </thead>
            <tbody>
              {mockLeaderboard.map((user, i) => (
                <tr key={i} style={{ background: user.isUser ? 'rgba(99,102,241,0.08)' : undefined, fontWeight: user.isUser ? 600 : 400 }}>
                  <td style={{ textAlign: 'center' }}><RankIcon rank={user.rank} /></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="avatar avatar-sm">{user.name.split(' ').map(n => n[0]).join('')}</div>
                      <span>{user.name}</span>
                      {user.isUser && <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>You</span>}
                    </div>
                  </td>
                  <td><span style={{ fontWeight: 600, color: user.score >= 90 ? 'var(--accent-success)' : user.score >= 80 ? 'var(--accent-primary)' : 'var(--accent-warning)' }}>{user.score}%</span></td>
                  <td>{user.sessions}</td>
                  <td><span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>🔥 {user.streak}</span></td>
                  <td>{user.xp.toLocaleString()}</td>
                  <td>Lv.{user.level}</td>
                  <td>
                    {user.change > 0 && <span style={{ color: 'var(--accent-success)', display: 'flex', alignItems: 'center', gap: 2 }}><ChevronUp size={14} />{user.change}</span>}
                    {user.change < 0 && <span style={{ color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', gap: 2 }}><ChevronDown size={14} />{Math.abs(user.change)}</span>}
                    {user.change === 0 && <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
