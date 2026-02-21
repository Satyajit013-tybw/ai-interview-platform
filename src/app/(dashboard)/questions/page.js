'use client';
import { useState, useMemo, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { useLanguage } from '@/lib/LanguageContext';
import { categories, difficulties, industries } from '@/data/questions';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Plus, Bookmark, BookmarkCheck, Star, Clock, BarChart2, X, ChevronDown, ChevronUp, Eye, EyeOff, Lightbulb } from 'lucide-react';

export default function QuestionsPage() {
  const { state } = useApp();
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [industry, setIndustry] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newQ, setNewQ] = useState({ text: '', category: 'Behavioral', difficulty: 'Medium' });
  const [customQuestions, setCustomQuestions] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Parse hardcoded data for filters, but data comes from DB
  // Actually, we should probably derive these from available data or keep hardcoded for now
  // keeping imports for categories/difficulties is fine as they are static enums mostly.

  // Fetch Questions
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await fetch('/api/questions');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setQuestions(data);
      } catch (err) {
        setError(err.message);
        // Fallback or show error
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  const allQuestions = [...questions, ...customQuestions];

  const filtered = useMemo(() => {
    return allQuestions.filter(q => {
      if (search && !q.text.toLowerCase().includes(search.toLowerCase()) && !q.tags?.some(t => t.includes(search.toLowerCase()))) return false;
      if (category !== 'All' && q.category !== category) return false;
      if (difficulty !== 'All' && q.difficulty !== difficulty) return false;
      if (industry !== 'All' && q.industry !== industry) return false;
      return true;
    });
  }, [search, category, difficulty, industry, customQuestions]);

  const handleCreateQuestion = () => {
    if (!newQ.text.trim()) return;
    const q = { id: `custom-${Date.now()}`, ...newQ, industry: 'General', role: 'Any', tags: ['custom'], timesUsed: 0, avgScore: 0 };
    setCustomQuestions(prev => [q, ...prev]);
    setNewQ({ text: '', category: 'Behavioral', difficulty: 'Medium' });
    setShowCreateModal(false);
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">{t('Question Bank')}</h1>
            <p className="page-subtitle">{t('Browse & Practice')}</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={18} /> {t('New Question')}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card-static" style={{ marginBottom: 'var(--space-xl)', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <Search size={16} color="var(--text-muted)" />
          <input placeholder="Search questions or tags..." value={search} onChange={(e) => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={14} /></button>}
        </div>
        <select className="input select" style={{ width: 'auto', minWidth: 140 }} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        <select className="input select" style={{ width: 'auto', minWidth: 130 }} value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="All">All Levels</option>
          {difficulties.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className="input select" style={{ width: 'auto', minWidth: 140 }} value={industry} onChange={(e) => setIndustry(e.target.value)}>
          <option value="All">All Industries</option>
          {industries.map(i => <option key={i}>{i}</option>)}
        </select>
      </div>

      {/* Question List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
        {filtered.map((q, i) => {
          const questionId = q.id || q._id;
          const isBookmarked = state.bookmarkedQuestions.includes(questionId);
          const isExpanded = expandedId === questionId;
          return (
            <motion.div
              key={questionId}
              className="glass-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.5) }}
              style={{ padding: '1.25rem 1.5rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '1rem', fontWeight: 500, lineHeight: 1.6, marginBottom: '0.75rem' }}>{q.text}</p>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className={`badge ${q.category === 'Behavioral' ? 'badge-primary' : q.category === 'Technical' ? 'badge-purple' : q.category === 'Situational' ? 'badge-warning' : 'badge-info'}`}>
                      {q.category}
                    </span>
                    <span className={`badge ${q.difficulty === 'Easy' ? 'badge-success' : q.difficulty === 'Medium' ? 'badge-warning' : 'badge-danger'}`}>
                      {q.difficulty}
                    </span>
                    {q.industry !== 'General' && <span className="tag">{q.industry}</span>}
                    {q.role !== 'Any' && <span className="tag">{q.role}</span>}
                    {q.tags?.map(t => <span key={t} className="tag">{t}</span>)}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                  <div style={{ textAlign: 'right', marginRight: '0.5rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12} /> {q.timesUsed}x</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}><BarChart2 size={12} /> {q.avgScore}%</div>
                  </div>
                  <button
                    className="btn btn-ghost btn-icon"
                    onClick={() => dispatch({ type: 'TOGGLE_BOOKMARK', payload: questionId })}
                    style={{ color: isBookmarked ? 'var(--accent-warning)' : 'var(--text-muted)' }}
                  >
                    {isBookmarked ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                  </button>
                </div>
              </div>

              {/* Show Answer Toggle */}
              {q.answer && (
                <div style={{ marginTop: '0.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : questionId)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: isExpanded ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      padding: '0.25rem 0',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    <Lightbulb size={15} />
                    {isExpanded ? 'Hide Answer' : 'Show Answer'}
                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{
                          marginTop: '0.75rem',
                          padding: '1rem 1.25rem',
                          background: 'rgba(99, 102, 241, 0.06)',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid rgba(99, 102, 241, 0.15)',
                          fontSize: '0.9rem',
                          lineHeight: 1.7,
                          color: 'var(--text-secondary)',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.8rem' }}>
                            <Lightbulb size={14} /> Sample Answer
                          </div>
                          {q.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon"><Search size={32} /></div>
          <h3 style={{ marginBottom: '0.5rem' }}>No questions found</h3>
          <p className="text-secondary">Try adjusting your filters or search query</p>
        </div>
      )}

      {/* Create Question Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
            <motion.div className="modal" onClick={e => e.stopPropagation()} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="modal-header">
                <h2 className="heading-5">Create Custom Question</h2>
                <button className="modal-close" onClick={() => setShowCreateModal(false)}><X size={18} /></button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="input-group">
                  <label>Question</label>
                  <textarea className="input textarea" placeholder="Type your interview question..." value={newQ.text} onChange={e => setNewQ({ ...newQ, text: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div className="input-group" style={{ flex: 1 }}>
                    <label>Category</label>
                    <select className="input select" value={newQ.category} onChange={e => setNewQ({ ...newQ, category: e.target.value })}>
                      {categories.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="input-group" style={{ flex: 1 }}>
                    <label>Difficulty</label>
                    <select className="input select" value={newQ.difficulty} onChange={e => setNewQ({ ...newQ, difficulty: e.target.value })}>
                      {difficulties.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <button className="btn btn-primary w-full" onClick={handleCreateQuestion}>Create Question</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
