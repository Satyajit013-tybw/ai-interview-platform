'use client';
import { useState, useEffect } from 'react';
import { Users, FileText, Briefcase, AlertTriangle, Activity, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Legend
} from 'recharts';

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/admin/stats')
            .then(res => res.json())
            .then(data => {
                setStats(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Failed to fetch stats', err);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <div className="loading-spinner"></div>
            </div>
        );
    }

    const statCards = [
        { label: 'Total Users', value: stats?.stats?.totalUsers || 0, icon: <Users size={24} />, color: 'var(--accent-primary)' },
        { label: 'Total Sessions', value: stats?.stats?.totalSessions || 0, icon: <Activity size={24} />, color: 'var(--accent-success)' },
        { label: 'Active Jobs', value: stats?.stats?.activeJobs || 0, icon: <Briefcase size={24} />, color: 'var(--accent-secondary)' },
        { label: 'Security Alerts', value: stats?.stats?.totalCheatAttempts || 0, icon: <AlertTriangle size={24} />, color: 'var(--accent-danger)' },
    ];

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 className="heading-3">Dashboard Overview</h1>
                <p className="text-secondary">Welcome back, Admin. Here's what's happening today.</p>
            </div>

            {/* Organization Info Card */}
            {stats?.organization && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card"
                    style={{
                        padding: '1.5rem',
                        marginBottom: '2rem',
                        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(15, 23, 42, 0.6) 100%)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '1.5rem'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                            <div style={{ padding: 8, background: 'rgba(239, 68, 68, 0.2)', borderRadius: 8 }}>
                                <Briefcase size={20} color="#f87171" />
                            </div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{stats.organization.name}</h2>
                            <span className="badge badge-primary">Organization Admin</span>
                        </div>
                        <p className="text-secondary" style={{ fontSize: '0.9rem' }}>Manage your organization's students and settings.</p>
                    </div>

                    <div style={{ display: 'flex', gap: '2rem' }}>
                        <div>
                            <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.25rem' }}>Student Join Code</p>
                            <div style={{ fontSize: '1.25rem', fontFamily: 'monospace', fontWeight: 700, letterSpacing: 1, color: 'white', background: 'rgba(0,0,0,0.3)', padding: '0.25rem 0.75rem', borderRadius: 4 }}>
                                {stats.organization.code}
                            </div>
                        </div>
                        <div>
                            <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.25rem' }}>Admin Invite Code</p>
                            <div style={{ fontSize: '1.25rem', fontFamily: 'monospace', fontWeight: 700, letterSpacing: 1, color: '#f87171', background: 'rgba(0,0,0,0.3)', padding: '0.25rem 0.75rem', borderRadius: 4 }}>
                                {stats.organization.adminCode}
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2.5rem'
            }}>
                {statCards.map((stat, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="card"
                        style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}
                    >
                        <div style={{
                            width: 50, height: 50, borderRadius: 'var(--radius-md)',
                            background: `color-mix(in srgb, ${stat.color} 15%, transparent)`,
                            color: stat.color,
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            {stat.icon}
                        </div>
                        <div>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{stat.label}</p>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>{stat.value}</h3>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Analytics Section */}
            <div style={{ marginBottom: '2.5rem' }}>
                <h2 className="heading-4" style={{ marginBottom: '1.5rem' }}>Platform Analytics</h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '1.5rem' }}>

                    {/* User Growth Chart */}
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>User Growth (30 Days)</h3>
                        <div style={{ height: 300, width: '100%' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats?.charts?.userGrowth || []}>
                                    <defs>
                                        <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                                    <XAxis
                                        dataKey="_id"
                                        stroke="var(--text-secondary)"
                                        fontSize={12}
                                        tickFormatter={(str) => new Date(str).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    />
                                    <YAxis stroke="var(--text-secondary)" fontSize={12} />
                                    <Tooltip
                                        contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                                    />
                                    <Area type="monotone" dataKey="count" stroke="var(--accent-primary)" fillOpacity={1} fill="url(#colorUsers)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Session Activity & Scores */}
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Session Activity</h3>
                        <div style={{ height: 300, width: '100%' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats?.charts?.sessionActivity || []}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                                    <XAxis
                                        dataKey="_id"
                                        stroke="var(--text-secondary)"
                                        fontSize={12}
                                        tickFormatter={(str) => new Date(str).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    />
                                    <YAxis yAxisId="left" stroke="var(--text-secondary)" fontSize={12} />
                                    <YAxis yAxisId="right" orientation="right" stroke="var(--text-secondary)" fontSize={12} />
                                    <Tooltip
                                        cursor={{ fill: 'var(--bg-secondary)' }}
                                        contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                                    />
                                    <Legend />
                                    <Bar yAxisId="left" dataKey="sessions" name="Sessions" fill="var(--accent-secondary)" radius={[4, 4, 0, 0]} />
                                    <Bar yAxisId="right" dataKey="avgScore" name="Avg Score" fill="var(--accent-success)" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Score Distribution */}
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Score Distribution</h3>
                        <div style={{ height: 300, width: '100%' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats?.charts?.scoreDistribution || []} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
                                    <XAxis type="number" stroke="var(--text-secondary)" fontSize={12} />
                                    <YAxis dataKey="range" type="category" stroke="var(--text-secondary)" fontSize={12} width={60} />
                                    <Tooltip
                                        cursor={{ fill: 'var(--bg-secondary)' }}
                                        contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                                    />
                                    <Bar dataKey="count" name="Sessions" fill="var(--accent-primary)" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>

                {/* Recent Activity */}
                <div className="card" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 className="heading-5" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Activity size={20} className="text-primary" />
                            Recent Activity
                        </h3>
                        <Link href="/admin/sessions" style={{ fontSize: '0.875rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            View All <ArrowUpRight size={16} />
                        </Link>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {stats?.recentActivity?.length > 0 ? (
                            stats.recentActivity.map((activity, i) => (
                                <div key={i} style={{
                                    padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                }}>
                                    <div>
                                        <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{activity.user}</p>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            {activity.action} • Score: {activity.score}%
                                        </p>
                                    </div>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        {new Date(activity.date).toLocaleDateString()}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-secondary">No recent activity found.</p>
                        )}
                    </div>
                </div>

                {/* Security Alerts */}
                <div className="card" style={{ padding: '1.5rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 className="heading-5" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-danger)' }}>
                            <AlertTriangle size={20} />
                            Security Alerts
                        </h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {stats?.securityAlerts?.length > 0 ? (
                            stats.securityAlerts.map((alert, i) => (
                                <div key={i} style={{
                                    padding: '1rem', background: 'rgba(239, 68, 68, 0.05)', borderRadius: 'var(--radius-md)',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                }}>
                                    <div>
                                        <p style={{ fontWeight: 600, color: 'var(--accent-danger)', marginBottom: '0.25rem' }}>
                                            {alert.user}
                                        </p>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            Detected {alert.cheats} cheat attempts in {alert.type}
                                        </p>
                                    </div>
                                    <Link href={`/admin/sessions/${alert.id}`} style={{
                                        fontSize: '0.75rem', padding: '0.25rem 0.75rem', borderRadius: '1rem',
                                        background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                        color: 'var(--text-primary)', textDecoration: 'none'
                                    }}>
                                        Review
                                    </Link>
                                </div>
                            ))
                        ) : (
                            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)' }}>
                                <p>No active security alerts.</p>
                                <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>Global system status is healthy.</p>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
