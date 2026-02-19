'use client';
import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle, Circle, Plus, Trash2, ChevronDown, ChevronUp,
    Calendar, Clock, Star, Zap, Target, Award, BookOpen, Edit3, X
} from 'lucide-react';

const defaultChecklists = [
    {
        id: 1,
        title: 'Before the Interview',
        color: '#6366f1',
        items: [
            { id: 'b1', text: 'Research the company thoroughly', done: true },
            { id: 'b2', text: 'Review the job description', done: true },
            { id: 'b3', text: 'Prepare 5 STAR method stories', done: false },
            { id: 'b4', text: 'Practice common behavioral questions', done: false },
            { id: 'b5', text: 'Prepare questions to ask the interviewer', done: false },
            { id: 'b6', text: 'Review your resume and projects', done: true },
            { id: 'b7', text: 'Test your audio/video setup', done: false },
            { id: 'b8', text: 'Choose professional attire', done: false },
        ],
    },
    {
        id: 2,
        title: 'Technical Preparation',
        color: '#06b6d4',
        items: [
            { id: 't1', text: 'Review data structures & algorithms', done: true },
            { id: 't2', text: 'Practice coding problems (LeetCode/HackerRank)', done: false },
            { id: 't3', text: 'Study system design fundamentals', done: false },
            { id: 't4', text: 'Review your tech stack documentation', done: true },
            { id: 't5', text: 'Practice whiteboard coding', done: false },
            { id: 't6', text: 'Review SQL and database concepts', done: false },
        ],
    },
    {
        id: 3,
        title: 'Day of Interview',
        color: '#10b981',
        items: [
            { id: 'd1', text: 'Get a good night\'s sleep', done: false },
            { id: 'd2', text: 'Eat a healthy meal', done: false },
            { id: 'd3', text: 'Join 5 minutes early', done: false },
            { id: 'd4', text: 'Have water and notepad ready', done: false },
            { id: 'd5', text: 'Close unnecessary browser tabs', done: false },
            { id: 'd6', text: 'Put phone on silent', done: false },
        ],
    },
    {
        id: 4,
        title: 'After the Interview',
        color: '#f59e0b',
        items: [
            { id: 'a1', text: 'Send thank-you email within 24 hours', done: false },
            { id: 'a2', text: 'Note down questions that were asked', done: false },
            { id: 'a3', text: 'Reflect on areas to improve', done: false },
            { id: 'a4', text: 'Follow up if no response in 1 week', done: false },
        ],
    },
];

export default function ChecklistPage() {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState('before');
    const [checklists, setChecklists] = useState(defaultChecklists);
    const [expandedSections, setExpandedSections] = useState({ 1: true, 2: true, 3: true, 4: true });
    const [newItemText, setNewItemText] = useState({});
    const [showAddItem, setShowAddItem] = useState({});

    const toggleItem = (checklistId, itemId) => {
        setChecklists(prev => prev.map(cl =>
            cl.id === checklistId
                ? { ...cl, items: cl.items.map(item => item.id === itemId ? { ...item, done: !item.done } : item) }
                : cl
        ));
    };

    const toggleSection = (id) => {
        setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const addItem = (checklistId) => {
        const text = newItemText[checklistId]?.trim();
        if (!text) return;
        setChecklists(prev => prev.map(cl =>
            cl.id === checklistId
                ? { ...cl, items: [...cl.items, { id: `custom-${Date.now()}`, text, done: false }] }
                : cl
        ));
        setNewItemText(prev => ({ ...prev, [checklistId]: '' }));
        setShowAddItem(prev => ({ ...prev, [checklistId]: false }));
    };

    const removeItem = (checklistId, itemId) => {
        setChecklists(prev => prev.map(cl =>
            cl.id === checklistId
                ? { ...cl, items: cl.items.filter(item => item.id !== itemId) }
                : cl
        ));
    };

    const totalItems = checklists.reduce((sum, cl) => sum + cl.items.length, 0);
    const completedItems = checklists.reduce((sum, cl) => sum + cl.items.filter(i => i.done).length, 0);
    const overallProgress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">{t('Interview Checklist')}</h1>
                <p className="page-subtitle">{t('Step-by-step preparation guide')}</p>
            </div>

            {/* Overall Progress */}
            <motion.div
                className="glass-card-accent"
                style={{ padding: '2rem', marginBottom: 'var(--space-xl)', textAlign: 'center' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }}>
                    <div>
                        <div style={{ fontSize: '3rem', fontWeight: 800, color: overallProgress >= 80 ? 'var(--accent-success)' : overallProgress >= 50 ? 'var(--accent-warning)' : 'var(--accent-primary)' }}>
                            {overallProgress}%
                        </div>
                        <div className="text-secondary" style={{ fontSize: '0.875rem' }}>Overall Readiness</div>
                    </div>
                    <div style={{ flex: 1, maxWidth: 400 }}>
                        <div className="progress-bar" style={{ height: 12, borderRadius: 6 }}>
                            <motion.div
                                className="progress-fill"
                                initial={{ width: 0 }}
                                animate={{ width: `${overallProgress}%` }}
                                transition={{ duration: 0.8, ease: 'easeOut' }}
                                style={{ borderRadius: 6 }}
                            />
                        </div>
                        <div className="text-secondary" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                            {completedItems} of {totalItems} tasks completed
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-success)' }}>{completedItems}</div>
                            <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Done</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-warning)' }}>{totalItems - completedItems}</div>
                            <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Remaining</div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Checklists */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                {checklists.map((checklist, ci) => {
                    const done = checklist.items.filter(i => i.done).length;
                    const total = checklist.items.length;
                    const progress = total > 0 ? Math.round((done / total) * 100) : 0;

                    return (
                        <motion.div
                            key={checklist.id}
                            className="glass-card-static"
                            style={{ padding: '1.5rem' }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: ci * 0.1 }}
                        >
                            {/* Section Header */}
                            <div
                                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', marginBottom: expandedSections[checklist.id] ? '1rem' : 0 }}
                                onClick={() => toggleSection(checklist.id)}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ width: 8, height: 36, borderRadius: 4, background: checklist.color }} />
                                    <div>
                                        <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{checklist.title}</h3>
                                        <span className="text-secondary" style={{ fontSize: '0.8rem' }}>{done}/{total} completed</span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ width: 80 }}>
                                        <div className="progress-bar" style={{ height: 6 }}>
                                            <div className="progress-fill" style={{ width: `${progress}%`, background: checklist.color }} />
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: checklist.color }}>{progress}%</span>
                                    {expandedSections[checklist.id] ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                </div>
                            </div>

                            {/* Items */}
                            <AnimatePresence>
                                {expandedSections[checklist.id] && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        style={{ overflow: 'hidden' }}
                                    >
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            {checklist.items.map((item) => (
                                                <motion.div
                                                    key={item.id}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', gap: '0.75rem',
                                                        padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                                                        background: item.done ? `${checklist.color}08` : 'var(--bg-glass)',
                                                        border: `1px solid ${item.done ? `${checklist.color}30` : 'var(--border-color)'}`,
                                                        cursor: 'pointer', transition: 'all 0.2s',
                                                    }}
                                                    onClick={() => toggleItem(checklist.id, item.id)}
                                                    whileHover={{ scale: 1.01 }}
                                                    whileTap={{ scale: 0.99 }}
                                                >
                                                    {item.done ? (
                                                        <CheckCircle size={20} color={checklist.color} />
                                                    ) : (
                                                        <Circle size={20} color="var(--text-muted)" />
                                                    )}
                                                    <span style={{
                                                        flex: 1, fontSize: '0.9rem',
                                                        textDecoration: item.done ? 'line-through' : 'none',
                                                        color: item.done ? 'var(--text-muted)' : 'var(--text-primary)',
                                                    }}>
                                                        {item.text}
                                                    </span>
                                                    <button
                                                        className="btn btn-ghost btn-icon btn-sm"
                                                        onClick={(e) => { e.stopPropagation(); removeItem(checklist.id, item.id); }}
                                                        style={{ opacity: 0.4 }}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </motion.div>
                                            ))}

                                            {/* Add Item */}
                                            {showAddItem[checklist.id] ? (
                                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                                                    <input
                                                        className="input"
                                                        style={{ flex: 1, height: 38 }}
                                                        placeholder="Add a new task..."
                                                        value={newItemText[checklist.id] || ''}
                                                        onChange={(e) => setNewItemText(prev => ({ ...prev, [checklist.id]: e.target.value }))}
                                                        onKeyDown={(e) => e.key === 'Enter' && addItem(checklist.id)}
                                                        autoFocus
                                                    />
                                                    <button className="btn btn-primary btn-sm" onClick={() => addItem(checklist.id)}>Add</button>
                                                    <button className="btn btn-ghost btn-sm" onClick={() => setShowAddItem(prev => ({ ...prev, [checklist.id]: false }))}><X size={14} /></button>
                                                </div>
                                            ) : (
                                                <button
                                                    className="btn btn-ghost btn-sm"
                                                    style={{ alignSelf: 'flex-start', marginTop: '0.25rem', opacity: 0.7 }}
                                                    onClick={() => setShowAddItem(prev => ({ ...prev, [checklist.id]: true }))}
                                                >
                                                    <Plus size={14} /> Add task
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
