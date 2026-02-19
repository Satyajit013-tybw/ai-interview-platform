'use client';
import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Video, Mic, MicOff, VideoOff, MessageCircle, Crown, Clock, Plus, ArrowRight, Globe, AlertCircle, X } from 'lucide-react';
import { useMediaDevices } from '@/lib/useMediaDevices';

const defaultRooms = [
  { id: 1, name: 'Tech Interview Practice', host: 'Sarah K.', participants: 4, maxParticipants: 6, type: 'Technical', status: 'active', duration: '23 min' },
  { id: 2, name: 'Behavioral Questions Hub', host: 'Alex M.', participants: 2, maxParticipants: 4, type: 'Behavioral', status: 'active', duration: '15 min' },
  { id: 3, name: 'FAANG Prep Group', host: 'Priya S.', participants: 5, maxParticipants: 8, type: 'Mixed', status: 'active', duration: '42 min' },
  { id: 4, name: 'HR Round Practice', host: 'James L.', participants: 3, maxParticipants: 4, type: 'HR', status: 'waiting', duration: '0 min' },
  { id: 5, name: 'Case Study Discussion', host: 'Mia W.', participants: 1, maxParticipants: 6, type: 'Situational', status: 'waiting', duration: '0 min' },
];

const roomTypes = ['Technical', 'Behavioral', 'HR', 'Situational', 'Mixed'];

export default function PracticeRoomsPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('Public Rooms');
  const [filter, setFilter] = useState('all');
  const [rooms, setRooms] = useState(defaultRooms);
  const [inRoom, setInRoom] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: '', type: 'Technical', maxParticipants: 6 });
  const [chat, setChat] = useState([
    { user: 'Sarah K.', text: 'Welcome to the room! Let me start with a question.' },
    { user: 'Alex M.', text: 'Ready! 💪' },
  ]);
  const [chatInput, setChatInput] = useState('');

  const {
    videoRef,
    cameraActive,
    cameraError,
    startCamera,
    stopCamera,
    toggleCamera,
    isListening,
    micError,
    toggleListening,
    stopListening,
  } = useMediaDevices();

  const filtered = filter === 'all' ? rooms : rooms.filter(r => r.status === filter);

  // Auto-start camera & mic when joining a room
  const joinRoom = (room) => {
    setInRoom(room);
    setTimeout(() => startCamera(), 300);
  };

  // Clean up on leaving room
  const leaveRoom = () => {
    stopCamera();
    if (isListening) stopListening();
    setInRoom(null);
  };

  // Create a new room
  const handleCreateRoom = () => {
    if (!newRoom.name.trim()) return;
    const room = {
      id: Date.now(),
      name: newRoom.name,
      host: 'You',
      participants: 1,
      maxParticipants: newRoom.maxParticipants,
      type: newRoom.type,
      status: 'waiting',
      duration: '0 min',
    };
    setRooms(prev => [room, ...prev]);
    setShowCreateModal(false);
    setNewRoom({ name: '', type: 'Technical', maxParticipants: 6 });
    // Auto-join the created room
    joinRoom(room);
  };

  if (inRoom) {
    return (
      <div suppressHydrationWarning style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <h2 className="heading-5">{inRoom.name}</h2>
            <span className="badge badge-primary">{inRoom.type}</span>
            <span className="badge badge-success" style={{ animation: 'pulse 2s infinite' }}>● Live</span>
          </div>
          <button className="btn btn-danger btn-sm" onClick={leaveRoom}>Leave Room</button>
        </div>

        {/* Error messages */}
        {(micError || cameraError) && (
          <div style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-md)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} color="var(--accent-danger)" />
            <span style={{ fontSize: '0.85rem', color: 'var(--accent-danger)' }}>{micError || cameraError}</span>
          </div>
        )}

        <div className="grid" style={{ gridTemplateColumns: '1fr 300px', gap: 'var(--space-lg)', flex: 1, overflow: 'hidden' }}>
          {/* Video Grid */}
          <div className="glass-card-static" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', alignContent: 'start' }}>
            {[...Array(Math.min(inRoom.participants + 1, 6))].map((_, i) => (
              <div key={i} className="video-tile" style={{ aspectRatio: '16/9', background: 'linear-gradient(135deg, #1a1a2e, #16213e)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                {i === 0 ? (
                  cameraActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="video-feed"
                    />
                  ) : (
                    <div className="avatar" style={{ width: 56, height: 56, fontSize: '1.2rem' }}>You</div>
                  )
                ) : (
                  <div className="avatar" style={{ width: 56, height: 56, fontSize: '1.2rem' }}>P{i}</div>
                )}
                <div style={{ position: 'absolute', bottom: 8, left: 8, padding: '4px 8px', background: 'rgba(0,0,0,0.5)', borderRadius: 6, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {i === 0 ? 'You' : `Participant ${i}`}
                  {i === 0 && isListening && <Mic size={10} color="#ef4444" />}
                  {i === 0 && !cameraActive && <VideoOff size={10} color="var(--text-muted)" />}
                </div>
                {i === 0 && <div style={{ position: 'absolute', top: 8, right: 8 }}><Crown size={14} color="#f59e0b" /></div>}
                {i === 0 && isListening && (
                  <div style={{ position: 'absolute', top: 8, left: 8, width: 10, height: 10, borderRadius: '50%', background: '#ef4444', animation: 'pulse 1.5s infinite' }} />
                )}
              </div>
            ))}
          </div>

          {/* Chat Panel */}
          <div className="glass-card-static" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <h4 style={{ fontWeight: 600, marginBottom: '0.75rem', fontSize: '0.9rem' }}>Chat</h4>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
              {chat.map((m, i) => (
                <div key={i} style={{ fontSize: '0.8rem' }}>
                  <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{m.user}: </span>
                  <span style={{ color: 'var(--text-secondary)' }}>{m.text}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input className="input" style={{ height: 36, fontSize: '0.8rem' }} placeholder="Type a message..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && chatInput.trim()) { setChat(prev => [...prev, { user: 'You', text: chatInput }]); setChatInput(''); } }} />
              <button className="btn btn-primary btn-sm" style={{ height: 36, padding: '0 0.75rem' }} onClick={() => { if (chatInput.trim()) { setChat(prev => [...prev, { user: 'You', text: chatInput }]); setChatInput(''); } }}>Send</button>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: 'var(--space-lg)', flexShrink: 0 }}>
          <button
            className={`btn ${!isListening ? 'btn-secondary' : 'btn-danger'} btn-icon`}
            onClick={toggleListening}
            style={{ width: 48, height: 48 }}
            title={isListening ? 'Mute microphone' : 'Unmute microphone'}
          >
            {!isListening ? <Mic size={20} /> : <MicOff size={20} />}
          </button>
          <button
            className={`btn ${cameraActive ? 'btn-secondary' : 'btn-danger'} btn-icon`}
            onClick={toggleCamera}
            style={{ width: 48, height: 48 }}
            title={cameraActive ? 'Turn off camera' : 'Turn on camera'}
          >
            {cameraActive ? <Video size={20} /> : <VideoOff size={20} />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div suppressHydrationWarning>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">{t('Mock Interview Rooms')}</h1>
            <p className="page-subtitle">{t('Join a live practice session with other candidates')}</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={18} /> {t('Host a room')}
          </button>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 'var(--space-xl)' }}>
        {[['all', 'All Rooms'], ['active', 'Active'], ['waiting', 'Waiting']].map(([val, label]) => (
          <button key={val} className={`tab ${filter === val ? 'active' : ''}`} onClick={() => setFilter(val)}>{label}</button>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-lg)' }}>
        {filtered.map((room, i) => (
          <motion.div key={room.id} className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontWeight: 600 }}>{room.name}</h3>
              <span className={`badge ${room.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                {room.status === 'active' ? '● Live' : '⏳ Waiting'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span><Crown size={14} /> {room.host}</span>
              <span><Users size={14} /> {room.participants}/{room.maxParticipants}</span>
              <span><Clock size={14} /> {room.duration}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-primary">{room.type}</span>
              <button className="btn btn-primary btn-sm" onClick={() => joinRoom(room)} disabled={room.participants >= room.maxParticipants}>
                Join Room <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Create Room Modal */}
      <AnimatePresence>
        {showCreateModal && (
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
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              className="glass-card-accent"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              style={{ width: '100%', maxWidth: 480, padding: '2rem' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 className="heading-4">Create Practice Room</h2>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowCreateModal(false)}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="input-group">
                  <label style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Room Name</label>
                  <input
                    className="input"
                    placeholder="e.g. Frontend Interview Prep"
                    value={newRoom.name}
                    onChange={(e) => setNewRoom(prev => ({ ...prev, name: e.target.value }))}
                    autoFocus
                  />
                </div>

                <div className="input-group">
                  <label style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Interview Type</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                    {roomTypes.map(type => (
                      <button
                        key={type}
                        className={`btn ${newRoom.type === type ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                        onClick={() => setNewRoom(prev => ({ ...prev, type }))}
                        style={{ fontSize: '0.8rem' }}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="input-group">
                  <label style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Max Participants</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {[2, 4, 6, 8].map(num => (
                      <button
                        key={num}
                        className={`btn ${newRoom.maxParticipants === num ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                        onClick={() => setNewRoom(prev => ({ ...prev, maxParticipants: num }))}
                        style={{ flex: 1 }}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  className="btn btn-primary"
                  onClick={handleCreateRoom}
                  disabled={!newRoom.name.trim()}
                  style={{ marginTop: '0.5rem' }}
                >
                  <Plus size={18} /> Create & Join Room
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

