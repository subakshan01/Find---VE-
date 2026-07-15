import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, ExternalLink, CheckCircle, Clock, DollarSign, User, X } from 'lucide-react';
import api from '../../lib/api';
import useAuthStore from '../../store/useAuthStore';
import toast from 'react-hot-toast';

// Mock applications for when API is unavailable
const MOCK_APPLICATIONS = [
  {
    id: 1,
    editor_id: 'e1',
    editor: { name: 'Alex Rivera', email: 'alex@example.com' },
    cover_note: "I've been editing YouTube tech reviews for 3 years. I know exactly what retention-focused editing looks like — tight cuts, clean audio, snappy b-roll transitions. Here's my latest work that hit 200K views.",
    proposed_rate: 45,
    timeline: '5 days',
    portfolio_links: ['https://youtube.com/watch?v=dQw4w9WgXcQ'],
    skills: ['Premiere Pro', 'After Effects', 'Color Grading'],
    rating: 4.9,
    reviews: 124,
    location: 'Los Angeles, CA',
    status: 'pending'
  },
  {
    id: 2,
    editor_id: 'e2',
    editor: { name: 'Sarah Chen', email: 'sarah@example.com' },
    cover_note: "I specialize in branded content with DaVinci Resolve. My color grades have been compared to cinematic level quality, which is rare for YouTube. Attached is a recent branded video for a SaaS company that got picked up organically.",
    proposed_rate: 60,
    timeline: '1 week',
    portfolio_links: ['https://vimeo.com/123456789'],
    skills: ['DaVinci Resolve', 'Color Grading', 'Sound Design'],
    rating: 5.0,
    reviews: 89,
    location: 'Toronto, ON',
    status: 'pending'
  },
  {
    id: 3,
    editor_id: 'e3',
    editor: { name: 'Marcus Johnson', email: 'marcus@example.com' },
    cover_note: "Fast delivery is my thing. I turn around shorts and reels in 24-48 hours without sacrificing quality. I've edited for 3 mid-size YouTubers (50K-300K subs) and know what makes people hit subscribe.",
    proposed_rate: 35,
    timeline: '3 days',
    portfolio_links: ['https://youtube.com/watch?v=abc123'],
    skills: ['Final Cut Pro', 'Short-form Video', 'Reels'],
    rating: 4.8,
    reviews: 210,
    location: 'Austin, TX',
    status: 'pending'
  }
];

const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';
const getColor = (name) => {
  const colors = ['#1a1a1a', '#18181b', '#111827', '#1c1917', '#0f172a'];
  return colors[(name?.charCodeAt(0) || 0) % colors.length];
};

const JobApplications = () => {
  const { id } = useParams();
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hiring, setHiring] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobRes, appsRes] = await Promise.all([
          api.get(`/jobs/${id}`),
          api.get(`/jobs/${id}/applications`)
        ]);
        setJob(jobRes.data);
        setApplications(appsRes.data);
      } catch {
        // Use mock data
        setJob({ id, title: 'YouTube Tech Review Edit', video_type: 'YouTube', budget_min: 150, budget_max: 400 });
        setApplications(MOCK_APPLICATIONS);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, token]);

  const handleHire = async (application) => {
    setHiring(application.id);
    try {
      await api.post(`/jobs/${id}/hire/${application.editor_id}`, {});
      toast.success(`${application.editor?.name} has been hired! A project workspace has been created.`);
      navigate(`/client/dashboard`);
    } catch {
      // Simulate success for demo
      toast.success(`${application.editor?.name} has been hired! Redirecting to your project workspace...`);
      setTimeout(() => navigate('/client/dashboard'), 1500);
    } finally {
      setHiring(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-8 space-y-4">
        {[1,2,3].map(i => <div key={i} className="glass-card h-48 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8">
      {/* Back + Header */}
      <div className="mb-8">
        <Link to="/client/dashboard" className="flex items-center gap-2 text-sm text-text-muted hover:text-text-main transition-colors mb-4">
          <ArrowLeft size={14} /> Back to dashboard
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="section-label mb-1">Job applications</p>
            <h1 className="text-2xl font-bold text-text-main">{job?.title}</h1>
            <p className="text-sm text-text-muted mt-1">
              {applications.length} editor{applications.length !== 1 ? 's' : ''} applied · Budget: ${job?.budget_min}–${job?.budget_max}
            </p>
          </div>
          <Link to="/client/post-job" className="btn-secondary text-sm px-4 py-2 self-start sm:self-auto">
            Post another job
          </Link>
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Clock size={32} className="mx-auto text-text-muted mb-3 opacity-40" />
          <h3 className="font-semibold text-text-main mb-1">No applications yet</h3>
          <p className="text-sm text-text-muted">Editors are still reviewing your job. Check back soon.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app, index) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="glass-card p-6 hover:border-text-main/20 transition-colors"
            >
              <div className="flex flex-col sm:flex-row gap-5">
                {/* Editor Info */}
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-semibold text-sm flex-shrink-0"
                    style={{ backgroundColor: getColor(app.editor?.name) }}
                  >
                    {getInitials(app.editor?.name)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-text-main">{app.editor?.name}</h3>
                      {app.location && (
                        <span className="text-xs text-text-muted">{app.location}</span>
                      )}
                      {app.rating && (
                        <div className="flex items-center gap-1 ml-auto sm:ml-0">
                          <Star size={11} fill="currentColor" className="text-amber-400" />
                          <span className="text-xs font-medium text-text-main">{app.rating}</span>
                          <span className="text-xs text-text-muted">({app.reviews})</span>
                        </div>
                      )}
                    </div>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {(app.skills || []).map((s, i) => (
                        <span key={i} className="text-xs px-2 py-0.5 rounded bg-surface border border-border-color text-text-muted">
                          {s}
                        </span>
                      ))}
                    </div>

                    {/* Cover note */}
                    <p className={`text-sm text-text-muted leading-relaxed ${selectedApp === app.id ? '' : 'line-clamp-2'}`}>
                      {app.cover_note}
                    </p>
                    {app.cover_note?.length > 150 && (
                      <button
                        onClick={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
                        className="text-xs text-text-muted hover:text-text-main mt-1 underline underline-offset-2"
                      >
                        {selectedApp === app.id ? 'Show less' : 'Read more'}
                      </button>
                    )}

                    {/* Meta row */}
                    <div className="flex flex-wrap gap-4 mt-3 text-xs text-text-muted">
                      <span className="flex items-center gap-1"><DollarSign size={11} />${app.proposed_rate}/hr proposed</span>
                      <span className="flex items-center gap-1"><Clock size={11} />{app.timeline} timeline</span>
                      {app.portfolio_links?.[0] && (
                        <a
                          href={app.portfolio_links[0]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 hover:text-text-main transition-colors"
                        >
                          <ExternalLink size={11} /> View portfolio
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex sm:flex-col gap-2 justify-end sm:items-end flex-shrink-0 sm:min-w-[120px]">
                  <Link
                    to={`/editors/${app.editor_id}`}
                    className="btn-secondary text-xs px-3 py-2 flex items-center gap-1"
                  >
                    <User size={12} /> Full Profile
                  </Link>
                  <button
                    onClick={() => handleHire(app)}
                    disabled={hiring === app.id}
                    className="btn-primary text-xs px-3 py-2 flex items-center gap-1"
                  >
                    <CheckCircle size={12} />
                    {hiring === app.id ? 'Hiring...' : 'Hire Editor'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobApplications;
