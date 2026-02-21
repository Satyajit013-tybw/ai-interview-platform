'use client';
import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Heart, MessageCircle, Share2, Bookmark, BookmarkCheck, MoreHorizontal,
    ThumbsUp, Send, Image, Smile, TrendingUp, Award, Users, Star,
    Zap, Target, Clock, Plus, X, Filter
} from 'lucide-react';

import { useApp } from '@/lib/store';

const mockPosts = []; // Initial empty state, will load from API


const filters = ['All', 'Tips', 'Success Stories', 'Questions', 'Motivation'];

const tagColors = {
    'success-story': '#10b981',
    'tip': '#6366f1',
    'question': '#f59e0b',
    'motivation': '#ef4444',
    'behavioral': '#06b6d4',
    'technical': '#8b5cf6',
    'system-design': '#ec4899',
    'interview-prep': '#14b8a6',
    'progress': '#f97316',
    'hot-take': '#ef4444',
    'amazon': '#ff9900',
    'meta': '#1877f2',
    'community': '#10b981',
    'practice-rooms': '#6366f1',
    'feedback': '#06b6d4',
    'tips': '#6366f1',
};

export default function CommunityFeedPage() {
    const { t } = useLanguage();
    const { state } = useApp();
    const [posts, setPosts] = useState([]);
    const [stats, setStats] = useState({ members: 0, postsToday: 0, activeNow: 0, successStories: 0 });
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('All');
    const [newPost, setNewPost] = useState('');

    // Fetch posts and stats on mount
    useEffect(() => {
        async function fetchData() {
            try {
                const [postsRes, statsRes] = await Promise.all([
                    fetch('/api/community/posts'),
                    fetch('/api/community/stats')
                ]);

                if (postsRes.ok) {
                    const postsData = await postsRes.json();
                    setPosts(postsData);
                }
                if (statsRes.ok) {
                    const statsData = await statsRes.json();
                    if (statsData.success) {
                        setStats(statsData.stats);
                    }
                }
            } catch (err) {
                console.error("Failed to load community data", err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);
    const [showCompose, setShowCompose] = useState(false);
    const [commentInputs, setCommentInputs] = useState({});
    const [showComments, setShowComments] = useState({});

    const toggleLike = (postId) => {
        setPosts(prev => prev.map(p =>
            p.id === postId
                ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
                : p
        ));
    };

    const toggleBookmark = (postId) => {
        setPosts(prev => prev.map(p =>
            p.id === postId ? { ...p, bookmarked: !p.bookmarked } : p
        ));
    };

    const addPost = async () => {
        if (!newPost.trim()) return;

        // Optimistic update
        const tempId = Date.now();
        const postPayload = {
            author: state.user.name || 'Anonymous',
            userId: state.user.id || 'anonymous',
            avatar: (state.user.name || 'U').charAt(0).toUpperCase(),
            role: state.user.targetRole || 'Member',
            content: newPost,
            tags: ['community'],
        };

        try {
            const res = await fetch('/api/community/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(postPayload),
            });

            if (res.ok) {
                const savedPost = await res.json();
                setPosts(prev => [savedPost, ...prev]);
            }
        } catch (err) {
            console.error("Failed to post", err);
        }

        setNewPost('');
        setShowCompose(false);
    };

    const filteredPosts = activeFilter === 'All'
        ? posts
        : posts.filter(p => {
            const filterMap = {
                'Tips': ['tip', 'tips', 'hot-take'],
                'Success Stories': ['success-story'],
                'Questions': ['question'],
                'Motivation': ['motivation', 'progress'],
            };
            return p.tags.some(t => filterMap[activeFilter]?.includes(t));
        });

    return (
        <div>
            <div className="page-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 className="page-title">{t('Community Feed')}</h1>
                        <p className="page-subtitle">{t('Share your experience')}</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowCompose(true)}>
                        <Plus size={18} /> {t('Post')}
                    </button>
                </div>
            </div>

            {/* Compose Modal */}
            <AnimatePresence>
                {showCompose && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            zIndex: 1000,
                        }}
                        onClick={() => setShowCompose(false)}
                    >
                        <motion.div
                            className="glass-card-accent"
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            style={{ width: '100%', maxWidth: 520, padding: '2rem' }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h2 className="heading-4">Create Post</h2>
                                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowCompose(false)}><X size={18} /></button>
                            </div>
                            <textarea
                                className="input textarea"
                                style={{ minHeight: 120, marginBottom: '1rem' }}
                                placeholder="Share a tip, ask a question, or celebrate a win..."
                                value={newPost}
                                onChange={(e) => setNewPost(e.target.value)}
                                autoFocus
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span className="text-secondary" style={{ fontSize: '0.8rem' }}>{newPost.length} characters</span>
                                <button className="btn btn-primary" onClick={addPost} disabled={!newPost.trim()}>
                                    <Send size={16} /> Post
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats Bar */}
            <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
                {[
                    { icon: <Users size={20} />, label: 'Members', value: stats.members.toLocaleString(), color: '#6366f1' },
                    { icon: <MessageCircle size={20} />, label: 'Posts Today', value: stats.postsToday.toLocaleString(), color: '#06b6d4' },
                    { icon: <TrendingUp size={20} />, label: 'Active Now', value: stats.activeNow.toLocaleString(), color: '#10b981' },
                    { icon: <Award size={20} />, label: 'Success Stories', value: stats.successStories.toLocaleString(), color: '#f59e0b' },
                ].map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        className="glass-card-static"
                        style={{ padding: '1.25rem', textAlign: 'center' }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                    >
                        <div style={{ color: stat.color, marginBottom: '0.5rem' }}>{stat.icon}</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stat.value}</div>
                        <div className="text-secondary" style={{ fontSize: '0.75rem' }}>{stat.label}</div>
                    </motion.div>
                ))}
            </div>

            {/* Filters */}
            <div className="tabs" style={{ marginBottom: 'var(--space-xl)' }}>
                {filters.map(f => (
                    <button
                        key={f}
                        className={`tab ${activeFilter === f ? 'active' : ''}`}
                        onClick={() => setActiveFilter(f)}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {/* Posts */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)', maxWidth: 700 }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>Loading community feed...</div>
                ) : filteredPosts.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        No posts yet. Be the first to share!
                    </div>
                ) : (
                    filteredPosts.map((post, i) => (
                        <motion.div
                            key={post.id}
                            className="glass-card-static"
                            style={{ padding: '1.5rem' }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                        >
                            {/* Author */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                <div className="avatar" style={{ width: 42, height: 42, fontSize: '0.85rem', background: 'var(--gradient-primary)' }}>
                                    {post.avatar}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{post.author}</div>
                                    <div className="text-secondary" style={{ fontSize: '0.75rem' }}>{post.role} · {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Just now'}</div>
                                </div>
                            </div>

                            {/* Content */}
                            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, whiteSpace: 'pre-wrap', marginBottom: '0.75rem' }}>
                                {post.content}
                            </p>

                            {/* Tags */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                                {post.tags.map(tag => (
                                    <span
                                        key={tag}
                                        style={{
                                            fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: 12,
                                            background: `${tagColors[tag] || '#6366f1'}15`,
                                            color: tagColors[tag] || '#6366f1',
                                            fontWeight: 600,
                                        }}
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>

                            {/* Actions */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                                <button
                                    className={`btn btn-ghost btn-sm`}
                                    onClick={() => toggleLike(post.id)}
                                    style={{ color: post.liked ? '#ef4444' : undefined }}
                                >
                                    <Heart size={16} fill={post.liked ? '#ef4444' : 'none'} /> {post.likes}
                                </button>
                                <button
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => setShowComments(prev => ({ ...prev, [post.id]: !prev[post.id] }))}
                                >
                                    <MessageCircle size={16} /> {post.comments}
                                </button>
                                <button className="btn btn-ghost btn-sm">
                                    <Share2 size={16} /> {post.shares}
                                </button>
                                <div style={{ flex: 1 }} />
                                <button
                                    className="btn btn-ghost btn-icon btn-sm"
                                    onClick={() => toggleBookmark(post.id)}
                                    style={{ color: post.bookmarked ? 'var(--accent-warning)' : undefined }}
                                >
                                    {post.bookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                                </button>
                            </div>

                            {/* Comment Input */}
                            <AnimatePresence>
                                {showComments[post.id] && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        style={{ marginTop: '0.75rem', overflow: 'hidden' }}
                                    >
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <input
                                                className="input"
                                                style={{ flex: 1, height: 36, fontSize: '0.85rem' }}
                                                placeholder="Write a comment..."
                                                value={commentInputs[post.id] || ''}
                                                onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && commentInputs[post.id]?.trim()) {
                                                        setPosts(prev => prev.map(p => p.id === post.id ? { ...p, comments: p.comments + 1 } : p));
                                                        setCommentInputs(prev => ({ ...prev, [post.id]: '' }));
                                                    }
                                                }}
                                            />
                                            <button
                                                className="btn btn-primary btn-sm"
                                                style={{ height: 36 }}
                                                onClick={() => {
                                                    if (commentInputs[post.id]?.trim()) {
                                                        setPosts(prev => prev.map(p => p.id === post.id ? { ...p, comments: p.comments + 1 } : p));
                                                        setCommentInputs(prev => ({ ...prev, [post.id]: '' }));
                                                    }
                                                }}
                                            >
                                                <Send size={14} />
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )))}
            </div>
        </div>
    );
}
