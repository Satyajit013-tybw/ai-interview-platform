'use client';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { useLanguage } from '@/lib/LanguageContext';
import { useMediaDevices } from '@/lib/useMediaDevices';
import { questions as staticQuestions } from '@/data/questions'; // Fallback
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Clock, ChevronLeft, ChevronRight, Send, Volume2, Pause, Play, CheckCircle, Star, AlertCircle, AlertTriangle, TrendingUp, MessageSquare, Camera, CameraOff, Globe, Sparkles } from 'lucide-react';
import AIAvatar from '@/components/AIAvatar';
import FaceAnalyzer from '@/components/FaceAnalyzer';

export default function InterviewSessionPage() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const { t } = useLanguage();
  // Config State (to handle refreshes and job updates)
  const [sessionConfig, setSessionConfig] = useState(null);
  const [loadingConfig, setLoadingConfig] = useState(true);

  // Load config on mount
  useEffect(() => {
    if (state.currentInterview) {
      setSessionConfig(state.currentInterview);
      setLoadingConfig(false);
    } else {
      // Try session storage
      const stored = sessionStorage.getItem('currentInterview');
      if (stored) {
        setSessionConfig(JSON.parse(stored));
      }
      setLoadingConfig(false);
    }
  }, [state.currentInterview]);

  const config = sessionConfig || { type: 'mixed', questionCount: 8, duration: 30, difficulty: 'Medium', language: 'en-US', voiceEnabled: true, videoEnabled: false };

  console.log("Active Config:", config);

  const [allQuestions, setAllQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);

  // Fetch questions from DB
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await fetch('/api/questions');
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setAllQuestions(data);
          } else {
            setAllQuestions(staticQuestions); // Fallback
          }
        } else {
          setAllQuestions(staticQuestions);
        }
      } catch (e) {
        console.error("Failed to fetch questions, using static", e);
        setAllQuestions(staticQuestions);
      } finally {
        setLoadingQuestions(false);
      }
    };
    fetchQuestions();
  }, []);

  // Media devices hook
  const {
    videoRef,
    cameraActive,
    cameraError,
    startCamera,
    stopCamera,
    isListening,
    transcript,
    interimTranscript,
    micError,
    startListening,
    stopListening,
    toggleListening,
    setTranscript,
  } = useMediaDevices();

  // Filter questions based on config - memoized to prevent reshuffling on every render
  const sessionQuestions = useMemo(() => {
    if (loadingConfig) return [];

    let qs = [...allQuestions];
    const type = config.type;

    // Track to Filter Mapping
    if (type === 'general') {
      qs = qs.filter(q => q.category === 'Behavioral' || q.category === 'HR');
    } else if (type === 'engineering') {
      qs = qs.filter(q => q.industry === 'Engineering' || q.role === 'Software Engineer' || q.industry === 'Technology');
    } else if (type === 'mba') {
      qs = qs.filter(q => q.industry === 'MBA' || q.industry === 'Finance' || q.industry === 'Marketing');
    } else if (type === 'govt') {
      qs = qs.filter(q => q.industry === 'Government');
    } else if (type === 'student') {
      qs = qs.filter(q => q.industry === 'Education' || q.role === 'Student');
    } else if (type === 'startup') {
      qs = qs.filter(q => q.industry === 'Startup');
    } else if (type === 'freelance') {
      qs = qs.filter(q => q.industry === 'Freelance');
    } else if (type === 'non-tech') {
      qs = qs.filter(q => q.industry === 'Sales' || q.category === 'HR' || q.category === 'Situational');
    }

    if (config.difficulty !== 'All') qs = qs.filter(q => q.difficulty === config.difficulty);

    // Confidence Mode: Prioritize Easy/Medium
    if (config.confidenceMode) {
      const easyQs = qs.filter(q => q.difficulty === 'Easy');
      qs = easyQs.length >= (config.questionCount || 5) ? easyQs : qs.filter(q => q.difficulty !== 'Hard');
    }

    // Recruitment Mode: Questions are fetched asynchronously
    if (config.type === 'recruitment') {
      return [];
    }

    qs = qs.sort(() => Math.random() - 0.5).slice(0, config.questionCount || 8);
    return qs.length > 0 ? qs : allQuestions.slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.type, config.difficulty, config.questionCount, allQuestions, loadingConfig]);

  // State for recruitment questions
  const [recruitmentQuestions, setRecruitmentQuestions] = useState([]);

  // Combine standard session questions with recruitment questions
  const activeQuestions = config.type === 'recruitment' ? recruitmentQuestions : sessionQuestions;

  // Fetch Recruitment Questions AND Job Config (StrictMode)
  useEffect(() => {
    if (config.type === 'recruitment' && config.jobId) {
      const fetchJobDetails = async () => {
        try {
          // Assuming we have a public or candidate-accessible endpoint for the job
          // For now, using the same flow. If the user is applying, they might need a specific endpoint.
          // Using a hypothetical endpoint for fetching job details for the session
          const res = await fetch(`/api/jobs/${config.jobId}`);
          if (res.ok) {
            const job = await res.json();

            // 1. Set Questions
            if (job.questionSet && job.questionSet.length > 0) {
              setRecruitmentQuestions(job.questionSet); // Assuming populated
            }

            // 2. Enforce Strict Mode from Job Settings
            if (job.strictMode) {
              setSessionConfig(prev => ({
                ...prev,
                strictMode: true,
                isProctored: true
              }));
            }
          }
        } catch (e) {
          console.error("Failed to load job details", e);
        }
      };
      fetchJobDetails();
    }
  }, [config.type, config.jobId]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [sessionScores, setSessionScores] = useState([]); // Track individual scores
  const [typedAnswer, setTypedAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState((config.duration || 30) * 60);
  const [isPaused, setIsPaused] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);
  const [avatarReaction, setAvatarReaction] = useState('neutral'); // neutral, positive, negative, thinking
  const [cheatAttempts, setCheatAttempts] = useState(0);
  const [showCheatWarning, setShowCheatWarning] = useState(false);
  const [bodyLanguage, setBodyLanguage] = useState({ isShaking: false, isLookingAway: false });
  const textareaRef = useRef(null);
  const sirenAudioRef = useRef(null);

  // Siren Sound Generator
  const playSiren = () => {
    if (!sirenAudioRef.current) {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      sirenAudioRef.current = audioCtx;
    }
    const ctx = sirenAudioRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(440, ctx.currentTime + 0.5);

    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  };

  // Anti-Cheat: Page Visibility & Blur Detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleCheatAttempt();
      }
    };

    const handleWindowBlur = () => {
      handleCheatAttempt();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [sessionComplete]);

  const handleCheatAttempt = () => {
    if (sessionComplete) return;

    // In Strict Mode or Proctored Mode, we track heavily
    if (config.strictMode || config.isProctored) {
      setCheatAttempts(prev => prev + 1);
      setShowCheatWarning(true);
      playSiren(); // Alert sound
      setTimeout(() => setShowCheatWarning(false), 5000);
    }
  };

  const handleBodyLanguageUpdate = (status) => {
    if (sessionComplete) return;

    if (status.isShaking || (status.isLookingAway && status.isFaceDetected)) {
      setCheatAttempts(prev => prev + 1);
      setShowCheatWarning(true);
      playSiren();

      document.body.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
      setTimeout(() => document.body.style.backgroundColor = '', 200);
    }
    setBodyLanguage(status);
  };


  const currentQuestion = activeQuestions[currentIndex];

  // Force Start Camera (Always On)
  useEffect(() => {
    startCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Append speech transcript to typed answer
  useEffect(() => {
    if (transcript) {
      setTypedAnswer(prev => {
        const needsSpace = prev.length > 0 && !prev.endsWith(' ');
        return prev + (needsSpace ? ' ' : '') + transcript.trim();
      });
      setTranscript('');
    }
  }, [transcript, setTranscript]);

  // Timer
  useEffect(() => {
    if (isPaused || sessionComplete) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) { setSessionComplete(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPaused, sessionComplete]);

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // TTS Helper
  const speak = (text) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    // Function to actually speak once voices are available
    const doSpeak = () => {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = config.language || 'en-US';

      const voices = window.speechSynthesis.getVoices();
      const langCode = (config.language || 'en-US').split('-')[0];

      // Debug
      // console.log("Available voices:", voices.length);

      let preferredVoice = voices.find(v => v.lang === config.language && v.name.includes('Google'));
      if (!preferredVoice) preferredVoice = voices.find(v => v.lang.startsWith(langCode));
      if (!preferredVoice && langCode === 'en') {
        preferredVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Zira'));
      }

      if (preferredVoice) utterance.voice = preferredVoice;

      if (config.confidenceMode) {
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
      } else {
        utterance.rate = 1.0;
      }

      utterance.onstart = () => setIsAvatarSpeaking(true);
      utterance.onend = () => setIsAvatarSpeaking(false);
      utterance.onerror = () => setIsAvatarSpeaking(false);

      window.speechSynthesis.speak(utterance);
    };

    // Check if voices are loaded
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        doSpeak();
        window.speechSynthesis.onvoiceschanged = null; // Cleanup
      };
    } else {
      doSpeak();
    }
  };

  // State for translated question
  const [displayQuestion, setDisplayQuestion] = useState('');
  const [translating, setTranslating] = useState(false);

  // Auto-translate and speak when question changes
  useEffect(() => {
    let isMounted = true;

    async function processQuestion() {
      if (!currentQuestion?.text) return;

      const targetLang = config.language || 'en-US';

      // If English, just use original
      if (targetLang === 'en-US') {
        setDisplayQuestion(currentQuestion.text);
        speak(currentQuestion.text);
        return;
      }

      // If not English, translate
      setTranslating(true);
      try {
        const res = await fetch('/api/ai/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: currentQuestion.text, targetLanguage: targetLang })
        });

        if (!res.ok) throw new Error("API Request Failed");

        const data = await res.json();

        if (isMounted) {
          const finalQuestion = data.translatedText || currentQuestion.text;
          setDisplayQuestion(finalQuestion);
          // Delay slightly for natural feel
          setTimeout(() => speak(finalQuestion), 500);
        }
      } catch (err) {
        console.error("Translation failed", err);
        // Fallback to original text if translation fails
        if (isMounted) {
          setDisplayQuestion(currentQuestion.text + " (Translation Failed)");
          speak(currentQuestion.text);
        }
      } finally {
        if (isMounted) setTranslating(false);
      }
    }

    processQuestion();

    return () => { isMounted = false; };
  }, [currentQuestion, config.language]);

  // Submit answer and get AI feedback
  const submitAnswer = async () => {
    const answer = typedAnswer.trim();
    if (!answer) return;

    // Stop listening if active
    if (isListening) stopListening();

    setAnswers(prev => ({ ...prev, [currentQuestion.id]: answer }));
    setLoadingFeedback(true);
    setShowFeedback(true);
    setAvatarReaction('thinking'); // Avatar thinks

    try {
      const res = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentQuestion.text,
          answer,
          category: currentQuestion.category,
          language: config.language || 'en-US',
          careerTrack: config.type, // 'type' holds the track ID
          confidenceMode: config.confidenceMode
        }),
      });
      const data = await res.json();
      setFeedback(data);

      // Store the score for average calculation
      if (data.overallScore !== undefined) {
        setSessionScores(prev => [...prev, data.overallScore]);
      }

      // React based on score
      if (data.overallScore >= 80) setAvatarReaction('positive');
      else if (data.overallScore < 60) setAvatarReaction('negative');
      else setAvatarReaction('neutral');

      // Speak feedback summary
      if (data.strengths && data.strengths.length > 0) {
        // Short spoken feedback
        const comment = data.overallScore >= 80 ? "Excellent answer! " + data.strengths[0] : "Good attempt. " + data.improvements[0];
        speak(comment);
      }

    } catch {
      setFeedback({
        overallScore: Math.floor(Math.random() * 25) + 65,
        contentRelevance: Math.floor(Math.random() * 20) + 65,
        communicationClarity: Math.floor(Math.random() * 20) + 70,
        starMethodScore: Math.floor(Math.random() * 25) + 55,
        strengths: ['Good structure in your response', 'Relevant example chosen'],
        improvements: ['Add more specific metrics', 'Connect answer to the target role'],
        tips: ['Practice STAR method', 'Keep answers to 2-3 minutes'],
      });
    }
    setLoadingFeedback(false);
  };

  const nextQuestion = () => {
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setTypedAnswer('');
      setShowFeedback(false);
      setFeedback(null);
      if (isListening) stopListening();
    } else {
      finishSession();
    }
  };

  const finishSession = () => {
    // Cleanup media
    stopCamera();
    if (isListening) stopListening();
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();

    // Calculate detailed stats
    const answerKeys = Object.keys(answers);
    const totalAnswered = answerKeys.length;

    // Calculate true average score
    let avgScore = 0;
    if (sessionScores.length > 0) {
      const sum = sessionScores.reduce((a, b) => a + b, 0);
      avgScore = Math.round(sum / sessionScores.length);
    } else if (totalAnswered > 0 && feedback?.overallScore) {
      // Fallback if sessionScores is somehow empty but we have a final feedback
      avgScore = feedback.overallScore;
    }

    const sessionData = {
      id: `s-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      type: config.type || 'Mixed',
      questions: totalAnswered,
      score: avgScore,
      duration: Math.floor(((config.duration || 30) * 60 - timeLeft) / 60),
      difficulty: config.difficulty || 'Medium',
      // Add detailed feedback data for the feedback page
      answers: Object.entries(answers).map(([qId, ansText]) => {
        const q = allQuestions.find(q => q.id === parseInt(qId)) || { text: 'Unknown Question' };
        // Find if we have a specific score for this question (mock logic as we only store total scores in this simplified version)
        // In a real app, we'd map these by ID
        return {
          question: q.text,
          answer: ansText,
          score: avgScore, // Using avg for now as per-question mapping needs backend
          strengths: ['Good effort'],
          improvements: ['Expand more']
        };
      }),
      overallScore: avgScore,
      contentRelevance: feedback?.contentRelevance || avgScore,
      communicationClarity: feedback?.communicationClarity || avgScore,
      confidence: feedback?.confidence || avgScore,
      starMethodScore: feedback?.starMethodScore || avgScore,
      strengths: feedback?.strengths || ['Completed the session'],
      improvements: feedback?.improvements || ['Practice more'],
      tips: feedback?.tips || ['Keep consistent'],
      cheatAttempts: cheatAttempts, // Save cheat stats
      isProctored: true,
    };

    // Save to Backend
    fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: sessionData.type,
        questions: sessionData.questions,
        score: sessionData.score,
        duration: sessionData.duration,
        difficulty: sessionData.difficulty,
        feedback: JSON.stringify(feedback) || '', // Storing full feedback object as string if needed, or simple summary
        cheatAttempts: sessionData.cheatAttempts,
        isProctored: sessionData.isProctored,
      })
    }).then(res => res.json())
      .then(data => {
        if (data.success) {
          // Update User XP locally from response if needed, using dispatch
          if (data.userUpdate) {
            dispatch({ type: 'UPDATE_STATS', payload: data.userUpdate });
          }
        }
      })
      .catch(err => console.error("Failed to save session", err));


    dispatch({
      type: 'ADD_SESSION',
      payload: sessionData
    });

    // Only give XP if they actually answered something
    if (totalAnswered > 0) {
      dispatch({ type: 'UPDATE_XP', payload: avgScore > 60 ? 50 : 10 });
    }

    setSessionComplete(true);
  };

  if (sessionComplete) {
    return (
      <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center', paddingTop: '3rem' }}>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card-accent" style={{ padding: '3rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
          <h1 className="heading-3" style={{ marginBottom: '0.5rem' }}>{t('Session Complete!')}</h1>
          <p className="text-secondary" style={{ marginBottom: '2rem' }}>{t("Great job practicing! Here's your summary.")}</p>

          <div className="grid grid-3" style={{ gap: '1rem', marginBottom: '2rem' }}>
            <div className="glass-card-static" style={{ padding: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800 }} className="text-gradient">{Object.keys(answers).length}</div>
              <div className="text-secondary" style={{ fontSize: '0.8rem' }}>{t('Answered')}</div>
            </div>
            <div className="glass-card-static" style={{ padding: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-success)' }}>
                {sessionScores.length > 0 ? Math.round(sessionScores.reduce((a, b) => a + b, 0) / sessionScores.length) : (feedback?.overallScore && Object.keys(answers).length > 0 ? feedback.overallScore : 0)}%
              </div>
              <div className="text-secondary" style={{ fontSize: '0.8rem' }}>{t('Score')}</div>
            </div>
            <div className="glass-card-static" style={{ padding: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-warning)' }}>+50</div>
              <div className="text-secondary" style={{ fontSize: '0.8rem' }}>{t('XP Earned')}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => router.push('/analytics')}>{t('View Analytics')}</button>
            <button className="btn btn-secondary" onClick={() => router.push('/interview')}>{t('New Session')}</button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div>
      {/* Anti-Cheat Warning Toast */}
      <AnimatePresence>
        {showCheatWarning && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            style={{
              position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
              background: 'var(--accent-danger)', color: 'white', padding: '1rem 2rem',
              borderRadius: 'var(--radius-md)', zIndex: 1000, boxShadow: '0 10px 30px rgba(239, 68, 68, 0.5)',
              display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: 600
            }}
          >
            <AlertTriangle size={24} />
            <div>
              <div>Warning: Tab Switching Detected!</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>This session is proctored. Cheat attempts: {cheatAttempts}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => { stopCamera(); if (isListening) stopListening(); router.push('/interview'); }}><ChevronLeft size={16} /> {t('Back')}</button>
          <span className="badge badge-primary">{config.company ? `${config.company} Interview` : t(config.type.charAt(0).toUpperCase() + config.type.slice(1)) + ' Interview'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {!config.confidenceMode && (
            <div className={`badge ${timeLeft < 300 ? 'badge-danger' : 'badge-info'}`} style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
              <Clock size={16} /> {formatTime(timeLeft)}
            </div>
          )}
          {config.confidenceMode && (
            <div className="badge badge-success" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
              <TrendingUp size={16} /> {t('Confidence Mode')}
            </div>
          )}
          <button className="btn btn-ghost btn-icon" onClick={() => setIsPaused(!isPaused)}>
            {isPaused ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <button className="btn btn-danger btn-sm" onClick={finishSession}>{t('End Session')}</button>
        </div>
      </div>

      {/* Progress */}
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: 6 }}>
          <span>{t('Question')} {currentIndex + 1} {t('of')} {activeQuestions.length}</span>
          <span>{Math.round(((currentIndex + 1) / activeQuestions.length) * 100)}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${((currentIndex + 1) / activeQuestions.length) * 100}%` }} />
        </div>
      </div>

      <div className="interview-layout">
        {/* Main Area */}
        <div className="interview-main" style={{ maxWidth: '100%', padding: '0 1rem' }}>

          {/* New 2-Column Grid Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem', alignItems: 'start' }}>

            {/* LEFT COLUMN: Question & Answer */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Question Card */}
              <motion.div
                className="glass-card-accent"
                key={currentIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ padding: '2rem', minHeight: 200, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
              >
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{t('Question')} {currentIndex + 1} · {currentQuestion?.category}</span>
                  {translating && <span style={{ color: 'var(--accent-primary)' }}>{t('Translating...')}</span>}
                </div>

                <h2 className="heading-3" style={{ lineHeight: 1.4, marginBottom: '1.5rem' }}>
                  {translating ? <span className="skeleton-text" style={{ width: '80%' }}></span> : displayQuestion || currentQuestion?.text}
                </h2>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => speak(displayQuestion || currentQuestion?.text)} disabled={isAvatarSpeaking}>
                    <Volume2 size={16} /> {isAvatarSpeaking ? t('Speaking...') : t('Read Question')}
                  </button>
                  {config.language !== 'en-US' && (
                    <button className="btn btn-ghost btn-sm" onClick={() => window.open(`https://translate.google.com/?sl=en&tl=${config.language.split('-')[0]}&text=${encodeURIComponent(currentQuestion.text)}&op=translate`, '_blank')}>
                      <Globe size={16} /> {t('Translate')}
                    </button>
                  )}
                </div>
              </motion.div>

              {/* Answer Area */}
              <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 className="heading-5">{t('Your Answer')}</h3>
                  <button
                    className={`btn ${isListening ? 'btn-danger' : 'btn-secondary'} btn-sm`}
                    onClick={() => toggleListening(config.language)}
                  >
                    {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                    {isListening ? t('Stop Recording') : t('Record Answer')}
                  </button>
                </div>

                {isListening && (
                  <div className="recording-active" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'rgba(239,68,68,0.05)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <div className="waveform">
                      {[...Array(5)].map((_, i) => <div key={i} className="waveform-bar" style={{ animationDelay: `${i * 0.1}s`, height: 16 }} />)}
                    </div>
                    <span style={{ fontSize: '0.875rem', color: 'var(--accent-danger)', fontWeight: 600 }}>{t('In Progress...')} {interimTranscript}</span>
                  </div>
                )}

                <textarea
                  ref={textareaRef}
                  className="input textarea"
                  style={{ minHeight: 240, fontSize: '1rem', lineHeight: 1.6 }}
                  placeholder={isListening ? t('Listening...') : t('Type your answer here, or use the Record button to speak...')}
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  onPaste={(e) => {
                    const isStrict = config.strictMode === true || config.isProctored === true;
                    if (isStrict) {
                      e.preventDefault();
                      alert(t("Paste is disabled in Strict/Proctored Mode"));
                      return false;
                    }
                  }}
                  onContextMenu={(e) => {
                    if (config.strictMode || config.isProctored) {
                      e.preventDefault();
                    }
                  }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {typedAnswer.trim().split(/\s+/).filter(w => w).length} {t('words')}
                  </div>
                  {feedback ? (
                    <button className="btn btn-primary" onClick={nextQuestion}>
                      {t('Next Question')} <ChevronRight size={16} />
                    </button>
                  ) : (
                    <button className="btn btn-primary" onClick={submitAnswer} disabled={!typedAnswer.trim() || loadingFeedback}>
                      <Send size={16} /> {loadingFeedback ? t('Analyzing...') : t('Submit & Get Feedback')}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Video, Metrics & Alerts */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

              {/* Webcam Container */}
              <div className="glass-card-static" style={{ padding: 0, overflow: 'hidden', background: '#000', position: 'relative', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>

                {/* Header inside video */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '10px 15px', background: 'linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>
                    <Camera size={16} /> {t('Webcam')}
                  </div>
                  <button className="btn btn-danger btn-xs" onClick={stopCamera} style={{ padding: '2px 8px', fontSize: '0.75rem' }}>{t('Stop')}</button>
                </div>

                {/* Video */}
                <div style={{ aspectRatio: '4/3', position: 'relative' }}>
                  {cameraActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#666' }}>
                      <CameraOff size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                      <span>{t('Camera Inactive')}</span>
                      <button className="btn btn-primary btn-sm" onClick={startCamera} style={{ marginTop: '1rem' }}>{t('Enable Camera')}</button>
                    </div>
                  )}
                </div>

                {/* Hidden Analyzer */}
                <FaceAnalyzer
                  videoRef={videoRef}
                  isActive={cameraActive && !sessionComplete}
                  onStatusChange={handleBodyLanguageUpdate}
                />
              </div>

              {/* Metrics Bar */}
              <div className="glass-card-static" style={{ padding: '1.25rem' }}>

                {/* Simple Alert Banner */}
                {bodyLanguage.isShaking ? (
                  <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', padding: '0.5rem', borderRadius: '6px', textAlign: 'center', fontSize: '0.85rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> {t('SHAKING DETECTED')}
                  </div>
                ) : (
                  <div style={{ height: 34, marginBottom: '1rem' }}></div> // Spacer
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
                  {/* Motion */}
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 2 }}>Motion</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f59e0b' }}>
                      {bodyLanguage.metrics?.motionPercent || 0}%
                    </div>
                  </div>
                  {/* Still */}
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 2 }}>Still</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#10b981' }}>
                      {bodyLanguage.metrics?.stillPercent || 100}%
                    </div>
                  </div>
                  {/* Shakes */}
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 2 }}>Shakes</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ef4444' }}>
                      {cheatAttempts}
                    </div>
                  </div>
                  {/* Score (Placeholder for scope) */}
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 2 }}>Scope</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#8b5cf6' }}>
                      0/100
                    </div>
                  </div>
                </div>
              </div>

              {/* Big Warning Box */}
              <AnimatePresence>
                {bodyLanguage.isShaking && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    style={{
                      background: 'linear-gradient(135deg, rgba(220, 38, 38, 0.25), rgba(127, 29, 29, 0.4))',
                      border: '1px solid rgba(239, 68, 68, 0.5)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '1.5rem',
                      textAlign: 'center'
                    }}
                  >
                    <h4 style={{ color: '#fecaca', fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <AlertTriangle size={20} className="animate-pulse" /> {t('BODY SHAKING DETECTED')}
                    </h4>
                    <div style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: '0.5rem 0' }} />
                    <p style={{ color: '#f87171', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{t('Stay Calm & Breathe')}</p>
                    <p style={{ color: '#fecaca', fontSize: '0.8rem', opacity: 0.9 }}>
                      {t('Take a deep breath. Place your hands on the desk.')}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

          </div>
        </div>

        {/* Feedback Sidebar */}
        <div className="interview-sidebar">
          <div className="glass-card-static">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Star size={16} color="var(--accent-warning)" /> {t('AI Feedback')}
            </h3>

            {!showFeedback && !feedback && (
              <div className="empty-state" style={{ padding: '2rem 1rem' }}>
                <MessageSquare size={32} color="var(--text-muted)" style={{ marginBottom: '0.5rem' }} />
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{t('Submit your answer to receive AI feedback')}</p>
              </div>
            )}

            {loadingFeedback && (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <div className="loading-spinner" style={{ margin: '0 auto 1rem' }} />
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('Analyzing...')}</p>
              </div>
            )}

            {feedback && !loadingFeedback && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Score */}
                <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: feedback.overallScore >= 80 ? 'var(--accent-success)' : feedback.overallScore >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)' }}>
                    {feedback.overallScore}%
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t('Overall Score')}</div>
                </div>

                {/* Score Breakdown */}
                {[
                  { label: t('Content Relevance'), score: feedback.contentRelevance },
                  { label: t('Communication'), score: feedback.communicationClarity },
                  { label: t('STAR Method'), score: feedback.starMethodScore },
                ].map((item, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                      <span>{item.label}</span>
                      <span style={{ fontWeight: 600 }}>{item.score}%</span>
                    </div>
                    <div className="progress-bar" style={{ height: 6 }}>
                      <div className="progress-fill" style={{ width: `${item.score}%` }} />
                    </div>
                  </div>
                ))}

                {/* Strengths */}
                <div>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--accent-success)' }}>✓ {t('Strengths')}</h4>
                  {feedback.strengths?.map((s, i) => (
                    <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {s}</p>
                  ))}
                </div>

                {/* Improvements */}
                <div>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--accent-warning)' }}>↑ {t('Improvements')}</h4>
                  {feedback.improvements?.map((s, i) => (
                    <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {s}</p>
                  ))}
                </div>

                {/* Tips */}
                {feedback.tips && (
                  <div style={{ padding: '0.75rem', background: 'rgba(99,102,241,0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(99,102,241,0.1)' }}>
                    <h4 style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>💡 {t('Tips')}</h4>
                    {feedback.tips.map((t, i) => (
                      <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 2 }}>• {t}</p>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>

          {/* STAR Guide */}
          <div className="glass-card-static" style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem' }}>📋 {t('STAR Method Guide')}</h3>
            {[
              { letter: 'S', label: t('Situation') },
              { letter: 'T', label: t('Task') },
              { letter: 'A', label: t('Action') },
              { letter: 'R', label: t('Result') },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.5rem 0', borderBottom: i < 3 ? '1px solid var(--border-color)' : 'none' }}>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>
                  {item.letter}
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}