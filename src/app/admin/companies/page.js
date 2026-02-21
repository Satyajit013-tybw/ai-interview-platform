'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Save, X, Building2, Briefcase } from 'lucide-react';

export default function AdminCompaniesPage() {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(null); // ID of company being edited
    const [newCompany, setNewCompany] = useState({ name: '', industry: '', logo: '' });

    // Job/Role Management State
    const [selectedCompanyId, setSelectedCompanyId] = useState(null);
    const [companyJobs, setCompanyJobs] = useState([]);
    const [newJob, setNewJob] = useState({ roleTitle: '', description: '' });

    useEffect(() => {
        fetchCompanies();
    }, []);

    useEffect(() => {
        if (selectedCompanyId) {
            fetchJobs(selectedCompanyId);
            const company = companies.find(c => c._id === selectedCompanyId);
            if (company) {
                setEditingDetails({
                    culture: company.culture || '',
                    interviewStyle: company.interviewStyle || '',
                    tips: company.tips || [],
                    rounds: company.rounds || []
                });
            }
        }
    }, [selectedCompanyId, companies]);

    const [editingDetails, setEditingDetails] = useState({
        culture: '',
        interviewStyle: '',
        tips: [],
        rounds: []
    });

    const handleUpdateDetails = async () => {
        if (!selectedCompanyId) return;
        try {
            const res = await fetch(`/api/admin/companies/${selectedCompanyId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editingDetails)
            });
            if (res.ok) {
                alert('Company details updated successfully');
                fetchCompanies();
            } else {
                alert('Failed to update details');
            }
        } catch (error) {
            console.error('Update failed', error);
        }
    };

    const handleArrayChange = (field, index, value) => {
        const newArray = [...editingDetails[field]];
        newArray[index] = value;
        setEditingDetails({ ...editingDetails, [field]: newArray });
    };

    const handleAddArrayItem = (field) => {
        setEditingDetails({ ...editingDetails, [field]: [...editingDetails[field], ''] });
    };

    const handleRemoveArrayItem = (field, index) => {
        const newArray = editingDetails[field].filter((_, i) => i !== index);
        setEditingDetails({ ...editingDetails, [field]: newArray });
    };

    const fetchCompanies = async () => {
        try {
            const res = await fetch('/api/admin/companies', { cache: 'no-store' });
            const data = await res.json();
            if (data.success) setCompanies(data.companies);
        } catch (error) {
            console.error('Failed to fetch companies', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchJobs = async (companyId) => {
        try {
            const res = await fetch(`/api/admin/jobs?companyId=${companyId}`, { cache: 'no-store' });
            const data = await res.json();
            if (data.success) setCompanyJobs(data.jobs);
        } catch (error) {
            console.error('Failed to fetch jobs', error);
        }
    };

    const handleCreateCompany = async () => {
        if (!newCompany.name) return alert('Name is required');
        try {
            const res = await fetch('/api/admin/companies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newCompany),
            });
            if (res.ok) {
                setNewCompany({ name: '', industry: '', logo: '' });
                fetchCompanies();
            } else {
                alert('Failed to create company');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteCompany = async (id) => {
        if (!confirm('Are you sure? This will delete all associated simulations.')) return;
        try {
            const res = await fetch(`/api/admin/companies/${id}`, { method: 'DELETE' });
            if (res.ok) fetchCompanies();
        } catch (error) {
            console.error(error);
        }
    };

    const [newQuestion, setNewQuestion] = useState({ question: '', answer: '' });

    const handleCreateJob = async () => {
        if (!newJob.roleTitle || !selectedCompanyId) return;
        const company = companies.find(c => c._id === selectedCompanyId);
        try {
            const res = await fetch('/api/admin/jobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newJob,
                    companyId: selectedCompanyId,
                    companyName: company.name, // Legacy support
                })
            });
            if (res.ok) {
                setNewJob({ roleTitle: '', description: '' });
                fetchJobs(selectedCompanyId);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleAddQuestion = async () => {
        if (!newQuestion.question || !selectedCompanyId) return;
        const company = companies.find(c => c._id === selectedCompanyId);
        const updatedQuestions = [...(company.commonQuestions || []), newQuestion];

        try {
            const res = await fetch(`/api/admin/companies/${selectedCompanyId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ commonQuestions: updatedQuestions })
            });
            if (res.ok) {
                setNewQuestion({ question: '', answer: '' });
                fetchCompanies(); // Refresh data
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteQuestion = async (index) => {
        if (!selectedCompanyId) return;
        const company = companies.find(c => c._id === selectedCompanyId);
        const updatedQuestions = company.commonQuestions.filter((_, i) => i !== index);

        try {
            const res = await fetch(`/api/admin/companies/${selectedCompanyId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ commonQuestions: updatedQuestions })
            });
            if (res.ok) {
                fetchCompanies(); // Refresh data
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h1 className="heading-2" style={{ marginBottom: '2rem' }}>Company Simulator Manager</h1>

            <div className="grid grid-2" style={{ gap: '2rem' }}>
                {/* Company List */}
                <div>
                    <div className="glass-card" style={{ marginBottom: '2rem' }}>
                        <h3 className="heading-4" style={{ marginBottom: '1rem' }}>Add New Company</h3>
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                            <input
                                className="search-bar"
                                placeholder="Company Name"
                                value={newCompany.name}
                                onChange={e => setNewCompany({ ...newCompany, name: e.target.value })}
                            />
                            <input
                                className="search-bar"
                                placeholder="Industry"
                                value={newCompany.industry}
                                onChange={e => setNewCompany({ ...newCompany, industry: e.target.value })}
                            />
                        </div>
                        <input
                            className="search-bar"
                            placeholder="Logo (Emoji or URL)"
                            value={newCompany.logo}
                            onChange={e => setNewCompany({ ...newCompany, logo: e.target.value })}
                            style={{ marginBottom: '1rem', width: '100%' }}
                        />
                        <button className="btn btn-primary" onClick={handleCreateCompany} style={{ width: '100%' }}>
                            <Plus size={18} /> Create Company
                        </button>
                    </div>

                    <h3 className="heading-4" style={{ marginBottom: '1rem' }}>Existing Companies</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {companies.map(company => (
                            <div
                                key={company._id}
                                className={`glass-card-static ${selectedCompanyId === company._id ? 'active-card' : ''}`}
                                style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    cursor: 'pointer',
                                    border: selectedCompanyId === company._id ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)'
                                }}
                                onClick={() => setSelectedCompanyId(company._id)}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <span style={{ fontSize: '1.5rem' }}>{company.logo || '🏢'}</span>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{company.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{company.industry}</div>
                                    </div>
                                </div>
                                <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); handleDeleteCompany(company._id); }}>
                                    <Trash2 size={16} color="var(--accent-danger)" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Job Roles / Simulator Config */}
                <div>
                    {selectedCompanyId ? (
                        <>
                            {/* Company Details Editor */}
                            <div className="glass-card" style={{ marginBottom: '2rem', border: '1px solid var(--accent-primary)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h3 className="heading-4">Edit Company Details</h3>
                                    <button className="btn btn-primary btn-sm" onClick={handleUpdateDetails}>
                                        <Save size={16} /> Save Changes
                                    </button>
                                </div>

                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Culture & Values (Overview)</label>
                                    <textarea
                                        className="search-bar"
                                        style={{ width: '100%', minHeight: '80px' }}
                                        value={editingDetails.culture}
                                        onChange={e => setEditingDetails({ ...editingDetails, culture: e.target.value })}
                                        placeholder="Describe company culture..."
                                    />
                                </div>

                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Interview Style</label>
                                    <textarea
                                        className="search-bar"
                                        style={{ width: '100%', minHeight: '80px' }}
                                        value={editingDetails.interviewStyle}
                                        onChange={e => setEditingDetails({ ...editingDetails, interviewStyle: e.target.value })}
                                        placeholder="Describe interview style..."
                                    />
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                    {/* Tips Management */}
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Interview Tips</label>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            {editingDetails.tips.map((tip, i) => (
                                                <div key={i} style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <input
                                                        className="search-bar"
                                                        value={tip}
                                                        onChange={e => handleArrayChange('tips', i, e.target.value)}
                                                        style={{ flex: 1 }}
                                                        placeholder={`Tip #${i + 1}`}
                                                    />
                                                    <button className="btn btn-ghost btn-sm" onClick={() => handleRemoveArrayItem('tips', i)}>
                                                        <Trash2 size={14} color="var(--accent-danger)" />
                                                    </button>
                                                </div>
                                            ))}
                                            <button className="btn btn-ghost btn-sm" onClick={() => handleAddArrayItem('tips')}>
                                                <Plus size={14} /> Add Tip
                                            </button>
                                        </div>
                                    </div>

                                    {/* Rounds Management */}
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Interview Rounds (Format)</label>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            {editingDetails.rounds.map((round, i) => (
                                                <div key={i} style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <input
                                                        className="search-bar"
                                                        value={round}
                                                        onChange={e => handleArrayChange('rounds', i, e.target.value)}
                                                        style={{ flex: 1 }}
                                                        placeholder={`Round #${i + 1}`}
                                                    />
                                                    <button className="btn btn-ghost btn-sm" onClick={() => handleRemoveArrayItem('rounds', i)}>
                                                        <Trash2 size={14} color="var(--accent-danger)" />
                                                    </button>
                                                </div>
                                            ))}
                                            <button className="btn btn-ghost btn-sm" onClick={() => handleAddArrayItem('rounds')}>
                                                <Plus size={14} /> Add Round
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                                    <button className="btn btn-primary" onClick={handleUpdateDetails}>
                                        <Save size={16} /> Save Changes
                                    </button>
                                </div>
                            </div>

                            <div className="glass-card" style={{ marginBottom: '2rem' }}>
                                <h3 className="heading-4" style={{ marginBottom: '1rem' }}>Add Simulation (Job Role)</h3>
                                <input
                                    className="search-bar"
                                    placeholder="Role Title (e.g. Frontend Engineer)"
                                    value={newJob.roleTitle}
                                    onChange={e => setNewJob({ ...newJob, roleTitle: e.target.value })}
                                    style={{ marginBottom: '0.5rem', width: '100%' }}
                                />
                                <textarea
                                    className="search-bar"
                                    placeholder="Role Description"
                                    value={newJob.description}
                                    onChange={e => setNewJob({ ...newJob, description: e.target.value })}
                                    style={{ marginBottom: '1rem', width: '100%', minHeight: '80px' }}
                                />
                                <button className="btn btn-primary" onClick={handleCreateJob} style={{ width: '100%' }}>
                                    <Plus size={18} /> Add Simulation Role
                                </button>
                            </div>

                            <h3 className="heading-4" style={{ marginBottom: '1rem' }}>Simulations for Selected Company</h3>
                            {companyJobs.length === 0 ? (
                                <p className="text-secondary">No simulations created yet.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {companyJobs.map(job => (
                                        <div key={job._id} className="glass-card-static">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ fontWeight: 600 }}>{job.roleTitle}</div>
                                                <span className="badge badge-info">{job.status}</span>
                                            </div>
                                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                                {job.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Question Management */}
                            <div style={{ marginTop: '3rem', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }}>
                                <h3 className="heading-4" style={{ marginBottom: '1rem' }}>Manage Interview Questions</h3>

                                <div className="glass-card" style={{ marginBottom: '2rem' }}>
                                    <h4 className="heading-5" style={{ marginBottom: '1rem' }}>Add New Question</h4>
                                    <textarea
                                        className="search-bar"
                                        placeholder="Question Text"
                                        value={newQuestion.question}
                                        onChange={e => setNewQuestion({ ...newQuestion, question: e.target.value })}
                                        style={{ marginBottom: '0.5rem', width: '100%', minHeight: '60px' }}
                                    />
                                    <textarea
                                        className="search-bar"
                                        placeholder="Suggested Answer (Optional)"
                                        value={newQuestion.answer}
                                        onChange={e => setNewQuestion({ ...newQuestion, answer: e.target.value })}
                                        style={{ marginBottom: '1rem', width: '100%', minHeight: '80px' }}
                                    />
                                    <button className="btn btn-primary" onClick={handleAddQuestion} style={{ width: '100%' }}>
                                        <Plus size={18} /> Add Question
                                    </button>
                                </div>

                                <h4 className="heading-5" style={{ marginBottom: '1rem' }}>Existing Questions</h4>
                                {(() => {
                                    const company = companies.find(c => c._id === selectedCompanyId);
                                    if (!company?.commonQuestions || company.commonQuestions.length === 0) {
                                        return <p className="text-secondary">No questions added yet.</p>;
                                    }
                                    return (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                            {company.commonQuestions.map((q, i) => (
                                                <div key={i} className="glass-card-static">
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                        <div style={{ fontWeight: 600, flex: 1, marginRight: '1rem' }}>{q.question}</div>
                                                        <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteQuestion(i)}>
                                                            <Trash2 size={16} color="var(--accent-danger)" />
                                                        </button>
                                                    </div>
                                                    {q.answer && (
                                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                                                            {q.answer}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })()}
                            </div>
                        </>
                    ) : (
                        <div className="glass-card-static" style={{ textAlign: 'center', padding: '4rem' }}>
                            <Building2 size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
                            <p className="text-secondary">Select a company to manage its simulations.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
