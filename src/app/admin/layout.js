'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, FileText, Briefcase, Building2, LogOut, Settings } from 'lucide-react';
import { useAuth } from '@/lib/auth'; // Assuming auth hook exists or we need to check session

export default function AdminLayout({ children }) {
    const pathname = usePathname();
    // We can add auth check here or rely on Middleware

    const navItems = [
        { href: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { href: '/admin/users', label: 'Users', icon: <Users size={20} /> },
        { href: '/admin/questions', label: 'Question Bank', icon: <FileText size={20} /> },
        { href: '/admin/companies', label: 'Companies', icon: <Building2 size={20} /> },
        { href: '/admin/jobs', label: 'Recruitment', icon: <Briefcase size={20} /> },
    ];

    const isAuthPage = pathname === '/admin/login' || pathname === '/admin/register';

    if (isAuthPage) {
        return <>{children}</>;
    }

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            {/* Sidebar */}
            <aside style={{
                width: 260, borderRight: '1px solid var(--border-color)',
                background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column',
                position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 50
            }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        Admin<span className="text-gradient">Panel</span>
                    </h2>
                </div>

                <nav style={{ flex: 1, padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                    padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                                    background: isActive ? 'var(--bg-element)' : 'transparent',
                                    fontWeight: isActive ? 600 : 400,
                                    transition: 'all 0.2s ease',
                                    textDecoration: 'none'
                                }}
                            >
                                {item.icon}
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                    <button onClick={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' });
                        window.location.href = '/admin/login';
                    }} style={{
                        display: 'flex', alignItems: 'center', gap: '0.75rem',
                        padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                        color: 'var(--text-secondary)', textDecoration: 'none',
                        background: 'transparent', border: 'none', width: '100%',
                        cursor: 'pointer', fontSize: '1rem'
                    }}>
                        <LogOut size={20} />
                        Exit Admin
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, marginLeft: 260, padding: '2rem' }}>
                {children}
            </main>
        </div>
    );
}
