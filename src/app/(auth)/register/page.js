'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Zap, Mail, Lock, User, Eye, EyeOff, Briefcase } from 'lucide-react';
import MeshGradient from '@/components/MeshGradient';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', password: '', targetRole: '', experience: 'Mid-Level' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (step === 1) {
      // Validate step 1
      if (!form.name || !form.email || !form.password) {
        setError('All fields are required');
        return;
      }
      if (form.password.length < 8) {
        setError('Password must be at least 8 characters');
        return;
      }
      setStep(2);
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
          targetRole: form.targetRole,
          experienceLevel: form.experience,
          orgCode: form.orgCode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="auth-wrapper" style={{ position: 'relative' }}>
      <MeshGradient />
      <motion.div className="auth-card" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={22} color="white" />
            </div>
          </Link>
          <h1 className="heading-4">{step === 1 ? 'Create your account' : 'Set up your profile'}</h1>
          <p className="text-secondary" style={{ marginTop: '0.5rem' }}>Step {step} of 2</p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem' }}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: 'var(--accent-primary)' }} />
            <div style={{ width: 40, height: 4, borderRadius: 2, background: step === 2 ? 'var(--accent-primary)' : 'var(--bg-glass)' }} />
          </div>
        </div>

        {error && (
          <div style={{
            padding: '0.75rem 1rem',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--accent-danger)',
            fontSize: '0.875rem',
            marginBottom: '1rem',
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {step === 1 ? (
            <>
              <div className="input-group">
                <label>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="text" className="input" style={{ paddingLeft: '2.5rem' }} placeholder="Your name" value={form.name} onChange={(e) => update('name', e.target.value)} required />
                </div>
              </div>
              <div className="input-group">
                <label>Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="email" className="input" style={{ paddingLeft: '2.5rem' }} placeholder="you@example.com" value={form.email} onChange={(e) => update('email', e.target.value)} required />
                </div>
              </div>
              <div className="input-group">
                <label>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type={showPassword ? 'text' : 'password'} className="input" style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }} placeholder="Minimum 8 characters" value={form.password} onChange={(e) => update('password', e.target.value)} required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="input-group">
                <label>Target Role</label>
                <div style={{ position: 'relative' }}>
                  <Briefcase size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="text" className="input" style={{ paddingLeft: '2.5rem' }} placeholder="Software Engineer, Product Manager..." value={form.targetRole} onChange={(e) => update('targetRole', e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label>Experience Level</label>
                <select className="input select" value={form.experience} onChange={(e) => update('experience', e.target.value)}>
                  <option>Entry-Level</option>
                  <option>Mid-Level</option>
                  <option>Senior</option>
                  <option>Lead/Principal</option>
                  <option>Executive</option>
                </select>
              </div>

              <div className="input-group">
                <label>Organization Code (Optional)</label>
                <div style={{ position: 'relative' }}>
                  <Briefcase size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="text" className="input" style={{ paddingLeft: '2.5rem' }} placeholder="e.g. MIT-2024" value={form.orgCode || ''} onChange={(e) => update('orgCode', e.target.value)} />
                </div>
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
            {loading ? <span className="loading-spinner" /> : step === 1 ? 'Continue' : 'Create Account'}
          </button>

          {step === 2 && (
            <button type="button" className="btn btn-ghost w-full" onClick={() => { setStep(1); setError(''); }}>
              Back
            </button>
          )}
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
