'use client';
import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Clock, Code, Award, Zap, XCircle, Search, Trophy, CheckCircle } from 'lucide-react';

const MOCK_OPPONENTS = [
    { name: 'Alex M.', level: 11, avatar: 'AM' },
    { name: 'Sarah K.', level: 12, avatar: 'SK' },
    { name: 'Priya S.', level: 10, avatar: 'PS' }
];

const MOCK_QUESTIONS = [
    {
        title: 'Reverse Linked List',
        difficulty: 'Easy',
        description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
        starterCode: 'function reverseList(head) {\n  // Your code here\n}'
    },
    {
        title: 'Valid Anagram',
        difficulty: 'Easy',
        description: 'Given two strings s and t, return true if t is an anagram of s, and false otherwise.',
        starterCode: 'function isAnagram(s, t) {\n  // Your code here\n}'
    }
];

export default function BattlePage() {
    const { t } = useLanguage();
    const [state, setState] = useState('lobby'); // lobby, matchmaking, battle, result
    const [opponent, setOpponent] = useState(null);
    const [question, setQuestion] = useState(null);
    const [timeLeft, setTimeLeft] = useState(300); // 5 mins
    const [code, setCode] = useState('');
    const [opponentProgress, setOpponentProgress] = useState(0);
    const [result, setResult] = useState(null); // win, lose

    // Matchmaking simulation
    useEffect(() => {
        if (state === 'matchmaking') {
            const timer = setTimeout(() => {
                const randomOpponent = MOCK_OPPONENTS[Math.floor(Math.random() * MOCK_OPPONENTS.length)];
                const randomQuestion = MOCK_QUESTIONS[Math.floor(Math.random() * MOCK_QUESTIONS.length)];
                setOpponent(randomOpponent);
                setQuestion(randomQuestion);
                setCode(randomQuestion.starterCode);
                setState('battle');
                setTimeLeft(300);
                setOpponentProgress(0);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [state]);

    // Battle Logic: Timer & Opponent Progress Simulation
    useEffect(() => {
        if (state === 'battle') {
            const timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 0) {
                        handleSubmit();
                        return 0;
                    }
                    return prev - 1;
                });

                // Randomly increase opponent progress
                if (Math.random() > 0.7) {
                    setOpponentProgress(prev => Math.min(prev + 5, 95));
                }
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [state]);

    const handleSubmit = () => {
        // 50/50 chance to win for simulation
        const win = Math.random() > 0.4;
        setResult(win ? 'win' : 'lose');
        setState('result');
    };

    const formatTime = (sec) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
        <div style={{ height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column' }}>

            {/* 1. Lobby */}
            {state === 'lobby' && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="glass-card" style={{ textAlign: 'center', padding: '4rem', maxWidth: 500 }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚔️</div>
                        <h1 className="heading-2">Peer Battle Arena</h1>
                        <p className="text-secondary" style={{ marginBottom: '2rem' }}>
                            Compete against other candidates in real-time. Solve the coding challenge first to win XP and climb the leaderboard!
                        </p>
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={() => setState('matchmaking')}
                            style={{ width: '100%', justifyContent: 'center', fontSize: '1.2rem' }}
                        >
                            <Search size={24} /> Find Match
                        </button>
                    </div>
                </div>
            )}

            {/* 2. Matchmaking Animation */}
            {state === 'matchmaking' && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
                        <div className="loading-spinner" style={{ width: 60, height: 60, margin: '0 auto 2rem', color: 'var(--accent-primary)' }} />
                        <h2 className="heading-3">Searching for opponent...</h2>
                        <p className="text-secondary">Matching based on skill level</p>
                    </div>
                </div>
            )}

            {/* 3. Battle Arena */}
            {state === 'battle' && (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '1rem' }}>
                    {/* Battle Header */}
                    <div className="glass-card-static" style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div className="avatar avatar-sm">You</div>
                            <span style={{ fontWeight: 700, color: 'var(--accent-primary)', fontSize: '1.5rem' }}>VS</span>
                            <div className="avatar avatar-sm" style={{ background: 'var(--accent-danger)' }}>{opponent.avatar}</div>
                            <span style={{ fontWeight: 600 }}>{opponent.name}</span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.3)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)' }}>
                            <Clock size={16} className={timeLeft < 60 ? 'text-danger' : ''} />
                            <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1.2rem', color: timeLeft < 60 ? 'var(--accent-danger)' : 'inherit' }}>{formatTime(timeLeft)}</span>
                        </div>

                        <button className="btn btn-danger btn-sm" onClick={() => setState('lobby')}>Forfeit</button>
                    </div>

                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', overflow: 'hidden' }}>
                        {/* Left: Question & Editor */}
                        <div className="glass-card-static" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
                            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <h3 style={{ fontWeight: 600 }}>{question.title}</h3>
                                    <span className="badge badge-success">{question.difficulty}</span>
                                </div>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                    {question.description}
                                </p>
                            </div>
                            <div style={{ flex: 1, position: 'relative' }}>
                                <textarea
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    style={{
                                        width: '100%', height: '100%', background: '#1e1e1e', color: '#d4d4d4', border: 'none',
                                        padding: '1rem', fontFamily: 'monospace', resize: 'none', outline: 'none', fontSize: '0.95rem'
                                    }}
                                    spellCheck={false}
                                />
                                <div style={{ position: 'absolute', bottom: '1rem', right: '1rem' }}>
                                    <button className="btn btn-primary" onClick={handleSubmit}>
                                        <Zap size={16} /> Submit Solution
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right: Opponent Progress (Simulated) */}
                        <div className="glass-card-static" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', inset: 0, filter: 'blur(4px)', opacity: 0.3, background: '#1e1e1e', pointerEvents: 'none' }}>
                                {/* Fake code background */}
                                <pre style={{ padding: '1rem', color: '#555', fontSize: '0.8rem' }}>
                                    {Array(30).fill('const x = Math.random();\nfunction solve() {\n  return x * 2;\n}').join('\n')}
                                </pre>
                            </div>

                            <div style={{ zIndex: 10, textAlign: 'center', width: '80%' }}>
                                <div className="avatar avatar-md" style={{ margin: '0 auto 1rem', background: 'var(--accent-danger)' }}>{opponent.avatar}</div>
                                <h3 style={{ marginBottom: '1rem' }}>{opponent.name} is coding...</h3>

                                <div style={{ width: '100%', height: 8, background: 'var(--bg-secondary)', borderRadius: 4, overflow: 'hidden' }}>
                                    <motion.div
                                        layout
                                        style={{
                                            height: '100%',
                                            width: `${opponentProgress}%`,
                                            background: 'var(--accent-danger)'
                                        }}
                                    />
                                </div>
                                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Progress: {opponentProgress}%</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 4. Result Screen */}
            {state === 'result' && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="glass-card" style={{ padding: '4rem', textAlign: 'center', maxWidth: 600 }}>
                        <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>
                            {result === 'win' ? '🏆' : '💀'}
                        </div>
                        <h1 className="heading-2" style={{ color: result === 'win' ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                            {result === 'win' ? 'Victory!' : 'Defeat'}
                        </h1>
                        <p className="text-secondary" style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
                            {result === 'win'
                                ? `You finished faster than ${opponent.name}. +50 XP gained!`
                                : `${opponent.name} solved it first. Better luck next time.`
                            }
                        </p>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button className="btn btn-primary" onClick={() => setState('matchmaking')}>Play Again</button>
                            <button className="btn btn-ghost" onClick={() => setState('lobby')}>Return to Lobby</button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
