'use client';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { motion } from 'framer-motion';
import {
    ArrowLeft, Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
    Maximize, Download, Share2, Clock, Calendar, Award, FileText,
    MessageSquare, TrendingUp, CheckCircle, AlertCircle, Info
} from 'lucide-react';

const mockReplayData = {
    id: 1,
    date: '2026-02-15',
    time: '10:30 AM',
    type: 'Behavioral',
    duration: 35,
    score: 87,
    questions: [
        {
            id: 1,
            question: 'Tell me about a time when you had to work with a difficult team member.',
            answer: 'In my previous role as a software engineer, I worked with a colleague who was resistant to code reviews...',
            timestamp: '00:00',
            duration: '3:45',
            score: 85,
            feedback: {
                strengths: ['Clear STAR structure', 'Specific examples', 'Professional tone'],
                improvements: ['Could elaborate more on the result', 'Add quantifiable metrics'],
                rating: 'Good'
            }
        },
        {
            id: 2,
            question: 'Describe a situation where you had to meet a tight deadline.',
            answer: 'During Q4 last year, our team was tasked with delivering a critical feature...',
            timestamp: '04:12',
            duration: '4:20',
            score: 92,
            feedback: {
                strengths: ['Excellent time management example', 'Great use of metrics', 'Strong conclusion'],
                improvements: ['Could mention team collaboration more'],
                rating: 'Excellent'
            }
        },
        {
            id: 3,
            question: 'How do you handle constructive criticism?',
            answer: 'I view constructive criticism as an opportunity for growth...',
            timestamp: '09:05',
            duration: '2:50',
            score: 88,
            feedback: {
                strengths: ['Positive attitude', 'Self-awareness', 'Concrete examples'],
                improvements: ['Could add more recent examples'],
                rating: 'Very Good'
            }
        },
    ],
    overallFeedback: {
        communication: 90,
        structure: 85,
        confidence: 88,
        relevance: 86,
        summary: 'Strong performance overall. Your answers were well-structured and demonstrated good self-awareness. Focus on adding more quantifiable results to strengthen your responses.'
    }
};

export default function ReplayPage() {
    const params = useParams();
    const { t } = useLanguage();
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [selectedQuestion, setSelectedQuestion] = useState(0);
    const [activeTab, setActiveTab] = useState('transcript');

    const data = mockReplayData;
    const currentQuestion = data.questions[selectedQuestion];

    return (
        <div>
            {/* Header */}
            <div className="page-header" style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <Link href="/history" className="btn btn-ghost btn-sm mb-4">
                            <ArrowLeft size={16} /> {t('Back to History')}
                        </Link>
                        <h1 className="heading-3 mb-2">{data.type} {t('Interview Replay')}</h1>
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Calendar size={14} /> {data.date}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={14} /> {data.duration} {t('min')}</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button className="btn btn-secondary">
                            <Share2 size={16} /> {t('Share')}
                        </button>
                        <button className="btn btn-primary">
                            <Download size={16} /> {t('Download Report')}
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-4" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
                {[
                    { icon: <Award size={20} />, label: 'Overall Score', value: `${data.score}%`, color: '#10b981' },
                    { icon: <Clock size={20} />, label: 'Duration', value: `${data.duration} min`, color: '#06b6d4' },
                    { icon: <FileText size={20} />, label: 'Questions', value: data.questions.length, color: '#6366f1' },
                    { icon: <TrendingUp size={20} />, label: 'Performance', value: 'Above Avg', color: '#f59e0b' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        className="glass-card stat-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: `${stat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color }}>
                            {stat.icon}
                        </div>
                        <div className="stat-value">{stat.value}</div>
                        <div className="stat-label">{stat.label}</div>
                    </motion.div>
                ))}
            </div>

            <div className="grid" style={{ gridTemplateColumns: '1fr 400px', gap: 'var(--space-xl)' }}>
                {/* Main Content */}
                <div>
                    {/* Video Player */}
                    <div className="glass-card-static" style={{ padding: 0, marginBottom: 'var(--space-xl)', overflow: 'hidden' }}>
                        <div style={{
                            aspectRatio: '16/9',
                            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(6, 182, 212, 0.1))',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            position: 'relative'
                        }}>
                            <div style={{ textAlign: 'center' }}>
                                <Play size={64} color="var(--accent-primary)" style={{ opacity: 0.5 }} />
                                <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Video playback coming soon</p>
                            </div>
                        </div>

                        {/* Video Controls */}
                        <div style={{ padding: '1rem', background: 'var(--bg-tertiary)', borderTop: '1px solid var(--border-color)' }}>
                            <div className="progress-bar" style={{ marginBottom: '1rem', height: 6 }}>
                                <div className="progress-fill" style={{ width: '35%' }} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <button className="btn btn-ghost btn-icon-sm" onClick={() => setIsPlaying(!isPlaying)}>
                                        {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                                    </button>
                                    <button className="btn btn-ghost btn-icon-sm">
                                        <SkipBack size={18} />
                                    </button>
                                    <button className="btn btn-ghost btn-icon-sm">
                                        <SkipForward size={18} />
                                    </button>
                                    <button className="btn btn-ghost btn-icon-sm" onClick={() => setIsMuted(!isMuted)}>
                                        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                                    </button>
                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>
                                        12:34 / {data.duration}:00
                                    </span>
                                </div>
                                <button className="btn btn-ghost btn-icon-sm">
                                    <Maximize size={18} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div style={{ marginBottom: 'var(--space-lg)' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                            {['transcript', 'feedback', 'analysis'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`btn btn-ghost`}
                                    style={{
                                        borderRadius: '8px 8px 0 0',
                                        borderBottom: activeTab === tab ? '2px solid var(--accent-primary)' : '2px solid transparent',
                                        background: activeTab === tab ? 'var(--bg-glass)' : 'transparent',
                                    }}
                                >
                                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'transcript' && (
                        <div className="glass-card-static">
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.5rem' }}>Interview Transcript</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {data.questions.map((q, i) => (
                                    <div
                                        key={q.id}
                                        style={{
                                            padding: '1.25rem',
                                            background: selectedQuestion === i ? 'var(--bg-glass)' : 'transparent',
                                            borderRadius: 'var(--radius-md)',
                                            border: '1px solid var(--border-color)',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                        onClick={() => setSelectedQuestion(i)}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                            <span className="badge badge-primary">Q{i + 1}</span>
                                            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{q.timestamp}</span>
                                            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>·</span>
                                            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{q.duration}</span>
                                            <span style={{ marginLeft: 'auto', fontWeight: 600, color: q.score >= 90 ? 'var(--accent-success)' : 'var(--accent-info)' }}>
                                                {q.score}%
                                            </span>
                                        </div>
                                        <div style={{ fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                                            {q.question}
                                        </div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                            {q.answer}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'feedback' && (
                        <div className="glass-card-static">
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.5rem' }}>Detailed Feedback</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                <div className="glass-card-accent">
                                    <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <CheckCircle size={20} color="var(--accent-success)" />
                                        Strengths
                                    </h4>
                                    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        {currentQuestion.feedback.strengths.map((strength, i) => (
                                            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                                                <CheckCircle size={16} color="var(--accent-success)" />
                                                {strength}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="glass-card-accent">
                                    <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <AlertCircle size={20} color="var(--accent-warning)" />
                                        Areas for Improvement
                                    </h4>
                                    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        {currentQuestion.feedback.improvements.map((improvement, i) => (
                                            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                                                <Info size={16} color="var(--accent-warning)" />
                                                {improvement}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'analysis' && (
                        <div className="glass-card-static">
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.5rem' }}>Performance Analysis</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {Object.entries(data.overallFeedback).filter(([key]) => key !== 'summary').map(([key, value]) => (
                                    <div key={key}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                            <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{key}</span>
                                            <span style={{ fontWeight: 600, color: value >= 85 ? 'var(--accent-success)' : 'var(--accent-info)' }}>
                                                {value}%
                                            </span>
                                        </div>
                                        <div className="progress-bar">
                                            <div className="progress-fill" style={{ width: `${value}%` }} />
                                        </div>
                                    </div>
                                ))}
                                <div className="glass-card-accent" style={{ marginTop: '1rem' }}>
                                    <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.75rem' }}>Summary</h4>
                                    <p style={{ fontSize: '0.875rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                                        {data.overallFeedback.summary}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div>
                    {/* Question Navigator */}
                    <div className="glass-card-static" style={{ marginBottom: 'var(--space-xl)' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Questions</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {data.questions.map((q, i) => (
                                <button
                                    key={q.id}
                                    onClick={() => setSelectedQuestion(i)}
                                    className={`btn ${selectedQuestion === i ? 'btn-primary' : 'btn-ghost'}`}
                                    style={{
                                        justifyContent: 'flex-start',
                                        textAlign: 'left',
                                        padding: '0.75rem 1rem',
                                    }}
                                >
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                            <span style={{ fontWeight: 600 }}>Question {i + 1}</span>
                                            <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>{q.timestamp}</span>
                                        </div>
                                        <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Score: {q.score}%</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="glass-card-accent">
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Quick Stats</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                                <span>Best Answer</span>
                                <span style={{ fontWeight: 600, color: 'var(--accent-success)' }}>Q2 (92%)</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                                <span>Avg Response Time</span>
                                <span style={{ fontWeight: 600 }}>3:38</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                                <span>Filler Words</span>
                                <span style={{ fontWeight: 600 }}>12</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                                <span>Speaking Pace</span>
                                <span style={{ fontWeight: 600, color: 'var(--accent-success)' }}>Good</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
