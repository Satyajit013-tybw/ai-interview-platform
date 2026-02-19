'use client';
import { useState, useEffect } from 'react';
import { Megaphone, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AnnouncementBanner() {
    const [announcements, setAnnouncements] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        // Fetch active announcements
        fetch('/api/admin/announcements')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data) && data.length > 0) {
                    setAnnouncements(data);
                }
            })
            .catch(err => console.error(err));
    }, []);

    if (announcements.length === 0 || !visible) return null;

    const current = announcements[currentIndex];

    const typeStyles = {
        info: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-500', icon: 'text-blue-500' },
        success: { bg: 'bg-green-500/10', border: 'border-green-500/20', text: 'text-green-500', icon: 'text-green-500' },
        warning: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', text: 'text-yellow-500', icon: 'text-yellow-500' },
        urgent: { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-500', icon: 'text-red-500' },
    };

    // Fallback if type is unknown
    const style = typeStyles[current.type] || typeStyles.info;

    // Use inline styles since Tailwind class compilation might be tricky with dynamic values if not watched
    // But we can use style objects.
    const getStyle = (type) => {
        switch (type) {
            case 'urgent': return { background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--accent-danger)' };
            case 'warning': return { background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', color: 'var(--accent-warning)' };
            case 'success': return { background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: 'var(--accent-success)' };
            default: return { background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', color: 'var(--accent-primary)' };
        }
    };

    const currentStyle = getStyle(current.type);

    return (
        <AnimatePresence mode='wait'>
            <motion.div
                key={current._id}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                style={{
                    ...currentStyle,
                    borderRadius: 'var(--radius-md)',
                    padding: '0.75rem 1rem',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Megaphone size={20} />
                    <div>
                        <span style={{ fontWeight: 600, marginRight: '0.5rem' }}>{current.title}:</span>
                        <span style={{ fontSize: '0.95rem' }}>{current.message}</span>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {announcements.length > 1 && (
                        <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                            {currentIndex + 1} / {announcements.length}
                        </div>
                    )}
                    <button
                        onClick={() => setVisible(false)} // Or next announcement: setCurrentIndex((prev) => (prev + 1) % announcements.length)
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex' }}
                    >
                        <X size={18} />
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
