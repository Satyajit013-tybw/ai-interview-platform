'use client';
import { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, Target, Zap, ChevronRight, CheckCircle, BookOpen } from 'lucide-react';

export default function StudyPlanPage() {
    const { t } = useLanguage();
    const [formData, setFormData] = useState({
        role: '',
        hours: 5,
        areas: []
    });
    const [loading, setLoading] = useState(false);
    const [plan, setPlan] = useState(null);

    const focusAreas = ['Data Structures', 'System Design', 'Behavioral', 'Mock Interviews', 'Resume Review'];

    const toggleArea = (area) => {
        setFormData(prev => ({
            ...prev,
            areas: prev.areas.includes(area)
                ? prev.areas.filter(a => a !== area)
                : [...prev.areas, area]
        }));
    };

    const generatePlan = async () => {
        if (!formData.role) return;
        setLoading(true);
        try {
            const res = await fetch('/api/ai/study-plan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            setPlan(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">{t('Smart Study Plan')}</h1>
                <p className="page-subtitle">{t('AI-generated schedule tailored to your goals')}</p>
            </div>

            {!plan ? (
                <div className="glass-card" style={{ maxWidth: 600, margin: '0 auto' }}>
                    <h2 className="heading-3" style={{ marginBottom: '1.5rem' }}>Create Your Plan</h2>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label className="label">Target Role</label>
                        <input
                            className="input"
                            placeholder="e.g. Senior Frontend Engineer"
                            value={formData.role}
                            onChange={e => setFormData({ ...formData, role: e.target.value })}
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label className="label">Hours per Week: {formData.hours}</label>
                        <input
                            type="range"
                            min="1" max="40"
                            value={formData.hours}
                            onChange={e => setFormData({ ...formData, hours: parseInt(e.target.value) })}
                            style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
                        />
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label className="label">Focus Areas</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {focusAreas.map(area => (
                                <button
                                    key={area}
                                    className={`btn btn-sm ${formData.areas.includes(area) ? 'btn-primary' : 'btn-ghost'}`}
                                    style={{ border: '1px solid var(--border-color)' }}
                                    onClick={() => toggleArea(area)}
                                >
                                    {area}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={generatePlan}
                        disabled={loading || !formData.role}
                    >
                        {loading ? (
                            <span className="loading-dots"><span /><span /><span /></span>
                        ) : (
                            <>
                                <Zap size={18} /> Generate My Plan
                            </>
                        )}
                    </button>
                </div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h2 className="heading-3">Your 4-Week Roadmap</h2>
                        <button className="btn btn-ghost" onClick={() => setPlan(null)}>Create New</button>
                    </div>

                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
                        {plan.weeks?.map((week, i) => (
                            <motion.div
                                key={i}
                                className="glass-card-static"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                style={{ position: 'relative', overflow: 'hidden' }}
                            >
                                <div style={{
                                    position: 'absolute', top: 0, left: 0, bottom: 0, width: 6,
                                    background: `var(--gradient-primary)`
                                }} />

                                <div style={{ paddingLeft: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                        <span style={{ fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>
                                            Week {week.week}
                                        </span>
                                        <Clock size={16} className="text-secondary" />
                                    </div>

                                    <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1rem' }}>{week.focus}</h3>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                        {week.tasks.map((task, ti) => (
                                            <div key={ti} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                                                <div style={{ marginTop: 4 }}>
                                                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-secondary)' }} />
                                                </div>
                                                <span style={{ fontSize: '0.9rem', lineHeight: 1.5, color: 'var(--text-secondary)' }}>{task}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    );
}
