'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { useLanguage } from '@/lib/LanguageContext';
import { categories, difficulties, careerTracks } from '@/data/questions';
import { motion } from 'framer-motion';
import { Play, Clock, HelpCircle, Zap, Settings, Mic, Video, Brain, ArrowRight, Globe, Cpu, Briefcase, Landmark, GraduationCap, Rocket, Laptop, Users, TrendingUp, ShieldAlert } from 'lucide-react';

// ... (existing code)

const languages = [
  { code: 'en-US', label: 'English (US)', flag: '🇺🇸' },
  { code: 'hi-IN', label: 'Hindi', flag: '🇮🇳' },
  { code: 'en-IN', label: 'English (India)', flag: '🇮🇳' },
  { code: 'bn-IN', label: 'Bengali', flag: '🇮🇳' },
  { code: 'ta-IN', label: 'Tamil', flag: '🇮🇳' },
  { code: 'te-IN', label: 'Telugu', flag: '🇮🇳' },
  { code: 'mr-IN', label: 'Marathi', flag: '🇮🇳' },
  { code: 'es-ES', label: 'Spanish', flag: '🇪🇸' },
  { code: 'fr-FR', label: 'French', flag: '🇫🇷' },
  { code: 'de-DE', label: 'German', flag: '🇩🇪' },
];

// Helper to get icon component
const getIcon = (name) => {
  const icons = {
    Settings: <Settings size={24} />,
    Cpu: <Cpu size={24} />,
    Briefcase: <Briefcase size={24} />,
    Landmark: <Landmark size={24} />,
    GraduationCap: <GraduationCap size={24} />,
    Rocket: <Rocket size={24} />,
    Laptop: <Laptop size={24} />,
    Users: <Users size={24} />,
  };
  return icons[name] || <Settings size={24} />;
};

const durations = [
  { value: 5, label: '5 min', desc: 'Rapid fire' },
  { value: 15, label: '15 min', desc: 'Quick warmup' },
  { value: 30, label: '30 min', desc: 'Standard practice' },
  { value: 45, label: '45 min', desc: 'Deep practice' },
  { value: 60, label: '60 min', desc: 'Full interview' },
];

export default function InterviewSetupPage() {
  const router = useRouter();
  const { dispatch } = useApp();
  const { language: globalLanguage, t } = useLanguage();
  const [selectedTrack, setSelectedTrack] = useState('general');
  const [duration, setDuration] = useState(30);
  const [questionCount, setQuestionCount] = useState(8);
  const [difficulty, setDifficulty] = useState('Medium');
  const [language, setLanguage] = useState('en-US');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [confidenceMode, setConfidenceMode] = useState(false);
  const [strictMode, setStrictMode] = useState(false);

  // Sync with global language setting
  useEffect(() => {
    if (globalLanguage) {
      const map = {
        'English': 'en-US',
        'Hindi': 'hi-IN',
        'Spanish': 'es-ES',
        'French': 'fr-FR',
        'German': 'de-DE',
      };
      const code = map[globalLanguage];
      if (code) setLanguage(code);
    }
  }, [globalLanguage]);

  const startInterview = () => {
    if (!selectedTrack) return;
    const sessionId = `session-${Date.now()}`;
    dispatch({
      type: 'SET_CURRENT_INTERVIEW',
      payload: {
        id: sessionId,
        type: selectedTrack, // Storing track as 'type' for simplicity in session
        duration,
        questionCount,
        difficulty,
        language,
        voiceEnabled,
        videoEnabled,
        confidenceMode,
        strictMode, // Anti-cheating mode
      }
    });
    // Persist to session storage for refresh safety
    sessionStorage.setItem('currentInterview', JSON.stringify({
      id: sessionId,
      type: selectedTrack,
      duration,
      questionCount,
      difficulty,
      language,
      voiceEnabled,
      videoEnabled,
      confidenceMode,
      strictMode
    }));
    router.push(`/interview/${sessionId}`);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('Start Practice Interview')}</h1>
        <p className="page-subtitle">{t('Configure your interview session and begin practicing')}</p>
      </div>

      {/* Career Track Selection */}
      <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>{t('Choose Your Path')}</h2>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--space-md)', marginBottom: 'var(--space-2xl)' }}>
        {careerTracks.map((track, i) => (
          <motion.div
            key={track.id}
            className={`glass-card ${selectedTrack === track.id ? 'glass-card-accent' : ''}`}
            style={{ cursor: 'pointer', textAlign: 'center', border: selectedTrack === track.id ? `2px solid ${track.color}` : undefined }}
            onClick={() => setSelectedTrack(track.id)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ scale: 1.03 }}
          >
            <div style={{ width: 56, height: 56, borderRadius: 14, background: `${track.color}15`, color: track.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              {getIcon(track.icon)}
            </div>
            <h3 style={{ fontWeight: 600, marginBottom: 4 }}>{t(track.label)}</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{track.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-2" style={{ gap: 'var(--space-xl)', marginBottom: 'var(--space-2xl)' }}>
        {/* Duration */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={18} /> {t('Duration')}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
            {durations.map(d => (
              <button
                key={d.value}
                className={`btn ${duration === d.value ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flexDirection: 'column', padding: '1rem 0.5rem', height: 'auto' }}
                onClick={() => setDuration(d.value)}
                suppressHydrationWarning
              >
                <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>{d.label}</span>
                <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>{d.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={18} /> {t('Settings')}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label>{t('Number of Questions')}</label>
              <input type="number" className="input" min={1} max={20} value={questionCount} onChange={(e) => setQuestionCount(parseInt(e.target.value) || 4)} suppressHydrationWarning />
            </div>

            <div className="input-group">
              <label>{t('Language')}</label>
              <div className="relative">
                <select
                  className="input select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  suppressHydrationWarning
                  style={{ paddingLeft: '2.5rem' }}
                >
                  {languages.map(l => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
                <div style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                  {languages.find(l => l.code === language)?.flag}
                </div>
              </div>
            </div>

            <div className="input-group">
              <label>{t('Difficulty')}</label>
              <select className="input select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} suppressHydrationWarning>
                {difficulties.map(d => <option key={d}>{t(d) || d}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', flex: 1, padding: '0.75rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <input type="checkbox" checked={voiceEnabled} onChange={() => setVoiceEnabled(!voiceEnabled)} style={{ accentColor: 'var(--accent-primary)' }} />
                <Mic size={16} /> {t('Voice')}
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', flex: 1, padding: '0.75rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <input type="checkbox" checked={videoEnabled} onChange={() => setVideoEnabled(!videoEnabled)} style={{ accentColor: 'var(--accent-primary)' }} />
                <Video size={16} /> {t('Video')}
              </label>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '1rem', background: confidenceMode ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: confidenceMode ? '1px solid var(--accent-success)' : '1px solid var(--border-color)', transition: 'all 0.2s' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '50%', background: confidenceMode ? 'var(--accent-success)' : 'var(--bg-elevated)', color: confidenceMode ? 'white' : 'var(--text-muted)' }}>
                <TrendingUp size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: confidenceMode ? 'var(--accent-success)' : 'var(--text-primary)' }}>{t('Confidence Mode')}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('Gentle questions, no timer stress, encouraging feedback.')}</div>
              </div>
              <input type="checkbox" checked={confidenceMode} onChange={() => { setConfidenceMode(!confidenceMode); if (!confidenceMode) setStrictMode(false); }} style={{ width: 20, height: 20, accentColor: 'var(--accent-success)' }} />
            </label>

            {/* Strict Mode Toggle */}
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '1rem', background: strictMode ? 'rgba(239, 68, 68, 0.1)' : 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: strictMode ? '1px solid var(--accent-danger)' : '1px solid var(--border-color)', transition: 'all 0.2s' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '50%', background: strictMode ? 'var(--accent-danger)' : 'var(--bg-elevated)', color: strictMode ? 'white' : 'var(--text-muted)' }}>
                <ShieldAlert size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: strictMode ? 'var(--accent-danger)' : 'var(--text-primary)' }}>{t('Strict Mode')}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('Anti-cheating enabled: No copy/paste, no tab switching.')}</div>
              </div>
              <input type="checkbox" checked={strictMode} onChange={() => { setStrictMode(!strictMode); if (!strictMode) setConfidenceMode(false); }} style={{ width: 20, height: 20, accentColor: 'var(--accent-danger)' }} />
            </label>
          </div>
        </div>
      </div>

      {/* Start Button */}
      <motion.button
        className="btn btn-primary btn-lg w-full"
        style={{ padding: '1.25rem', fontSize: '1.1rem', maxWidth: 500, margin: '0 auto', display: 'flex' }}
        disabled={!selectedTrack}
        onClick={startInterview}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Play size={22} /> {t('Start Interview')} <ArrowRight size={18} />
      </motion.button>
    </div>
  );
}
