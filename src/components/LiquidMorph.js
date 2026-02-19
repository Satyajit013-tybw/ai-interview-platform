'use client';

export default function LiquidMorph() {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      background: 'linear-gradient(to bottom right, #1a0a2e, #2a0a2e, #0a1a3e)',
      overflow: 'hidden',
      zIndex: 0,
    }}>
      <div
        className="liquid-blob-1"
        style={{
          position: 'absolute',
          top: '25%',
          left: '25%',
          width: '384px',
          height: '384px',
          background: 'linear-gradient(to bottom right, #a855f7, #ec4899)',
          borderRadius: '50%',
          opacity: 0.5,
          filter: 'blur(48px)',
        }}
      />
      <div
        className="liquid-blob-2"
        style={{
          position: 'absolute',
          top: '33%',
          right: '25%',
          width: '320px',
          height: '320px',
          background: 'linear-gradient(to bottom right, #3b82f6, #06b6d4)',
          borderRadius: '50%',
          opacity: 0.5,
          filter: 'blur(48px)',
        }}
      />
      <div
        className="liquid-blob-3"
        style={{
          position: 'absolute',
          bottom: '25%',
          left: '33%',
          width: '288px',
          height: '288px',
          background: 'linear-gradient(to bottom right, #ec4899, #f43f5e)',
          borderRadius: '50%',
          opacity: 0.5,
          filter: 'blur(48px)',
        }}
      />
    </div>
  );
}
