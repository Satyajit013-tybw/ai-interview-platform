'use client';
import { useState, useEffect, useRef } from 'react';
import { useApp } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Calendar, Clock, Play } from 'lucide-react';
import Link from 'next/link';

export default function ScheduleManager() {
    const { state, dispatch } = useApp();
    const [activeAlert, setActiveAlert] = useState(null);
    const notifiedSessions = useRef(new Set());

    useEffect(() => {
        const checkSchedule = () => {
            const now = new Date();
            const currentDate = now.toISOString().split('T')[0];
            const currentTime = now.toTimeString().split(' ')[0].substring(0, 5); // HH:mm

            state.scheduledSessions.forEach(session => {
                if (session.reminder && session.date === currentDate && session.time === currentTime) {
                    if (!notifiedSessions.current.has(session.id)) {
                        // Trigger alert
                        setActiveAlert(session);
                        notifiedSessions.current.add(session.id);

                        // Add to system notifications
                        dispatch({
                            type: 'ADD_NOTIFICATION',
                            payload: {
                                id: `notif-${Date.now()}`,
                                text: `Ready for your ${session.type} practice? It's time!`,
                                date: 'Just now',
                                read: false,
                                type: 'schedule'
                            }
                        });

                        // Play a subtle sound if possible (optional, maybe later)
                    }
                }
            });
        };

        // Check every 30 seconds to ensure we don't miss the minute mark
        const interval = setInterval(checkSchedule, 30000);
        checkSchedule(); // Initial check

        return () => clearInterval(interval);
    }, [state.scheduledSessions, dispatch]);

    return (
        <AnimatePresence>
            {activeAlert && (
                <div className="modal-overlay" style={{ zIndex: 9999 }}>
                    <motion.div
                        className="modal"
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        style={{ maxWidth: '400px', textAlign: 'center', padding: '2rem' }}
                    >
                        <div style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '50%',
                            background: 'rgba(99, 102, 241, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 1.5rem',
                            color: 'var(--accent-primary)'
                        }}>
                            <Bell size={32} className="animate-pulse" />
                        </div>

                        <h2 className="heading-4" style={{ marginBottom: '0.5rem' }}>Practice Time!</h2>
                        <p className="text-secondary" style={{ marginBottom: '1.5rem' }}>
                            Your scheduled <strong>{activeAlert.type}</strong> interview session is starting now.
                        </p>

                        <div className="glass-card-static" style={{ padding: '1rem', marginBottom: '2rem', background: 'rgba(255,255,255,0.03)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', fontSize: '0.9rem' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <Calendar size={14} /> {activeAlert.date}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <Clock size={14} /> {activeAlert.time}
                                </span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <Link href="/interview" onClick={() => setActiveAlert(null)} className="btn btn-primary w-full">
                                <Play size={18} /> Start Session Now
                            </Link>
                            <button onClick={() => setActiveAlert(null)} className="btn btn-ghost w-full">
                                Remind me in 5 mins
                            </button>
                            <button
                                onClick={() => {
                                    setActiveAlert(null);
                                    dispatch({ type: 'REMOVE_SCHEDULED_SESSION', payload: activeAlert.id });
                                }}
                                className="btn btn-ghost w-full"
                                style={{ color: 'var(--accent-danger)', fontSize: '0.8rem' }}
                            >
                                Dismiss
                            </button>
                        </div>

                        <button
                            className="modal-close"
                            onClick={() => setActiveAlert(null)}
                            style={{ top: '1rem', right: '1rem' }}
                        >
                            <X size={20} />
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
