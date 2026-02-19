'use client';
import { useState, useEffect, use } from 'react';
import { ArrowLeft, User, Calendar, Clock, Award, MessageSquare, Save, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function SessionDetailsPage({ params }) {
    // Unwrap params for Next.js 15+ compatibility if needed, though 14 uses it directly usually. 
    // But standardized way is `use(params)` in newer compiled versions or just props.
    // Let's assume standard prop access or React.use() if it's a promise.
    // In Next 15, params is a Promise. In 14, it's an object. 
    // To be safe and future proof, we can use `use()` if available or async/await pattern if it was a server component.
    // Since this is 'use client', params comes as a prop.

    // NOTE: In Next.js 15, params is an async prop. We should unwrap it.
    // However, for Next 14/15 compat in client components, it's safer to handle both or expect resolved.
    // Let's try simple access first, but wrapping in `use` from React if it's a promise.

    const { id } = use(params);

    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        if (!id) return;
        fetch(`/api/admin/sessions/${id}`)
            .then(res => res.json())
            .then(data => {
                setSession(data);
                setNotes(data.adminNotes || '');
                setLoading(false);
            })
            .catch(err => {
                console.error('Failed to fetch session', err);
                setLoading(false);
            });
    }, [id]);

    const handleSaveNotes = async () => {
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/sessions/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminNotes: notes }),
            });
            if (res.ok) {
                setSaved(true);
                setTimeout(() => setSaved(false), 2000);
            }
        } catch (error) {
            console.error('Failed to save notes', error);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="loading-spinner" style={{ margin: '3rem auto' }} />;
    }

    if (!session || session.error) {
        return (
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                <h2>Session not found</h2>
                <Link href="/admin/admin" className="btn btn-primary" style={{ marginTop: '1rem' }}>Back to Dashboard</Link>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            <Link href="/admin" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                <ArrowLeft size={18} /> Back to Dashboard
            </Link>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                <div>
                    <h1 className="heading-3" style={{ marginBottom: '0.5rem' }}>
                        {session.type} Interview
                        {session.isProctored && <span style={{
                            fontSize: '0.8rem', padding: '0.2rem 0.6rem', background: '#dc262620', color: '#dc2626',
                            borderRadius: '1rem', marginLeft: '0.75rem', border: '1px solid #dc262640', verticalAlign: 'middle'
                        }}>Proctored</span>}
                    </h1>
                    <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><User size={16} /> {session.userId?.name || 'Unknown User'}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Calendar size={16} /> {new Date(session.createdAt).toLocaleDateString()}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={16} /> {session.duration || 0} min</span>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, color: session.score >= 70 ? 'var(--accent-success)' : session.score >= 40 ? 'var(--accent-warning)' : 'var(--accent-danger)' }}>
                        {session.score}%
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Overall Score</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '2rem' }}>

                {/* Left Column: Transcript */}
                <div className="card" style={{ padding: '1.5rem' }}>
                    <h3 className="heading-5" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MessageSquare size={20} /> Transcript
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '600px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                        {session.transcript && session.transcript.length > 0 ? (
                            session.transcript.map((msg, i) => (
                                <div key={i} style={{
                                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                    maxWidth: '85%',
                                    padding: '1rem',
                                    borderRadius: '1rem',
                                    borderTopRightRadius: msg.role === 'user' ? 0 : '1rem',
                                    borderTopLeftRadius: msg.role !== 'user' ? 0 : '1rem',
                                    background: msg.role === 'user' ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                                    color: msg.role === 'user' ? '#fff' : 'var(--text-primary)'
                                }}>
                                    <p style={{ margin: 0, fontSize: '0.95rem' }}>{msg.content}</p>
                                </div>
                            ))
                        ) : (
                            <p className="text-secondary" style={{ fontStyle: 'italic', textAlign: 'center' }}>No transcript available for this session.</p>
                        )}
                    </div>
                </div>

                {/* Right Column: Feedback & Notes */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                    {/* Admin Notes */}
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <h3 className="heading-5" style={{ marginBottom: '1rem' }}>Admin Notes</h3>
                        <textarea
                            className="input"
                            rows={8}
                            placeholder="Add private notes about this candidate..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            style={{ resize: 'vertical', marginBottom: '1rem' }}
                        />
                        <button
                            className="btn btn-primary w-full"
                            onClick={handleSaveNotes}
                            disabled={saving}
                            style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
                        >
                            {saving ? 'Saving...' : saved ? <><CheckCircle size={18} /> Saved</> : <><Save size={18} /> Save Note</>}
                        </button>
                    </div>

                    {/* Meta Info */}
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <h3 className="heading-5" style={{ marginBottom: '1rem' }}>Session Details</h3>
                        <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Difficulty</span>
                                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{session.difficulty}</span>
                            </li>
                            <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Questions</span>
                                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{session.questions}</span>
                            </li>
                            <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Cheat Attempts</span>
                                <span style={{ color: session.cheatAttempts > 0 ? 'var(--accent-danger)' : 'var(--text-primary)', fontWeight: 500 }}>
                                    {session.cheatAttempts}
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

            </div>
        </div>
    );
}
