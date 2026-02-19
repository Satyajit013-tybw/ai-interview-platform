'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Building2 } from 'lucide-react';

export default function AdminCompaniesPage() {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '', industry: '', logo: '', culture: '',
        values: '', interviewStyle: '', rounds: '', tip: ''
    });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchCompanies();
    }, []);

    const fetchCompanies = async () => {
        const res = await fetch('/api/admin/companies');
        const data = await res.json();
        setCompanies(data);
        setLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            ...formData,
            values: formData.values.split(',').map(s => s.trim()),
            rounds: formData.rounds.split(',').map(s => s.trim()),
            tips: formData.tip ? [formData.tip] : [] // Simplifying for demo
        };

        const url = editingId ? `/api/admin/companies/${editingId}` : '/api/admin/companies';
        const method = editingId ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            setShowModal(false);
            setFormData({ name: '', industry: '', logo: '', culture: '', values: '', interviewStyle: '', rounds: '', tip: '' });
            setEditingId(null);
            fetchCompanies();
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure?')) return;
        await fetch(`/api/admin/companies/${id}`, { method: 'DELETE' });
        fetchCompanies();
    };

    const openEdit = (company) => {
        setFormData({
            name: company.name,
            industry: company.industry,
            logo: company.logo,
            culture: company.culture,
            values: company.values.join(', '),
            interviewStyle: company.interviewStyle,
            rounds: company.rounds.join(', '),
            tip: company.tips[0] || ''
        });
        setEditingId(company._id);
        setShowModal(true);
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="heading-2">Company Profiles</h1>
                <button className="btn btn-primary" onClick={() => { setEditingId(null); setShowModal(true); }}>
                    <Plus size={18} /> Add Company
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {companies.map(company => (
                    <div key={company._id} className="glass-card" style={{ padding: '1.5rem', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <div style={{ fontSize: '2rem' }}>{company.logo || '🏢'}</div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={() => openEdit(company)} className="btn btn-ghost btn-sm"><Edit2 size={16} /></button>
                                <button onClick={() => handleDelete(company._id)} className="btn btn-ghost btn-sm" style={{ color: '#ef4444' }}><Trash2 size={16} /></button>
                            </div>
                        </div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>{company.name}</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>{company.industry}</p>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            <strong>Culture:</strong> {company.culture.substring(0, 60)}...
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="glass-card" style={{ width: 600, padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h2 className="heading-3" style={{ marginBottom: '1.5rem' }}>{editingId ? 'Edit Company' : 'Add Company'}</h2>
                        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <input className="input" placeholder="Company Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                                <input className="input" placeholder="Industry" value={formData.industry} onChange={e => setFormData({ ...formData, industry: e.target.value })} required />
                            </div>
                            <input className="input" placeholder="Logo (Emoji or URL)" value={formData.logo} onChange={e => setFormData({ ...formData, logo: e.target.value })} />
                            <textarea className="input textarea" placeholder="Culture Description" value={formData.culture} onChange={e => setFormData({ ...formData, culture: e.target.value })} />
                            <textarea className="input textarea" placeholder="Values (comma separated)" value={formData.values} onChange={e => setFormData({ ...formData, values: e.target.value })} />
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Save Company</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
