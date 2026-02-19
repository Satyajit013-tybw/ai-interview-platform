'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';
import { useLanguage } from '@/lib/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, Plus, Trash2, Bell, BellOff, ChevronLeft, ChevronRight, X } from 'lucide-react';

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function SchedulePage() {
  const { state, dispatch } = useApp();
  const { t } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [newSession, setNewSession] = useState({ date: '', time: '10:00', type: 'Mixed', duration: 30, reminder: true });

  const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDay = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const days = getDaysInMonth(currentDate);
  const firstDay = getFirstDay(currentDate);
  const today = '2026-02-12';

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const formatTime12h = (time24) => {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  };

  const [timeInput, setTimeInput] = useState({ hour: '10', min: '00', period: 'AM' });

  const addSession = () => {
    if (!newSession.date) return;

    // Convert to 24h for storage
    let h = parseInt(timeInput.hour);
    if (timeInput.period === 'PM' && h < 12) h += 12;
    if (timeInput.period === 'AM' && h === 12) h = 0;
    const time24 = `${String(h).padStart(2, '0')}:${timeInput.min}`;

    dispatch({
      type: 'ADD_SCHEDULED_SESSION',
      payload: {
        id: `sch-${Date.now()}`,
        ...newSession,
        time: time24
      }
    });
    setShowModal(false);
    setNewSession({ date: '', time: '10:00', type: 'Mixed', duration: 30, reminder: true });
  };

  const getSessionsForDate = (day) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return state.scheduledSessions.filter(s => s.date === dateStr);
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">{t('Interview Schedule')}</h1>
            <p className="page-subtitle">{t('Upcoming Interviews')}</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setSelectedDate(new Date()); setShowModal(true); }}>
            <Plus size={18} /> {t('Schedule New')}
          </button>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 340px', gap: 'var(--space-xl)' }}>
        {/* Calendar */}
        <div className="glass-card-static">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
            <button className="btn btn-ghost btn-icon" onClick={prevMonth}><ChevronLeft size={18} /></button>
            <h3 style={{ fontWeight: 600 }}>{months[currentDate.getMonth()]} {currentDate.getFullYear()}</h3>
            <button className="btn btn-ghost btn-icon" onClick={nextMonth}><ChevronRight size={18} /></button>
          </div>

          <div className="calendar-grid">
            {daysOfWeek.map(d => (
              <div key={d} style={{ padding: '0.5rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', background: 'var(--bg-secondary)' }}>{d}</div>
            ))}
            {[...Array(firstDay)].map((_, i) => <div key={`empty-${i}`} className="calendar-cell" style={{ opacity: 0.3 }} />)}
            {[...Array(days)].map((_, i) => {
              const day = i + 1;
              const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isToday = dateStr === today;
              const daySessions = getSessionsForDate(day);

              return (
                <div key={day} className={`calendar-cell ${isToday ? 'today' : ''}`}>
                  <div className="calendar-day-num">{day}</div>
                  {daySessions.map(s => (
                    <div key={s.id} style={{ marginTop: 4, padding: '2px 4px', background: 'rgba(99,102,241,0.15)', borderRadius: 4, fontSize: '0.65rem', color: 'var(--accent-primary-light)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {formatTime12h(s.time)} {s.type}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Sessions */}
        <div>
          <div className="glass-card-static" style={{ marginBottom: 'var(--space-lg)' }}>
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>{t('Upcoming Sessions')}</h3>
            {state.scheduledSessions.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem 1rem' }}>
                <Calendar size={32} color="var(--text-muted)" style={{ marginBottom: '0.5rem' }} />
                <p className="text-secondary" style={{ fontSize: '0.875rem' }}>{t('No sessions scheduled yet')}</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {state.scheduledSessions.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map(session => (
                  <div key={session.id} style={{ padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span className="badge badge-primary">{session.type}</span>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        {session.reminder ? <Bell size={14} color="var(--accent-success)" /> : <BellOff size={14} color="var(--text-muted)" />}
                        <button className="btn btn-ghost" style={{ padding: 2 }} onClick={() => dispatch({ type: 'REMOVE_SCHEDULED_SESSION', payload: session.id })}>
                          <Trash2 size={14} color="var(--accent-danger)" />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{session.date}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '0.75rem' }}>
                      <span><Clock size={12} /> {formatTime12h(session.time)}</span>
                      <span>{session.duration} {t('min')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Schedule Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <motion.div className="modal" onClick={e => e.stopPropagation()} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 className="heading-4">{t('Add Session')}</h2>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowModal(false)}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="input-group">
                  <label>{t('Select Date')}</label>
                  <div className="input" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={16} />
                    {selectedDate?.toLocaleDateString()}
                  </div>
                </div>
                <div className="input-group">
                  <label>{t('Select Time')}</label>
                  <input type="time" className="input" value={newSession.time} onChange={(e) => setNewSession({ ...newSession, time: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>{t('Duration')}</label>
                  <select className="input select" value={newSession.duration} onChange={(e) => setNewSession({ ...newSession, duration: parseInt(e.target.value) })}>
                    <option value={15}>15 {t('min')}</option>
                    <option value={30}>30 {t('min')}</option>
                    <option value={45}>45 {t('min')}</option>
                    <option value={60}>60 {t('min')}</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>{t('Session Type')}</label>
                  <select className="input select" value={newSession.type} onChange={(e) => setNewSession({ ...newSession, type: e.target.value })}>
                    <option>{t('Mixed')}</option>
                    <option>{t('Behavioral')}</option>
                    <option>{t('Technical')}</option>
                    <option>{t('Situational')}</option>
                    <option>{t('HR')}</option>
                  </select>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                  <input type="checkbox" checked={newSession.reminder} onChange={() => setNewSession({ ...newSession, reminder: !newSession.reminder })} style={{ accentColor: 'var(--accent-primary)' }} />
                  <Bell size={14} /> {t('Enable reminder notifications')}
                </label>
                <button className="btn btn-primary" onClick={addSession}>
                  {t('Confirm')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
