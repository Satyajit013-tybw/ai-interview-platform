'use client';
import { useState, useEffect } from 'react';
import { Search, MoreVertical, Shield, ShieldOff, Ban, Trash2, CheckSquare, Square } from 'lucide-react';

export default function AdminUsersPage() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedUsers, setSelectedUsers] = useState([]);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await fetch('/api/admin/users');
            const data = await res.json();
            setUsers(data);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch users', error);
            setLoading(false);
        }
    };

    const updateUserRole = async (userId, newRole) => {
        try {
            const res = await fetch('/api/admin/users', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, action: 'changeRole', value: newRole }),
            });
            if (res.ok) fetchUsers();
        } catch (error) {
            console.error('Failed to update role', error);
        }
    };

    const toggleSelectUser = (userId) => {
        setSelectedUsers(prev =>
            prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
        );
    };

    const toggleSelectAll = () => {
        if (selectedUsers.length === filteredUsers.length) {
            setSelectedUsers([]);
        } else {
            setSelectedUsers(filteredUsers.map(u => u._id));
        }
    };

    const handleBulkDelete = async () => {
        if (!confirm(`Are you sure you want to delete ${selectedUsers.length} users? This action cannot be undone.`)) return;

        try {
            const res = await fetch('/api/admin/users', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userIds: selectedUsers }),
            });

            if (res.ok) {
                setUsers(prev => prev.filter(u => !selectedUsers.includes(u._id)));
                setSelectedUsers([]);
            }
        } catch (error) {
            console.error('Failed to delete users', error);
        }
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="heading-2">User Management</h1>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    {selectedUsers.length > 0 && (
                        <button
                            className="btn btn-danger"
                            onClick={handleBulkDelete}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            <Trash2 size={18} /> Delete ({selectedUsers.length})
                        </button>
                    )}
                    <div className="input-group" style={{ marginBottom: 0, flexDirection: 'row', alignItems: 'center' }}>
                        <Search size={20} style={{ color: 'var(--text-secondary)', marginRight: '0.5rem' }} />
                        <input
                            type="text"
                            className="input"
                            placeholder="Search users..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ width: 300 }}
                        />
                    </div>
                </div>
            </div>

            <div className="glass-card" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                            <th style={{ padding: '1rem', width: 40 }}>
                                <div
                                    onClick={toggleSelectAll}
                                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                >
                                    {filteredUsers.length > 0 && selectedUsers.length === filteredUsers.length ?
                                        <CheckSquare size={20} color="var(--accent-primary)" /> :
                                        <Square size={20} color="var(--text-secondary)" />
                                    }
                                </div>
                            </th>
                            <th style={{ padding: '1rem' }}>Name</th>
                            <th style={{ padding: '1rem' }}>Email</th>
                            <th style={{ padding: '1rem' }}>Role</th>
                            <th style={{ padding: '1rem' }}>Avg Score</th>
                            <th style={{ padding: '1rem' }}>Last Login</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="7" style={{ padding: '2rem', textAlign: 'center' }}>Loading...</td></tr>
                        ) : filteredUsers.map(user => (
                            <tr key={user._id} style={{ borderBottom: '1px solid var(--border-color)', background: selectedUsers.includes(user._id) ? 'rgba(99, 102, 241, 0.05)' : 'transparent' }}>
                                <td style={{ padding: '1rem', textAlign: 'center' }}>
                                    <div
                                        onClick={() => toggleSelectUser(user._id)}
                                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    >
                                        {selectedUsers.includes(user._id) ?
                                            <CheckSquare size={20} color="var(--accent-primary)" /> :
                                            <Square size={20} color="var(--text-secondary)" />
                                        }
                                    </div>
                                </td>
                                <td style={{ padding: '1rem', fontWeight: 500 }}>{user.name}</td>
                                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{user.email}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.75rem', borderRadius: 20, fontSize: '0.85rem',
                                        background: user.role === 'admin' ? '#6366f120' : '#10b98120',
                                        color: user.role === 'admin' ? '#6366f1' : '#10b981',
                                        border: `1px solid ${user.role === 'admin' ? '#6366f140' : '#10b98140'}`
                                    }}>
                                        {user.role}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{ fontWeight: 600, color: user.avgScore >= 70 ? '#10b981' : user.avgScore >= 40 ? '#f59e0b' : '#ef4444' }}>
                                        {user.avgScore || 0}%
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {user.role === 'student' ? (
                                            <button
                                                onClick={() => updateUserRole(user._id, 'admin')}
                                                className="btn btn-ghost btn-sm"
                                                title="Promote to Admin"
                                                style={{ color: '#6366f1' }}
                                            >
                                                <Shield size={16} />
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => updateUserRole(user._id, 'student')}
                                                className="btn btn-ghost btn-sm"
                                                title="Demote to Student"
                                                style={{ color: '#f59e0b' }}
                                            >
                                                <ShieldOff size={16} />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div >
    );
}
