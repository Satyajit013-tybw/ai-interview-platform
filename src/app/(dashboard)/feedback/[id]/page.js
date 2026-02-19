'use client';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
    ArrowLeft, Star, TrendingUp, Target, MessageSquare, CheckCircle,
    AlertTriangle, Lightbulb, BarChart3, Clock, Calendar, Award,
    ThumbsUp, ArrowUpRight, BookOpen, Zap
} from 'lucide-react';

// Mock feedback data keyed by session ID
const feedbackData = {
    1: {
        date: '2026-02-15', type: 'Behavioral', duration: 35, questionsCount: 8,
        overallScore: 87, contentRelevance: 85, communicationClarity: 90, confidence: 82, starMethodScore: 88,
        answers: [
            { question: 'Tell me about a time you led a team through a difficult project.', score: 92, strengths: ['Strong use of STAR method', 'Quantified results'], improvements: ['Could mention team size'] },
            { question: 'Describe a situation where you had to resolve a conflict.', score: 85, strengths: ['Clear situation description', 'Good resolution'], improvements: ['Add more about the outcome impact'] },
            { question: 'How do you handle tight deadlines?', score: 88, strengths: ['Practical examples', 'Time management skills highlighted'], improvements: ['Mention prioritization frameworks'] },
            { question: 'Tell me about a failure and what you learned.', score: 80, strengths: ['Honest and reflective', 'Showed growth mindset'], improvements: ['Be more specific about lessons learned'] },
        ],
        strengths: ['Excellent storytelling ability', 'Strong use of the STAR method', 'Good quantification of results', 'Confident delivery and clear articulation'],
        improvements: ['Add more specific metrics where possible', 'Practice conciseness — some answers were lengthy', 'Strengthen weak areas in technical vocabulary', 'Prepare more examples for leadership scenarios'],
        tips: ['Record yourself answering and review for filler words', 'Practice the 2-minute rule for behavioral answers', 'Prepare 5-6 versatile stories that cover multiple competencies', 'Research the company values and align your examples'],
    },
    2: {
        date: '2026-02-14', type: 'Technical', duration: 45, questionsCount: 10,
        overallScore: 92, contentRelevance: 94, communicationClarity: 88, confidence: 90, starMethodScore: 85,
        answers: [
            { question: 'Explain the difference between REST and GraphQL.', score: 95, strengths: ['Comprehensive comparison', 'Real-world examples'], improvements: ['Mention performance trade-offs'] },
            { question: 'How would you design a scalable notification system?', score: 90, strengths: ['Good system design approach', 'Considered edge cases'], improvements: ['Discuss message queuing in more detail'] },
            { question: 'What is your approach to debugging production issues?', score: 88, strengths: ['Structured debugging methodology', 'Mentioned monitoring tools'], improvements: ['Add specific tool examples'] },
        ],
        strengths: ['Deep technical knowledge', 'Structured problem-solving approach', 'Good communication of complex concepts', 'Strong system design thinking'],
        improvements: ['Dive deeper into trade-off analysis', 'Mention specific technologies and tools more often', 'Practice whiteboard-style explanations', 'Prepare for follow-up questions on scalability'],
        tips: ['Study system design patterns for common architectures', 'Practice explaining technical concepts to non-technical people', 'Review Big-O complexity for common algorithms', 'Prepare examples from your past projects'],
    },
    3: {
        date: '2026-02-13', type: 'System Design', duration: 50, questionsCount: 5,
        overallScore: 78, contentRelevance: 80, communicationClarity: 75, confidence: 72, starMethodScore: 70,
        answers: [
            { question: 'Design a URL shortener like bit.ly.', score: 82, strengths: ['Good high-level architecture', 'Considered caching'], improvements: ['Discuss database sharding', 'Add analytics component'] },
            { question: 'Design a chat application like Slack.', score: 75, strengths: ['Mentioned WebSockets', 'Good UX considerations'], improvements: ['Discuss message persistence strategy', 'Real-time sync details'] },
        ],
        strengths: ['Good high-level thinking', 'Considered user experience', 'Mentioned relevant technologies'],
        improvements: ['Dive deeper into database design choices', 'Discuss scalability and load balancing in more detail', 'Practice drawing system diagrams', 'Consider failure modes and recovery'],
        tips: ['Practice with a whiteboard or drawing tool', 'Follow a structured approach: requirements → high-level → deep dive', 'Study consistent hashing, load balancing, and caching strategies', 'Time yourself — aim for 35-40 min per design question'],
    },
    4: {
        date: '2026-02-12', type: 'Case Study', duration: 40, questionsCount: 6,
        overallScore: 83, contentRelevance: 85, communicationClarity: 80, confidence: 78, starMethodScore: 82,
        answers: [
            { question: 'How would you increase user engagement for a fitness app?', score: 85, strengths: ['Creative ideas', 'Data-driven approach'], improvements: ['Consider budget constraints'] },
        ],
        strengths: ['Creative problem-solving', 'Good analytical framework', 'Considered multiple stakeholders'],
        improvements: ['Quantify impact estimates', 'Structure answers with clear frameworks', 'Consider implementation feasibility more'],
        tips: ['Practice case frameworks (Porter\'s Five Forces, SWOT, etc.)', 'Always start by clarifying the problem scope', 'Use numbers and estimates to ground your analysis'],
    },
    5: {
        date: '2026-02-11', type: 'Technical', duration: 50, questionsCount: 15,
        overallScore: 95, contentRelevance: 96, communicationClarity: 93, confidence: 94, starMethodScore: 90,
        answers: [
            { question: 'Explain microservices vs monolithic architecture.', score: 97, strengths: ['Exceptional depth', 'Real-world migration example'], improvements: ['Perfect answer'] },
        ],
        strengths: ['Exceptional technical depth', 'Clear and concise explanations', 'Strong real-world examples', 'Confident and professional delivery'],
        improvements: ['Consider mentioning emerging technologies', 'Occasionally slow down for emphasis on key points'],
        tips: ['You\'re performing at a very high level!', 'Focus on leadership and mentoring examples next', 'Consider preparing for VP/Staff-level questions'],
    },
};

export default function FeedbackPage() {
    const params = useParams();
    const router = useRouter();
    const { state } = useApp();
    const id = params.id; // Keep as string to match session IDs like 's-123'

    // Try to find in real sessions first, then mock data
    const realSession = state.sessions.find(s => s.id === id || s.id == id);
    const mockData = feedbackData[parseInt(id)] || feedbackData[1];

    // Merge real data if exists, filling gaps with defaults
    const data = realSession ? {
        ...realSession,
        overallScore: realSession.score || 0,
        questionsCount: realSession.questions || 0,
        // Ensure arrays exist
        answers: realSession.answers || [],
        strengths: realSession.strengths || [],
        improvements: realSession.improvements || [],
        tips: realSession.tips || [],
        // Default metrics if missing
        contentRelevance: realSession.contentRelevance || realSession.score || 0,
        communicationClarity: realSession.communicationClarity || realSession.score || 0,
        confidence: realSession.confidence || realSession.score || 0,
        starMethodScore: realSession.starMethodScore || realSession.score || 0,
    } : mockData;

    const getScoreColor = (score) => {
        if (score >= 90) return 'var(--accent-success)';
        if (score >= 75) return 'var(--accent-primary)';
        if (score >= 60) return 'var(--accent-warning)';
        return 'var(--accent-danger)';
    };

    const getScoreLabel = (score) => {
        if (score >= 90) return 'Exceptional';
        if (score >= 80) return 'Excellent';
        if (score >= 70) return 'Good';
        if (score >= 60) return 'Fair';
        return 'Needs Work';
    };

    const metrics = [
        { label: 'Content Relevance', score: data.contentRelevance, icon: <Target size={18} /> },
        { label: 'Communication Clarity', score: data.communicationClarity, icon: <MessageSquare size={18} /> },
        { label: 'Confidence', score: data.confidence, icon: <Zap size={18} /> },
        { label: 'STAR Method', score: data.starMethodScore, icon: <Star size={18} /> },
    ];

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => router.back()}>
                        <ArrowLeft size={16} /> Back
                    </button>
                    <div>
                        <h1 className="heading-3">Interview Feedback</h1>
                        <p className="text-secondary" style={{ fontSize: '0.875rem' }}>
                            {data.type} Interview · {data.date} · {data.duration} min · {data.questionsCount} questions
                        </p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <span className="badge badge-primary">{data.type}</span>
                    <span className="badge badge-info"><Clock size={12} /> {data.duration} min</span>
                </div>
            </div>

            {/* Overall Score Card */}
            <motion.div
                className="glass-card-accent"
                style={{ textAlign: 'center', padding: '2.5rem', marginBottom: 'var(--space-xl)' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div style={{ fontSize: '4rem', fontWeight: 800, color: getScoreColor(data.overallScore), lineHeight: 1 }}>
                    {data.overallScore}%
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 600, marginTop: '0.5rem' }}>{getScoreLabel(data.overallScore)}</div>
                <p className="text-secondary" style={{ marginTop: '0.5rem' }}>Overall Performance Score</p>
            </motion.div>

            {/* Metric Breakdown */}
            <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
                {metrics.map((metric, i) => (
                    <motion.div
                        key={metric.label}
                        className="glass-card-static"
                        style={{ textAlign: 'center', padding: '1.5rem' }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * i }}
                    >
                        <div style={{ color: getScoreColor(metric.score), marginBottom: '0.5rem' }}>{metric.icon}</div>
                        <div style={{ fontSize: '2rem', fontWeight: 800, color: getScoreColor(metric.score) }}>{metric.score}%</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{metric.label}</div>
                        <div className="progress-bar" style={{ height: 4, marginTop: '0.75rem' }}>
                            <div className="progress-fill" style={{ width: `${metric.score}%` }} />
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Question-by-Question Breakdown */}
            <div className="glass-card-static" style={{ padding: '1.5rem', marginBottom: 'var(--space-xl)' }}>
                <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <BarChart3 size={20} /> Question-by-Question Breakdown
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {data.answers.map((answer, i) => (
                        <motion.div
                            key={i}
                            style={{ padding: '1.25rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.05 * i }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                <div style={{ flex: 1 }}>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Question {i + 1}</span>
                                    <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{answer.question}</p>
                                </div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: getScoreColor(answer.score), marginLeft: '1rem' }}>
                                    {answer.score}%
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '2rem', fontSize: '0.85rem' }}>
                                <div style={{ flex: 1 }}>
                                    <span style={{ color: 'var(--accent-success)', fontWeight: 600 }}>✓ Strengths</span>
                                    {answer.strengths.map((s, j) => (
                                        <p key={j} style={{ color: 'var(--text-secondary)', marginTop: 4 }}>• {s}</p>
                                    ))}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <span style={{ color: 'var(--accent-warning)', fontWeight: 600 }}>↑ Improve</span>
                                    {answer.improvements.map((s, j) => (
                                        <p key={j} style={{ color: 'var(--text-secondary)', marginTop: 4 }}>• {s}</p>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Strengths, Improvements, Tips */}
            <div className="grid grid-3" style={{ gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
                {/* Strengths */}
                <motion.div className="glass-card-static" style={{ padding: '1.5rem' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-success)' }}>
                        <ThumbsUp size={18} /> Strengths
                    </h3>
                    {data.strengths.map((s, i) => (
                        <div key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                            <CheckCircle size={14} color="var(--accent-success)" style={{ marginTop: 3, flexShrink: 0 }} />
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{s}</span>
                        </div>
                    ))}
                </motion.div>

                {/* Improvements */}
                <motion.div className="glass-card-static" style={{ padding: '1.5rem' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-warning)' }}>
                        <ArrowUpRight size={18} /> Areas to Improve
                    </h3>
                    {data.improvements.map((s, i) => (
                        <div key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                            <AlertTriangle size={14} color="var(--accent-warning)" style={{ marginTop: 3, flexShrink: 0 }} />
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{s}</span>
                        </div>
                    ))}
                </motion.div>

                {/* Tips */}
                <motion.div className="glass-card-static" style={{ padding: '1.5rem' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)' }}>
                        <Lightbulb size={18} /> Tips & Suggestions
                    </h3>
                    {data.tips.map((s, i) => (
                        <div key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                            <BookOpen size={14} color="var(--accent-primary)" style={{ marginTop: 3, flexShrink: 0 }} />
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{s}</span>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <Link href={`/replay/${id}`}>
                    <button className="btn btn-primary"><Award size={16} /> View Replay</button>
                </Link>
                <Link href="/history">
                    <button className="btn btn-secondary"><ArrowLeft size={16} /> Back to History</button>
                </Link>
                <Link href="/interview">
                    <button className="btn btn-secondary"><Zap size={16} /> New Interview</button>
                </Link>
            </div>
        </div>
    );
}
