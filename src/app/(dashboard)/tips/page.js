'use client';
import { useState, useMemo } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bookmark, BookmarkCheck, Lightbulb, TrendingUp, Mic, Code, Briefcase, Smile, CheckCircle } from 'lucide-react';

const tipsData = [
    { id: 1, category: 'Behavioral', title: 'Master the STAR Method', content: 'Situation, Task, Action, Result. Use this framework for every story-based question to ensure your answer is structured and impactful.' },
    { id: 2, category: 'Behavioral', title: 'Prepare Your "Weakness"', content: 'Choose a real weakness that isn\'t fatal to the role. Focus 80% of your answer on how you are actively working to improve it.' },
    { id: 3, category: 'Technical', title: 'Clarify Before Coding', content: 'Never jump straight to coding. Ask about constraints, edge cases, and input formats. It shows maturity and prevents defects.' },
    { id: 4, category: 'Technical', title: 'Talk While You Code', content: 'Your thought process is just as important as the solution. Explain your approach, tradeoffs, and why you chose a specific data structure.' },
    { id: 5, category: 'Body Language', title: 'Eye Contact on Camera', content: 'Look at the camera lens, not the screen, to simulate eye contact. It builds better rapport with your interviewer.' },
    { id: 6, category: 'Body Language', title: 'Posture Matters', content: 'Sit up straight and lean slightly forward. It communicates engagement and energy. Avoid crossing arms which can look defensive.' },
    { id: 7, category: 'Negotiation', title: 'Never Give the First Number', content: 'Let the recruiter state the range first. If pressed, give a salary range based on market research, not a specific number.' },
    { id: 8, category: 'Negotiation', title: 'Negotiate Total Comp', content: 'Don\'t focus only on base salary. Signing bonuses, equity, and benefits are often more flexible levers for the company.' },
    { id: 9, category: 'Resume', title: 'Quantify Your Impact', content: 'Every bullet point should have a number. "Improved performance" is weak; "Reduced load times by 40%" is strong.' },
    { id: 10, category: 'Resume', title: 'Tailor to the JD', content: 'Use keywords from the job description. ATS systems (and recruiters) scan for these specific terms.' },
    { id: 11, category: 'Remote Setup', title: 'Lighting is Key', content: 'Face a window or getting a ring light. Good lighting makes you look more professional and trustworthy.' },
    { id: 12, category: 'Mindset', title: 'Interview the Interviewer', content: 'Remember, you are assessing them too. Ask thoughtful questions about culture and challenges to show you are serious.' },
];

const categories = ['All', 'Behavioral', 'Technical', 'Body Language', 'Negotiation', 'Resume', 'Mindset'];

const categoryIcons = {
    'Behavioral': <Mic size={18} />,
    'Technical': <Code size={18} />,
    'Body Language': <Smile size={18} />,
    'Negotiation': <TrendingUp size={18} />,
    'Resume': <Briefcase size={18} />,
    'Mindset': <Lightbulb size={18} />,
    'Remote Setup': <CheckCircle size={18} />
};

export default function TipsPage() {
    const { t } = useLanguage();
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [bookmarked, setBookmarked] = useState({});

    const toggleBookmark = (id) => {
        setBookmarked(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const filteredTips = useMemo(() => {
        return tipsData.filter(tip => {
            const matchesSearch = tip.title.toLowerCase().includes(search.toLowerCase()) || tip.content.toLowerCase().includes(search.toLowerCase());
            const matchesCategory = activeCategory === 'All' || tip.category === activeCategory;
            return matchesSearch && matchesCategory;
        });
    }, [search, activeCategory]);

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">{t('Interview Tips Library')}</h1>
                <p className="page-subtitle">{t('Curated advice for every stage of the process')}</p>
            </div>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: 'var(--space-xl)', alignItems: 'center' }}>
                <div className="search-bar" style={{ flex: 1, minWidth: 300 }}>
                    <Search size={16} color="var(--text-muted)" />
                    <input
                        placeholder="Search tips (e.g. 'salary', 'coding')..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem', maxWidth: '100%' }}>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            className={`btn btn-sm ${activeCategory === cat ? 'btn-primary' : 'btn-ghost'}`}
                            style={{ whiteSpace: 'nowrap' }}
                            onClick={() => setActiveCategory(cat)}
                        >
                            {cat !== 'All' && categoryIcons[cat]} {cat}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 'var(--space-lg)' }}>
                <AnimatePresence>
                    {filteredTips.map((tip, i) => (
                        <motion.div
                            key={tip.id}
                            className="glass-card"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            layout
                            transition={{ duration: 0.2 }}
                            style={{ display: 'flex', flexDirection: 'column' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <span className="badge badge-primary" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                    {categoryIcons[tip.category] || <Lightbulb size={14} />} {tip.category}
                                </span>
                                <button
                                    className="btn btn-ghost btn-icon btn-sm"
                                    onClick={() => toggleBookmark(tip.id)}
                                    style={{ color: bookmarked[tip.id] ? 'var(--accent-warning)' : 'var(--text-muted)' }}
                                >
                                    {bookmarked[tip.id] ? <BookmarkCheck size={20} fill="var(--accent-warning)" /> : <Bookmark size={20} />}
                                </button>
                            </div>

                            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>{tip.title}</h3>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, flex: 1 }}>{tip.content}</p>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {filteredTips.length === 0 && (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                    <p>No tips found for "{search}". Try a different keyword.</p>
                </div>
            )}
        </div>
    );
}
