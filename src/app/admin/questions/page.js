'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Filter } from 'lucide-react';

export default function AdminQuestionsPage() {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        text: '', answer: '', category: 'Behavioral', difficulty: 'Medium', industry: 'General', role: 'Any'
    });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        const res = await fetch('/api/questions');
        const data = await res.json();
        setQuestions(data);
        setLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const url = editingId ? `/api/questions/${editingId}` : '/api/questions';
        const method = editingId ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        if (res.ok) {
            setShowModal(false);
            setFormData({ text: '', answer: '', category: 'Behavioral', difficulty: 'Medium', industry: 'General', role: 'Any' });
            setEditingId(null);
            fetchQuestions();
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure?')) return;
        await fetch(`/api/questions/${id}`, { method: 'DELETE' });
        fetchQuestions();
    };

    const openEdit = (q) => {
        setFormData({
            text: q.text,
            answer: q.answer,
            category: q.category,
            difficulty: q.difficulty,
            industry: q.industry,
            role: q.role
        });
        setEditingId(q._id);
        setShowModal(true);
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="heading-2">Question Bank</h1>
                <button className="btn btn-primary" onClick={() => { setEditingId(null); setShowModal(true); }}>
                    <Plus size={18} /> Add Question
                </button>
            </div>

            <div className="glass-card" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                            <th style={{ padding: '1rem', width: '40%' }}>Question</th>
                            <th style={{ padding: '1rem' }}>Category</th>
                            <th style={{ padding: '1rem' }}>Difficulty</th>
                            <th style={{ padding: '1rem' }}>Industry</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {questions.map(q => (
                            <tr key={q._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '1rem' }}>{q.text.substring(0, 60)}...</td>
                                <td style={{ padding: '1rem' }}>{q.category}</td>
                                <td style={{ padding: '1rem' }}>{q.difficulty}</td>
                                <td style={{ padding: '1rem' }}>{q.industry}</td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => openEdit(q)} className="btn btn-ghost btn-sm"><Edit2 size={16} /></button>
                                        <button onClick={() => handleDelete(q._id)} className="btn btn-ghost btn-sm" style={{ color: '#ef4444' }}><Trash2 size={16} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="glass-card" style={{ width: 600, padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h2 className="heading-3" style={{ marginBottom: '1.5rem' }}>{editingId ? 'Edit Question' : 'Add Question'}</h2>
                        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                            <textarea className="input textarea" placeholder="Question Text" value={formData.text} onChange={e => setFormData({ ...formData, text: e.target.value })} required />
                            <textarea className="input textarea" placeholder="Sample Answer / Guidance" value={formData.answer} onChange={e => setFormData({ ...formData, answer: e.target.value })} required />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <select className="input" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                    <option>Behavioral</option><option>Technical</option><option>Situational</option><option>HR</option>
                                </select>
                                <select className="input" value={formData.difficulty} onChange={e => setFormData({ ...formData, difficulty: e.target.value })}>
                                    <option>Easy</option><option>Medium</option><option>Hard</option>
                                </select>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <input className="input" placeholder="Industry" value={formData.industry} onChange={e => setFormData({ ...formData, industry: e.target.value })} />
                                <input className="input" placeholder="Role (e.g. Software Engineer)" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Save Question</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
