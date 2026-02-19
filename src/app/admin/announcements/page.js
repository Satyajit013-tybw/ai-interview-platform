'use client';
import { useState, useEffect } from 'react';
import { Megaphone, Trash2, Plus, Calendar, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AnnouncementsPage() {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formVisible, setFormVisible] = useState(false);

    // Form State
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [type, setType] = useState('info');
    const [expiresAt, setExpiresAt] = useState('');

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            const res = await fetch('/api/admin/announcements');
            const data = await res.json();
            setAnnouncements(data);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch announcements', error);
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/admin/announcements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, message, type, expiresAt: expiresAt || null }),
            });
            if (res.ok) {
                setFormVisible(false);
                setTitle(''); setMessage(''); setType('info'); setExpiresAt('');
                fetchAnnouncements();
            }
        } catch (error) {
            console.error('Failed to create announcement', error);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this announcement?')) return;
        try {
            const res = await fetch(`/api/admin/announcements/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setAnnouncements(prev => prev.filter(a => a._id !== id));
            }
        } catch (error) {
            console.error('Failed to delete announcement', error);
        }
    };

    return (
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="heading-3">Announcements</h1>
                <button
                    className="btn btn-primary"
                    onClick={() => setFormVisible(!formVisible)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <Plus size={18} /> New Announcement
                </button>
            </div>

            <AnimatePresence>
                {formVisible && (
                    <motion.form
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleCreate}
                        className="card"
                        style={{ padding: '1.5rem', marginBottom: '2rem', overflow: 'hidden' }}
                    >
                        <h3 className="heading-5" style={{ marginBottom: '1rem' }}>Create New Announcement</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="input-group">
                                <label>Title</label>
                                <input className="input" value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g., System Maintenance" />
                            </div>
                            <div className="input-group">
                                <label>Message</label>
                                <textarea className="input" value={message} onChange={e => setMessage(e.target.value)} required rows={3} placeholder="Details about the announcement..." />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="input-group">
                                    <label>Type</label>
                                    <select className="input" value={type} onChange={e => setType(e.target.value)}>
                                        <option value="info">Info (Blue)</option>
                                        <option value="success">Success (Green)</option>
                                        <option value="warning">Warning (Yellow)</option>
                                        <option value="urgent">Urgent (Red)</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Expires At (Optional)</label>
                                    <input type="date" className="input" value={expiresAt} onChange={e => setExpiresAt(e.target.value)} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setFormVisible(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Post Announcement</button>
                            </div>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {loading ? <p>Loading...</p> : announcements.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                        <Megaphone size={32} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <p>No announcements yet.</p>
                    </div>
                ) : (
                    announcements.map(announcement => (
                        <motion.div
                            key={announcement._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="card"
                            style={{
                                padding: '1.5rem',
                                borderLeft: `4px solid ${announcement.type === 'urgent' ? 'var(--accent-danger)' :
                                        announcement.type === 'warning' ? 'var(--accent-warning)' :
                                            announcement.type === 'success' ? 'var(--accent-success)' :
                                                'var(--accent-primary)'
                                    }`
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>{announcement.title}</h3>
                                        <span style={{
                                            fontSize: '0.75rem', padding: '0.1rem 0.5rem', borderRadius: '1rem',
                                            background: 'var(--bg-secondary)', color: 'var(--text-secondary)', textTransform: 'capitalize'
                                        }}>
                                            {announcement.type}
                                        </span>
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', whiteSpace: 'pre-wrap' }}>{announcement.message}</p>
                                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                            Posted: {new Date(announcement.createdAt).toLocaleDateString()}
                                        </span>
                                        {announcement.expiresAt && (
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                <Calendar size={12} /> Expires: {new Date(announcement.expiresAt).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(announcement._id)}
                                    className="btn btn-ghost btn-sm"
                                    style={{ color: 'var(--accent-danger)' }}
                                    title="Delete Announcement"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}
