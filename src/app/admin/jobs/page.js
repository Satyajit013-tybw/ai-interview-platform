'use client';
import { useState, useEffect } from 'react';
import { Plus, Users, Eye, CheckCircle, Smartphone, Trash2 } from 'lucide-react';

export default function AdminJobsPage() {
    const [jobs, setJobs] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null); // For viewing candidates
    const [formData, setFormData] = useState({ companyName: '', roleTitle: '', description: '', questionSet: [] });
    const [allQuestions, setAllQuestions] = useState([]);

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        const res = await fetch('/api/admin/jobs');
        const data = await res.json();
        setJobs(data);
    };

    useEffect(() => {
        if (showModal) {
            fetchQuestions();
        }
    }, [showModal]);

    const fetchQuestions = async () => {
        const res = await fetch('/api/questions');
        const data = await res.json();
        setAllQuestions(data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const res = await fetch('/api/admin/jobs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        if (res.ok) {
            setShowModal(false);
            setFormData({ companyName: '', roleTitle: '', description: '', questionSet: [] });
            fetchJobs();
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this job post? This action cannot be undone.')) return;

        try {
            const res = await fetch(`/api/admin/jobs/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                fetchJobs();
            } else {
                alert('Failed to delete job');
            }
        } catch (error) {
            console.error('Error deleting job:', error);
            alert('Error deleting job');
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="heading-2">Recruitment Portal</h1>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={18} /> Post Job
                </button>
            </div>

            {/* Jobs List */}
            <div style={{ display: 'grid', gap: '1.5rem' }}>
                {jobs.map(job => (
                    <div key={job._id} className="glass-card" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{job.roleTitle}</h3>
                                <div style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{job.companyName}</div>
                                <span style={{
                                    padding: '0.25rem 0.75rem', borderRadius: 20, fontSize: '0.8rem',
                                    background: job.status === 'Open' ? '#10b98120' : '#text-muted',
                                    color: job.status === 'Open' ? '#10b981' : 'var(--text-muted)'
                                }}>
                                    {job.status}
                                </span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{job.candidates.length}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Candidates</div>
                            </div>
                        </div>

                        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => setSelectedJob(selectedJob?._id === job._id ? null : job)}
                            >
                                <Users size={16} /> View Candidates
                            </button>
                            <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDelete(job._id)}
                                title="Delete Job"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>

                        {/* Candidate List (Expandable) */}
                        {selectedJob?._id === job._id && (
                            <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                                <h4 style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>Candidate Leaderboard</h4>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                    <thead>
                                        <tr style={{ color: 'var(--text-secondary)', textAlign: 'left' }}>
                                            <th style={{ padding: '0.5rem' }}>Name</th>
                                            <th style={{ padding: '0.5rem' }}>Contact</th>
                                            <th style={{ padding: '0.5rem' }}>Score</th>
                                            <th style={{ padding: '0.5rem' }}>Cheat Attempts</th>
                                            <th style={{ padding: '0.5rem' }}>Submitted</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {job.candidates.sort((a, b) => b.score - a.score).map((cand, i) => (
                                            <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                <td style={{ padding: '0.5rem' }}>{cand.userId?.name || 'Unknown'}</td>
                                                <td style={{ padding: '0.5rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                        {cand.userId?.email}
                                                        {cand.userId?.contactNumber && (
                                                            <span title={cand.userId.contactNumber}><Smartphone size={14} /></span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '0.5rem' }}>
                                                    <span style={{ fontWeight: 600, color: cand.score >= 80 ? '#10b981' : 'inherit' }}>
                                                        {cand.score}%
                                                    </span>
                                                </td>
                                                <td style={{ padding: '0.5rem' }}>
                                                    {cand.cheatAttempts > 0 ? (
                                                        <span style={{ color: '#ef4444', fontWeight: 600 }}>{cand.cheatAttempts} ⚠️</span>
                                                    ) : (
                                                        <span style={{ color: '#10b981' }}><CheckCircle size={14} /> Clean</span>
                                                    )}
                                                </td>
                                                <td style={{ padding: '0.5rem', color: 'var(--text-secondary)' }}>
                                                    {new Date(cand.submittedAt).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        ))}
                                        {job.candidates.length === 0 && (
                                            <tr><td colSpan="5" style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No candidates yet</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {showModal && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="glass-card" style={{ width: 500, padding: '2rem' }}>
                        <h2 className="heading-3" style={{ marginBottom: '1.5rem' }}>Post New Job</h2>
                        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                            <input className="input" placeholder="Company Name" value={formData.companyName} onChange={e => setFormData({ ...formData, companyName: e.target.value })} required />
                            <input className="input" placeholder="Role Title" value={formData.roleTitle} onChange={e => setFormData({ ...formData, roleTitle: e.target.value })} required />
                            <textarea className="input textarea" placeholder="Job Description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required />

                            {/* Question Selection */}
                            <div>
                                <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>Select Questions ({formData.questionSet.length})</h4>
                                <div style={{ maxHeight: 200, overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0.5rem' }}>
                                    {allQuestions.map(q => (
                                        <label key={q._id} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                                            <input
                                                type="checkbox"
                                                checked={formData.questionSet.includes(q._id)}
                                                onChange={e => {
                                                    if (e.target.checked) setFormData({ ...formData, questionSet: [...formData.questionSet, q._id] });
                                                    else setFormData({ ...formData, questionSet: formData.questionSet.filter(id => id !== q._id) });
                                                }}
                                            />
                                            <span>{q.text} <span style={{ color: 'var(--text-muted)' }}>({q.difficulty})</span></span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Post Job</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
