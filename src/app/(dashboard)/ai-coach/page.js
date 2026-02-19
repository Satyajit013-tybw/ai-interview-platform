'use client';
import { useState, useRef, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { useLanguage } from '@/lib/LanguageContext';
import { motion } from 'framer-motion';
import { Send, Bot, User, Sparkles, MessageCircle, Trash2 } from 'lucide-react';

import SplineRobotAvatar from '@/components/SplineRobotAvatar'; // New robot avatar

const suggestedPrompts = [
  'How should I prepare for a behavioral interview?',
  'What are the best strategies for answering STAR questions?',
  'Help me improve my answer about leadership',
  'What questions should I ask the interviewer?',
  'How do I handle the "tell me about yourself" question?',
  'Tips for negotiating salary after getting an offer',
];

export default function AiCoachPage() {
  const { state } = useApp();
  const { t } = useLanguage();
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hi ${state.user.name.split(' ')[0]}! 👋 I'm your AI interview coach. I can help you with interview strategies, answer improvement, practice tips, and more. What would you like to work on today?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/coach', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history: messages.slice(-10) }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response || data.message }]);
    } catch {
      const responses = [
        `Great question! Here's my advice:\n\n1. **Preparation is key** - Research the company and role thoroughly\n2. **Practice STAR method** - Structure your behavioral answers\n3. **Be specific** - Use concrete examples from your experience\n4. **Show enthusiasm** - Convey genuine interest in the role\n\nWould you like me to elaborate on any of these points?`,
        `That's a common concern many candidates have. Here are some strategies:\n\n• **Take a pause** before answering to gather your thoughts\n• **Ask for clarification** if the question is unclear\n• **Bridge to your strengths** when possible\n• **Practice regularly** to build confidence\n\nShall we do a quick practice round?`,
        `Based on your practice history, I'd recommend focusing on:\n\n1. **Leadership examples** - You scored lower in this area\n2. **Quantifiable results** - Add more metrics to your answers\n3. **Follow-up questions** - Prepare 3-5 thoughtful questions\n\nYour communication skills are strong! Keep building on that foundation. Ready to practice?`,
      ];
      setMessages(prev => [...prev, { role: 'assistant', content: responses[Math.floor(Math.random() * responses.length)] }]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      <div className="page-header" style={{ flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">{t('AI Interview Coach')}</h1>
            <p className="page-subtitle">{t('Get personalized advice')}</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setMessages([messages[0]])}>
            <Trash2 size={14} /> {t('Clear Chat')}
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '1rem' }}>
        {messages.map((msg, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', maxWidth: msg.role === 'user' ? '80%' : '90%', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.role === 'assistant' && (
              <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: '1px solid var(--border-color)', background: '#000' }}>
                <SplineRobotAvatar />
              </div>
            )}
            <div style={{
              padding: '1rem 1.25rem', borderRadius: 'var(--radius-lg)',
              background: msg.role === 'user' ? 'var(--gradient-primary)' : 'var(--bg-secondary)',
              border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none',
              lineHeight: 1.7, fontSize: '0.9rem', whiteSpace: 'pre-wrap',
            }}>
              {msg.content}
            </div>
            {msg.role === 'user' && (
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--accent-primary)' }}>
                <User size={18} />
              </div>
            )}
          </motion.div>
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', background: '#000', flexShrink: 0 }}>
              <SplineRobotAvatar />
            </div>
            <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
              <div className="loading-dots">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts */}
      {messages.length <= 1 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: 'var(--space-md)', flexShrink: 0 }}>
          {suggestedPrompts.map((prompt, i) => (
            <button key={i} className="btn btn-ghost btn-sm" style={{ fontSize: '0.8rem' }} onClick={() => sendMessage(prompt)}>
              <Sparkles size={12} /> {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="chat-input-container" style={{ flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
          <textarea
            ref={inputRef}
            className="input textarea"
            style={{ minHeight: 44, maxHeight: 120, resize: 'none', flex: 1 }}
            placeholder="Ask your AI coach a question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button className="btn btn-primary btn-icon" disabled={!input.trim() || loading} onClick={() => sendMessage()} style={{ flexShrink: 0, height: 44, width: 44 }}>
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
