'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingDown, AlertCircle, ArrowUp, Calendar, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function WeaknessTrackerPage() {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [weaknessStats, setWeaknessStats] = useState([]);
    const [recentImprovements, setRecentImprovements] = useState([]);

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            const res = await fetch('/api/sessions');
            const data = await res.json();
            if (data.success) {
                processWeaknesses(data.sessions);
                setSessions(data.sessions);
            }
        } catch (error) {
            console.error('Failed to fetch sessions', error);
        } finally {
            setLoading(false);
        }
    };

    const processWeaknesses = (sessionsData) => {
        const weaknessMap = {};
        const timeline = [];

        sessionsData.forEach(session => {
            if (!session.feedback) return;

            try {
                const feedback = JSON.parse(session.feedback);
                const improvements = feedback.improvements || [];

                // Aggregate weaknesses
                improvements.forEach(imp => {
                    // Simple normalization to group similar weaknesses could go here
                    // For now, using raw strings but ideally we'd use AI to categorize
                    const key = imp;
                    weaknessMap[key] = (weaknessMap[key] || 0) + 1;
                });

                // Add to timeline
                if (improvements.length > 0) {
                    timeline.push({
                        date: session.date,
                        improvements: improvements,
                        score: session.score,
                        type: session.type
                    });
                }
            } catch (e) {
                console.error('Error parsing feedback JSON', e);
            }
        });

        // Convert map to array and sort
        const stats = Object.entries(weaknessMap)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 8); // Top 8

        setWeaknessStats(stats);
        setRecentImprovements(timeline.slice(0, 10)); // Last 10 sessions
    };

    if (loading) {
        return <div className="p-8 text-center">Loading tracker data...</div>;
    }

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <div className="page-header" style={{ marginBottom: '2rem' }}>
                <h1 className="heading-2" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <TrendingDown className="text-accent-danger" /> Weakness Tracker
                </h1>
                <p className="text-secondary">AI-identified areas for improvement across your sessions.</p>
            </div>

            <div className="grid grid-2" style={{ gap: '2rem', marginBottom: '2rem' }}>
                {/* Top Weaknesses Chart */}
                <motion.div
                    className="glass-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h3 className="heading-4" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertCircle size={20} className="text-accent-warning" /> Recurring Weaknesses
                    </h3>

                    {weaknessStats.length > 0 ? (
                        <div style={{ height: 300, width: '100%' }}>
                            <ResponsiveContainer>
                                <BarChart data={weaknessStats} layout="vertical" margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-color)" />
                                    <XAxis type="number" hide />
                                    <YAxis
                                        dataKey="name"
                                        type="category"
                                        width={150}
                                        tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                                        interval={0}
                                    />
                                    <Tooltip
                                        contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                                        cursor={{ fill: 'var(--bg-elevated)' }}
                                    />
                                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                                        {weaknessStats.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={index < 3 ? 'var(--accent-danger)' : 'var(--accent-warning)'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="text-center text-secondary py-8">
                            No sufficient data yet. Complete more sessions!
                        </div>
                    )}
                </motion.div>

                {/* Actionable Insights / Tips */}
                <motion.div
                    className="glass-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <h3 className="heading-4" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ArrowUp size={20} className="text-accent-success" /> Recommended Actions
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {weaknessStats.slice(0, 3).map((weakness, i) => (
                            <div key={i} className="glass-card-static" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
                                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Focus on: {weakness.name}</div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                    Identified in {weakness.count} sessions. try practicing repeatedly in "Confidence Mode".
                                </div>
                            </div>
                        ))}
                        {weaknessStats.length === 0 && (
                            <p className="text-secondary">Insights will appear here once we identify patterns in your interviews.</p>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* History Timeline */}
            <h3 className="heading-4" style={{ marginBottom: '1.5rem' }}>Improvement History</h3>
            <div className="grid" style={{ gap: '1rem' }}>
                {recentImprovements.map((item, i) => (
                    <motion.div
                        key={i}
                        className="glass-card-static"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Calendar size={16} className="text-secondary" />
                                <span className="text-secondary" style={{ fontSize: '0.85rem' }}>{item.date}</span>
                                <span className="badge badge-secondary">{item.type}</span>
                            </div>
                            <div className={`badge ${item.score >= 80 ? 'badge-success' : item.score >= 60 ? 'badge-warning' : 'badge-danger'}`}>
                                Score: {item.score}%
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.5rem' }}>
                            {item.improvements.map((imp, j) => (
                                <div key={j} style={{ display: 'flex', alignItems: 'start', gap: '0.5rem', fontSize: '0.9rem' }}>
                                    <CheckCircle size={16} className="text-accent-danger" style={{ marginTop: 3, flexShrink: 0 }} />
                                    <span>{imp}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
