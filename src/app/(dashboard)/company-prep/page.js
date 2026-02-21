'use client';
import { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Building2, Star, BookOpen, Users, ArrowRight, ChevronDown, ChevronUp, CheckCircle, ExternalLink, Lightbulb, Zap } from 'lucide-react';

export default function CompanyPrepPage() {
  const { t } = useLanguage();
  const [companies, setCompanies] = useState([]); // Dynamic Data
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedQIdx, setExpandedQIdx] = useState(null);

  // Job Simulator State
  const [availableJobs, setAvailableJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);

  // Simulation State
  const [inSimulation, setInSimulation] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [simScores, setSimScores] = useState({});
  const [showSimResult, setShowSimResult] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (selectedCompany) {
      fetchJobs(selectedCompany._id);
    }
  }, [selectedCompany]);

  const fetchCompanies = async () => {
    try {
      const res = await fetch('/api/admin/companies', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        console.log('[Frontend] Fetched companies:', data.companies);
        setCompanies(data.companies);
      }
    } catch (error) {
      console.error('Failed to fetch companies', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async (companyId) => {
    try {
      console.log('[Frontend] Fetching jobs for companyId:', companyId);
      const res = await fetch(`/api/admin/jobs?companyId=${companyId}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        console.log('[Frontend] Fetched jobs:', data.jobs);
        setAvailableJobs(data.jobs);
        // Default to first job if available, else null
        if (data.jobs.length > 0) setSelectedJob(data.jobs[0]);
        else setSelectedJob(null);
      }
    } catch (error) {
      console.error('Failed to fetch jobs', error);
    }
  };

  const filtered = useMemo(() => companies.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.industry.toLowerCase().includes(search.toLowerCase())), [companies, search]);

  const startSimulation = () => {
    if (!selectedJob) return alert('No simulation roles available for this company yet.');
    setInSimulation(true);
    setSimStep(0);
    setSimScores({});
    setShowSimResult(false);
  };

  const handleSimAnswer = (score) => {
    // Determine the round/step name relative to company configuration
    // If job has specific rounds separate from company, we'd use job.rounds. 
    // Fallback to company rounds or generic steps.
    const rounds = selectedCompany.rounds || ['Technical', 'Behavioral', 'System Design'];
    const roundName = rounds[simStep] || `Round ${simStep + 1}`;

    setSimScores(prev => ({ ...prev, [roundName]: score }));

    if (simStep < (rounds.length - 1)) {
      setSimStep(prev => prev + 1);
    } else {
      setShowSimResult(true);
    }
  };

  const calculateTotalScore = () => {
    const scores = Object.values(simScores);
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  };

  if (selectedCompany) {
    const c = selectedCompany;

    if (inSimulation) {
      const rounds = c.rounds || ['Technical', 'Behavioral', 'System Design'];

      if (showSimResult) {
        const finalScore = calculateTotalScore();
        let feedback = "Nice effort! Keep practicing.";
        if (finalScore >= 90) feedback = "Outstanding! You're ready for the real thing.";
        else if (finalScore >= 70) feedback = "Great job! A bit more polish on technicals needed.";

        return (
          <div className="glass-card" style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
            <h2 className="heading-2">Simulation Complete!</h2>
            <p className="text-secondary" style={{ marginBottom: '2rem' }}>Here is how you performed in the {c.name} ({selectedJob?.roleTitle}) mock interview.</p>

            <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto 2rem' }}>
              <svg width="120" height="120" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" fill="none" stroke="var(--border-color)" strokeWidth="10" />
                <circle cx="60" cy="60" r="54" fill="none" stroke="var(--accent-primary)" strokeWidth="10"
                  strokeDasharray="339.292" strokeDashoffset={339.292 * (1 - finalScore / 100)}
                  transform="rotate(-90 60 60)" style={{ transition: 'stroke-dashoffset 1s ease' }} />
              </svg>
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800 }}>
                {finalScore}%
              </div>
            </div>

            <h3 style={{ marginBottom: '1rem' }}>{feedback}</h3>

            <div style={{ textAlign: 'left', marginBottom: '2rem' }}>
              <h4 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Round Breakdown</h4>
              {Object.entries(simScores).map(([round, score]) => (
                <div key={round} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>{round}</span>
                  <span style={{ fontWeight: 600, color: score >= 70 ? 'var(--accent-success)' : 'var(--accent-warning)' }}>{score}%</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => { setInSimulation(false); setShowSimResult(false); }}>Back to Prep</button>
              <button className="btn btn-ghost" onClick={startSimulation}>Retry Simulation</button>
            </div>
          </div>
        );
      }

      const currentRound = rounds[simStep] || `Round ${simStep + 1}`;
      return (
        <div className="glass-card" style={{ maxWidth: 700, margin: '0 auto', padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h2 className="heading-3">{currentRound}</h2>
              <p className="text-secondary">{c.name}: {selectedJob?.roleTitle}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>Step {simStep + 1}/{rounds.length}</div>
            </div>
          </div>

          <div style={{ background: 'var(--bg-glass)', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ fontSize: '1.5rem' }}>🤖</div>
              <div>
                <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Interviewer asks:</p>
                <p style={{ fontStyle: 'italic', lineHeight: 1.6 }}>
                  "Welcome to the {currentRound}. Based on your background, we'd like to test your skills relevant to this stage. How would you approach a typical challenge in this round?"
                </p>
              </div>
            </div>
          </div>

          <h4 style={{ marginBottom: '1rem' }}>Self-Evaluate Your Performance:</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            <button className="btn btn-card" style={{ flexDirection: 'column', gap: '0.5rem', padding: '1.5rem' }} onClick={() => handleSimAnswer(60)}>
              <div style={{ fontSize: '1.5rem' }}>😕</div>
              <span>Struggled</span>
            </button>
            <button className="btn btn-card" style={{ flexDirection: 'column', gap: '0.5rem', padding: '1.5rem' }} onClick={() => handleSimAnswer(80)}>
              <div style={{ fontSize: '1.5rem' }}>😐</div>
              <span>Okay</span>
            </button>
            <button className="btn btn-card" style={{ flexDirection: 'column', gap: '0.5rem', padding: '1.5rem' }} onClick={() => handleSimAnswer(100)}>
              <div style={{ fontSize: '1.5rem' }}>🤩</div>
              <span>Nailed It!</span>
            </button>
          </div>
          <button className="btn btn-ghost" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setInSimulation(false)}>Cancel Simulation</button>
        </div>
      );
    }

    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: 'var(--space-2xl)' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedCompany(null); setExpandedQIdx(null); }}>← Back</button>
          <div style={{ fontSize: '2rem' }}>{c.logo || '🏢'}</div>
          <div>
            <h1 className="page-title" style={{ marginBottom: 0 }}>{c.name}</h1>
            <span className="badge badge-primary">{c.industry}</span>
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '1rem' }}>
            {availableJobs.length > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="text-secondary text-sm">Role:</span>
                <select
                  style={{ padding: '0.5rem', borderRadius: '6px', background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
                  value={selectedJob?._id || ''}
                  onChange={(e) => setSelectedJob(availableJobs.find(j => j._id === e.target.value))}
                >
                  {availableJobs.map(job => (
                    <option key={job._id} value={job._id}>{job.roleTitle}</option>
                  ))}
                </select>
                <button className="btn btn-primary" onClick={startSimulation}>
                  <Zap size={18} /> Start Simulation
                </button>
              </div>
            ) : (
              <div className="badge badge-warning">No Simulations Available</div>
            )}
          </div>
        </div>

        <div className="tabs" style={{ marginBottom: 'var(--space-xl)' }}>
          {['overview', 'questions', 'tips', 'format'].map(t => (
            <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => { setActiveTab(t); setExpandedQIdx(null); }}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-2" style={{ gap: 'var(--space-xl)' }}>
            <div className="glass-card-static">
              <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Culture & Values</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.7 }}>{c.culture}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {c.values?.map((v, i) => <span key={i} className="badge badge-primary">{v}</span>)}
              </div>
            </div>
            <div className="glass-card-static">
              <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Interview Style</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{c.interviewStyle}</p>
            </div>
          </div>
        )}

        {/* Keeping existing Tabs logic for Questions, Tips, Format - just verify data access */}
        {activeTab === 'questions' && (
          <div className="glass-card-static">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Common Interview Questions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {c.commonQuestions?.map((q, i) => {
                const qText = typeof q === 'string' ? q : q.question;
                const qAnswer = typeof q === 'string' ? null : q.answer;
                const isExpanded = expandedQIdx === i;
                return (
                  <div key={i} style={{ background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', padding: '1rem', alignItems: 'center' }}>
                      <div style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                      <p style={{ fontWeight: 500, flex: 1 }}>{qText}</p>
                      {qAnswer && (
                        <button onClick={() => setExpandedQIdx(isExpanded ? null : i)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', color: isExpanded ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: 600 }}>
                          <Lightbulb size={14} /> {isExpanded ? 'Hide' : 'Answer'} {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                      )}
                    </div>
                    <AnimatePresence>
                      {isExpanded && qAnswer && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                          <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.06)', margin: '0 1rem 1rem', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)' }}>{qAnswer}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'tips' && (
          <div className="glass-card-static">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Interview Tips</h3>
            {c.tips?.map((tip, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <CheckCircle size={18} color="var(--accent-success)" />
                <span style={{ color: 'var(--text-secondary)' }}>{tip}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'format' && (
          <div className="glass-card-static">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Interview Rounds</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {c.rounds?.map((round, i) => (
                <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>{i + 1}</div>
                  <span style={{ fontWeight: 500 }}>{round}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('Company Simulator')}</h1>
        <p className="page-subtitle">{t('Targeted preparation for top tech companies')}</p>
      </div>

      <div className="search-bar" style={{ width: '100%', maxWidth: 500, marginBottom: 'var(--space-2xl)' }}>
        <Search size={16} color="var(--text-muted)" />
        <input placeholder="Search companies..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div>Loading companies...</div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
          {filtered.map((company, i) => (
            <motion.div
              key={company._id}
              className="glass-card"
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedCompany(company)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.02 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '2rem' }}>{company.logo || '🏢'}</span>
                <div>
                  <h3 style={{ fontWeight: 600 }}>{company.name}</h3>
                  <span className="badge badge-info">{company.industry}</span>
                </div>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.6 }}>{company.culture?.substring(0, 100)}...</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {company.values?.slice(0, 3).map((v, vi) => <span key={vi} className="tag">{v}</span>)}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
