'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, User, Eye, EyeOff, Loader2, Key } from 'lucide-react';
import MeshGradient from '@/components/MeshGradient';

export default function AdminRegisterPage() {
    const router = useRouter();
    const [form, setForm] = useState({ name: '', email: '', password: '', adminCode: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        // Basic validation
        if (!form.name || !form.email || !form.password || !form.adminCode) {
            setError('All fields including the Admin Code are required');
            return;
        }
        if (form.password.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: form.name,
                    email: form.email,
                    password: form.password,
                    role: 'admin', // Requesting admin role
                    adminCode: form.adminCode,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Registration failed');
                setLoading(false);
                return;
            }

            // Successful registration
            router.push('/admin');
            router.refresh();
        } catch {
            setError('Something went wrong. Please try again.');
            setLoading(false);
        }
    };

    const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

    return (
        <div className="auth-wrapper" style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <MeshGradient />

            <motion.div
                className="auth-card glass-card"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                style={{
                    maxWidth: 420, width: '100%',
                    padding: '2.5rem',
                    position: 'relative',
                    zIndex: 10,
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    background: 'rgba(15, 23, 42, 0.6)',
                    backdropFilter: 'blur(20px)'
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                        <div style={{
                            width: 56, height: 56, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 10px 25px -5px rgba(239, 68, 68, 0.4)'
                        }}>
                            <Shield size={28} color="white" />
                        </div>
                    </Link>
                    <h1 className="heading-4" style={{ marginBottom: '0.5rem' }}>Create Admin Account</h1>
                    <p className="text-secondary">Requires authorization code</p>
                </div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                            padding: '0.875rem',
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: 'var(--radius-md)',
                            color: '#f87171',
                            fontSize: '0.875rem',
                            marginBottom: '1.5rem',
                            textAlign: 'center',
                            fontWeight: 500
                        }}
                    >
                        {error}
                    </motion.div>
                )}

                <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    <div className="input-group">
                        <label style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>Full Name</label>
                        <div style={{ position: 'relative' }}>
                            <User size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input type="text" className="input" style={{ paddingLeft: '2.75rem', height: 44 }} placeholder="Your name" value={form.name} onChange={(e) => update('name', e.target.value)} required />
                        </div>
                    </div>

                    <div className="input-group">
                        <label style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>Email Address</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input type="email" className="input" style={{ paddingLeft: '2.75rem', height: 44 }} placeholder="admin@company.com" value={form.email} onChange={(e) => update('email', e.target.value)} required />
                        </div>
                    </div>

                    <div className="input-group">
                        <label style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input type={showPassword ? 'text' : 'password'} className="input" style={{ paddingLeft: '2.75rem', paddingRight: '2.75rem', height: 44 }} placeholder="Min 8 chars" value={form.password} onChange={(e) => update('password', e.target.value)} required />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {/* Admin Code Field */}
                    <div className="input-group">
                        <label style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem', color: '#f87171' }}>Admin Secret Code</label>
                        <div style={{ position: 'relative' }}>
                            <Key size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#f87171' }} />
                            <input
                                type="password"
                                className="input"
                                style={{ paddingLeft: '2.75rem', height: 44, borderColor: 'rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.05)' }}
                                placeholder="Enter secret code"
                                value={form.adminCode}
                                onChange={(e) => update('adminCode', e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ height: '0.5rem' }}></div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg w-full"
                        disabled={loading}
                        style={{
                            background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
                            borderColor: '#b91c1c',
                            height: 48,
                            fontSize: '1rem'
                        }}
                    >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : 'Create Admin Account'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        Already have an admin account? <Link href="/admin/login" style={{ color: '#ef4444', fontWeight: 600 }}>Login here</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
