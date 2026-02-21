'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, Building2, ChevronRight, CheckCircle } from 'lucide-react';
import { useApp } from '@/lib/store';

export default function JobsPage() {
    const router = useRouter();
    const { dispatch } = useApp();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            // Re-using admin API for now as it returns all jobs, but we might want a filtered user-facing one
            // PROD: Ideally separate endpoint or filter in backend
            const res = await fetch('/api/admin/jobs');
            const data = await res.json();
            const jobsList = data.jobs || (Array.isArray(data) ? data : []);
            setJobs(jobsList.filter(j => j.status === 'Open'));
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const startJobInterview = (job) => {
        // 1. Configure the session for this job
        // We pass the job ID or special track ID
        const interviewConfig = {
            type: 'recruitment', // Special type
            jobId: job._id,
            company: job.companyName,
            role: job.roleTitle,
            questionCount: job.questionSet?.length || 5, // Use job's question set length
            duration: 30, // Standard or custom
            difficulty: 'Medium', // Or mixed
            videoEnabled: true, // Force video for proctoring?
            confidenceMode: false,
        };

        dispatch({ type: 'SET_CURRENT_INTERVIEW', payload: interviewConfig });
        router.push('/interview/start'); // Or directly to room? Let's go to setup with pre-config
    };

    if (loading) return <div className="p-8">Loading opportunities...</div>;

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1 className="heading-2">Career Opportunities</h1>
                <p className="text-secondary">Apply for top roles and take AI-driven preliminary interviews.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {jobs.map(job => (
                    <div key={job._id} className="glass-card zoom-hover" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                                🏢
                            </div>
                            <span style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem', borderRadius: 20, background: '#6366f120', color: '#6366f1' }}>
                                {job.candidates?.length || 0} Applicants
                            </span>
                        </div>

                        <div>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{job.roleTitle}</h3>
                            <div style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{job.companyName}</div>
                        </div>

                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {job.description}
                        </p>

                        <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                            <button
                                className="btn btn-primary w-full"
                                onClick={() => startJobInterview(job)}
                            >
                                Take Interview <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
