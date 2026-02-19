'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle, AlertCircle, Info, TrendingUp, Target, Clock,
    MessageSquare, Star, Award, Zap, Brain, X
} from 'lucide-react';

/**
 * AutomatedFeedback Component
 * Displays real-time AI-generated feedback during and after interviews
 */
export default function AutomatedFeedback({
    answer = '',
    question = '',
    isRealTime = false,
    onClose = null
}) {
    const [feedback, setFeedback] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (answer && answer.length > 50) {
            generateFeedback();
        }
    }, [answer]);

    const generateFeedback = async () => {
        setLoading(true);

        // Simulate AI feedback generation
        setTimeout(() => {
            const mockFeedback = {
                score: Math.floor(Math.random() * 20) + 80, // 80-100
                strengths: [
                    'Clear and structured response',
                    'Good use of specific examples',
                    'Professional communication style',
                    'Demonstrates problem-solving skills'
                ],
                improvements: [
                    'Could add more quantifiable results',
                    'Consider elaborating on the outcome',
                    'Mention team collaboration aspects'
                ],
                starAnalysis: {
                    situation: { score: 85, feedback: 'Well-defined context' },
                    task: { score: 90, feedback: 'Clear objective stated' },
                    action: { score: 88, feedback: 'Detailed action steps' },
                    result: { score: 82, feedback: 'Could use more metrics' }
                },
                metrics: {
                    clarity: 88,
                    relevance: 92,
                    confidence: 85,
                    structure: 90
                },
                suggestions: [
                    'Try to include specific numbers or percentages when discussing results',
                    'Emphasize your unique contribution to the outcome',
                    'Consider mentioning lessons learned or skills gained'
                ],
                overallRating: 'Excellent',
                estimatedInterviewerImpression: 'Positive - Your answer demonstrates competence and professionalism'
            };

            setFeedback(mockFeedback);
            setLoading(false);
        }, 1500);
    };

    if (!feedback && !loading) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="glass-card-accent"
                style={{ position: 'relative' }}
            >
                {onClose && (
                    <button
                        onClick={onClose}
                        className="btn btn-ghost btn-icon-sm"
                        style={{ position: 'absolute', top: '1rem', right: '1rem' }}
                    >
                        <X size={16} />
                    </button>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: 'var(--gradient-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Brain size={20} color="white" />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                            AI Feedback {isRealTime && <span className="badge badge-success" style={{ marginLeft: '0.5rem', fontSize: '0.7rem' }}>LIVE</span>}
                        </h3>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            Automated analysis powered by advanced AI
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                        <div className="loading-spinner" style={{ width: 40, height: 40, margin: '0 auto 1rem' }} />
                        <p style={{ color: 'var(--text-secondary)' }}>Analyzing your response...</p>
                    </div>
                ) : (
                    <>
                        {/* Score Overview */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                            gap: '1rem',
                            marginBottom: '1.5rem'
                        }}>
                            <div className="glass-card" style={{ textAlign: 'center', padding: '1rem' }}>
                                <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.25rem' }} className="text-gradient">
                                    {feedback.score}%
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Overall Score</div>
                            </div>
                            {Object.entries(feedback.metrics).map(([key, value]) => (
                                <div key={key} className="glass-card" style={{ padding: '1rem' }}>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem', color: 'var(--accent-primary)' }}>
                                        {value}%
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                                        {key}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* STAR Analysis */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Target size={18} color="var(--accent-primary)" />
                                STAR Method Analysis
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {Object.entries(feedback.starAnalysis).map(([key, data]) => (
                                    <div key={key}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                                            <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{key}</span>
                                            <span style={{ fontWeight: 600, color: data.score >= 85 ? 'var(--accent-success)' : 'var(--accent-info)' }}>
                                                {data.score}%
                                            </span>
                                        </div>
                                        <div className="progress-bar" style={{ marginBottom: '0.25rem' }}>
                                            <div className="progress-fill" style={{ width: `${data.score}%` }} />
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{data.feedback}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Strengths */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <CheckCircle size={18} color="var(--accent-success)" />
                                Strengths
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {feedback.strengths.slice(0, 3).map((strength, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem',
                                            padding: '0.5rem 0.75rem',
                                            background: 'rgba(16, 185, 129, 0.1)',
                                            borderRadius: 'var(--radius-sm)',
                                            fontSize: '0.875rem'
                                        }}
                                    >
                                        <CheckCircle size={14} color="var(--accent-success)" />
                                        {strength}
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Improvements */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <AlertCircle size={18} color="var(--accent-warning)" />
                                Areas for Improvement
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {feedback.improvements.map((improvement, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem',
                                            padding: '0.5rem 0.75rem',
                                            background: 'rgba(245, 158, 11, 0.1)',
                                            borderRadius: 'var(--radius-sm)',
                                            fontSize: '0.875rem'
                                        }}
                                    >
                                        <Info size={14} color="var(--accent-warning)" />
                                        {improvement}
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Suggestions */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Zap size={18} color="var(--accent-info)" />
                                Actionable Suggestions
                            </h4>
                            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {feedback.suggestions.map((suggestion, i) => (
                                    <li key={i} style={{ fontSize: '0.875rem', lineHeight: 1.6, paddingLeft: '1.5rem', position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: 0, color: 'var(--accent-info)' }}>•</span>
                                        {suggestion}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Overall Rating */}
                        <div className="glass-card" style={{ background: 'var(--gradient-card)', textAlign: 'center', padding: '1.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <Award size={20} color="var(--accent-primary)" />
                                <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Overall Rating: {feedback.overallRating}</span>
                            </div>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                {feedback.estimatedInterviewerImpression}
                            </p>
                        </div>
                    </>
                )}
            </motion.div>
        </AnimatePresence>
    );
}
