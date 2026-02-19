'use client';
import { useApp } from '@/lib/store';
import { useLanguage } from '@/lib/LanguageContext';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';
import {
    Calendar, Clock, TrendingUp, Play, Eye, Download, Filter, Search,
    ChevronDown, Star, Award, BarChart3, Video, Mic, FileText
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockHistory = [
    {
        id: 1,
        date: '2026-02-15',
        time: '10:30 AM',
        type: 'Behavioral',
        questions: 8,
        duration: 35,
        score: 87,
        feedback: 'Excellent',
        hasVideo: true,
        hasAudio: true,
        status: 'completed'
    },
    {
        id: 2,
        date: '2026-02-14',
        time: '2:15 PM',
        type: 'Technical',
        questions: 12,
        duration: 45,
        score: 92,
        feedback: 'Outstanding',
        hasVideo: true,
        hasAudio: true,
        status: 'completed'
    },
    {
        id: 3,
        date: '2026-02-13',
        time: '11:00 AM',
        type: 'System Design',
        questions: 5,
        duration: 60,
        score: 78,
        feedback: 'Good',
        hasVideo: false,
        hasAudio: true,
        status: 'completed'
    },
    {
        id: 4,
        date: '2026-02-12',
        time: '4:45 PM',
        type: 'Behavioral',
        questions: 10,
        duration: 40,
        score: 85,
        feedback: 'Very Good',
        hasVideo: true,
        hasAudio: true,
        status: 'completed'
    },
    {
        id: 5,
        date: '2026-02-11',
        time: '9:00 AM',
        type: 'Technical',
        questions: 15,
        duration: 50,
        score: 95,
        feedback: 'Exceptional',
        hasVideo: true,
        hasAudio: true,
        status: 'completed'
    },
];

const filterOptions = ['All Types', 'Behavioral', 'Technical', 'System Design', 'Case Study'];
const sortOptions = ['Most Recent', 'Highest Score', 'Longest Duration', 'Most Questions'];

export default function InterviewHistoryPage() {
    const { state } = useApp();
    const { t } = useLanguage();
    const [filterType, setFilterType] = useState('All Types');
    const [sortBy, setSortBy] = useState('Most Recent');
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    // Combine mock data with real session history if available
    const allHistory = [...(state?.sessions || []), ...mockHistory];

    const filteredHistory = allHistory.filter(interview => {
        const matchesType = filterType === 'All Types' || interview.type === filterType;
        const matchesSearch =
            interview.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (interview.date && interview.date.includes(searchQuery)) ||
            (interview.feedback && interview.feedback.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesType && matchesSearch;
    }).sort((a, b) => {
        if (sortBy === 'Most Recent') return new Date(b.date) - new Date(a.date);
        if (sortBy === 'Highest Score') return (b.score || 0) - (a.score || 0);
        if (sortBy === 'Longest Duration') return (b.duration || 0) - (a.duration || 0);
        if (sortBy === 'Most Questions') return (b.questions || 0) - (a.questions || 0);
        return 0;
    });

    const getScoreColor = (score) => {
        if (score >= 90) return 'var(--accent-success)';
        if (score >= 80) return 'var(--accent-info)';
        if (score >= 70) return 'var(--accent-warning)';
        return 'var(--accent-danger)';
    };

    const getScoreBadge = (score) => {
        if (score >= 90) return 'badge-success';
        if (score >= 80) return 'badge-info';
        if (score >= 70) return 'badge-warning';
        return 'badge-danger';
    };

    return (
        <div>
            {/* Page Header */}
            <div className="page-header">
                <h1 className="page-title">{t('Interview History')}</h1>
                <p className="page-subtitle">{t('Review your past interviews and track your progress over time')}</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-4" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
                {[
                    { icon: <Calendar size={20} />, label: 'Total Interviews', value: allHistory.length, color: '#6366f1' },
                    { icon: <TrendingUp size={20} />, label: 'Avg Score', value: allHistory.length > 0 ? `${Math.round(allHistory.reduce((acc, h) => acc + (h.score || 0), 0) / allHistory.length)}%` : '0%', color: '#10b981' },
                    { icon: <Clock size={20} />, label: 'Total Time', value: `${allHistory.reduce((acc, h) => acc + (h.duration || 0), 0)} min`, color: '#06b6d4' },
                    { icon: <Award size={20} />, label: 'Best Score', value: allHistory.length > 0 ? `${Math.max(...allHistory.map(h => h.score || 0))}%` : '0%', color: '#f59e0b' },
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
                        </div>
                        <div className="stat-value">{stat.value}</div>
                        <div className="stat-label">{stat.label}</div>
                    </motion.div>
                ))}
            </div>

            {/* Filters & Search */}
            <div className="glass-card-static" style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Search */}
                    <div className="search-bar" style={{ flex: '1 1 300px' }}>
                        <Search size={16} color="var(--text-muted)" />
                        <input
                            placeholder="Search interviews..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {/* Filter Dropdown */}
                    <div style={{ position: 'relative' }}>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setShowFilters(!showFilters)}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            <Filter size={16} />
                            {filterType}
                            <ChevronDown size={16} />
                        </button>
                        {showFilters && (
                            <div style={{
                                position: 'absolute', top: '100%', left: 0, marginTop: 8,
                                background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                                borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 10,
                                minWidth: 180, overflow: 'hidden'
                            }}>
                                {filterOptions.map((option, i) => (
                                    <button
                                        key={i}
                                        onClick={() => { setFilterType(option); setShowFilters(false); }}
                                        style={{
                                            width: '100%', padding: '0.75rem 1rem', background: filterType === option ? 'var(--bg-glass)' : 'transparent',
                                            border: 'none', textAlign: 'left', cursor: 'pointer', color: 'var(--text-primary)',
                                            fontSize: '0.875rem', transition: 'background 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.target.style.background = 'var(--bg-glass)'}
                                        onMouseLeave={(e) => e.target.style.background = filterType === option ? 'var(--bg-glass)' : 'transparent'}
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Sort */}
                    <select
                        className="input select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        style={{ width: 'auto', minWidth: 180 }}
                    >
                        {sortOptions.map((option, i) => (
                            <option key={i} value={option}>{option}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* History Table */}
            <div className="glass-card-static" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="table-wrapper" style={{ border: 'none' }}>
                    <table className="table">
                        <thead>
                            <tr>
                                <th>{t('Date & Time')}</th>
                                <th>{t('Type')}</th>
                                <th>{t('Questions')}</th>
                                <th>{t('Duration')}</th>
                                <th>{t('Score')}</th>
                                <th>{t('Feedback')}</th>
                                <th>{t('Media')}</th>
                                <th>{t('Actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredHistory.map((interview, i) => (
                                <motion.tr
                                    key={interview.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Calendar size={16} color="var(--text-muted)" />
                                            <div>
                                                <div style={{ fontWeight: 500 }}>{interview.date}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{interview.time}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="badge badge-primary">{interview.type}</span>
                                    </td>
                                    <td>{interview.questions}</td>
                                    <td>{interview.duration} min</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span style={{ fontWeight: 600, color: getScoreColor(interview.score) }}>
                                                {interview.score}%
                                            </span>
                                            <div className="progress-bar" style={{ width: 60, height: 4 }}>
                                                <div
                                                    className="progress-fill"
                                                    style={{ width: `${interview.score}%`, background: getScoreColor(interview.score) }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge ${getScoreBadge(interview.score)}`}>{interview.feedback}</span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                                            {interview.hasVideo && <Video size={16} color="var(--accent-primary)" />}
                                            {interview.hasAudio && <Mic size={16} color="var(--accent-secondary)" />}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <Link href={`/replay/${interview.id}`}>
                                                <button className="btn btn-ghost btn-sm" title="Replay Interview">
                                                    <Play size={14} />
                                                </button>
                                            </Link>
                                            <Link href={`/feedback/${interview.id}`}>
                                                <button className="btn btn-ghost btn-sm" title="View Feedback">
                                                    <FileText size={14} />
                                                </button>
                                            </Link>
                                            <button className="btn btn-ghost btn-sm" title="Download Report">
                                                <Download size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Performance Chart Placeholder */}
            <div style={{ marginTop: 'var(--space-2xl)' }}>
                <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>Performance Trend</h2>
                <div className="glass-card-accent" style={{ padding: '2rem', height: 400 }}>
                    {filteredHistory.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={[...filteredHistory].reverse()}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                <XAxis
                                    dataKey="date"
                                    stroke="var(--text-muted)"
                                    fontSize={12}
                                    tickFormatter={(val) => val.slice(5)} // Show MM-DD
                                />
                                <YAxis stroke="var(--text-muted)" fontSize={12} domain={[0, 100]} />
                                <Tooltip
                                    contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}
                                    itemStyle={{ color: 'var(--text-primary)' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="score"
                                    stroke="var(--accent-primary)"
                                    strokeWidth={3}
                                    dot={{ fill: 'var(--bg-primary)', stroke: 'var(--accent-primary)', strokeWidth: 2, r: 4 }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                            <BarChart3 size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
                            <p>Complete your first interview to see the trend graph!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
