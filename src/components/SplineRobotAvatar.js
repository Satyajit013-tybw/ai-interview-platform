'use client';

export default function SplineRobotAvatar({ className, style }) {
    return (
        <div className={className} style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', ...style }}>
            <iframe
                src="https://my.spline.design/nexbotrobotcharacterconcept-M8LTq56e2TEt5WStGh67TR38/"
                frameBorder="0"
                width="100%"
                height="100%"
                style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    transform: 'scale(1.5) translateY(10%)', // Zoom in to focus on the face/upper body
                    pointerEvents: 'none', // Prevent interaction stealing
                }}
                title="AI Robot Avatar"
            />
            {/* Overlay to prevent interaction and add potential tinting if needed */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
        </div>
    );
}
