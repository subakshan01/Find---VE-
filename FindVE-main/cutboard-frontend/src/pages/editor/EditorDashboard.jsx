import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  Send,
  Clock,
  DollarSign,
  TrendingUp,
  Star,
  CheckCircle,
  AlertCircle,
  X,
  ChevronRight,
  Zap,
  Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import useAuthStore from '../../store/useAuthStore';
import UPIPaymentModal from '../../components/UPIPaymentModal';
import EmptyState from '../../components/EmptyState';

// ─── helpers ────────────────────────────────────────────────────────────────

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const formatDeadline = (iso) =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

// ─── mock data ───────────────────────────────────────────────────────────────

const MOCK_OPEN_JOBS = [
  {
    id: 'j1',
    title: 'YouTube Gaming Highlight Reel — 15 min',
    video_type: 'YouTube',
    required_software: 'Premiere Pro',
    budget_min: 120,
    budget_max: 200,
    deadline: '2026-06-15T00:00:00Z',
  },
  {
    id: 'j2',
    title: 'Instagram Reels Batch (10 short videos)',
    video_type: 'Short/Reel',
    required_software: 'After Effects',
    budget_min: 80,
    budget_max: 150,
    deadline: '2026-06-10T00:00:00Z',
  },
  {
    id: 'j3',
    title: 'Corporate Product Launch Video',
    video_type: 'Corporate',
    required_software: 'DaVinci Resolve',
    budget_min: 300,
    budget_max: 500,
    deadline: '2026-06-20T00:00:00Z',
  },
  {
    id: 'j4',
    title: 'Podcast Clip Package — 5 episodes',
    video_type: 'YouTube',
    required_software: 'Premiere Pro',
    budget_min: 60,
    budget_max: 100,
    deadline: '2026-06-08T00:00:00Z',
  },
];

const MOCK_MY_APPLICATIONS = [
  {
    id: 'ap1',
    jobTitle: 'Wedding Highlight Film — 10 min',
    appliedAt: '2026-05-29T00:00:00Z',
    status: 'Pending',
  },
  {
    id: 'ap2',
    jobTitle: 'Travel Vlog Cinematic Edit',
    appliedAt: '2026-05-24T00:00:00Z',
    status: 'Accepted',
  },
  {
    id: 'ap3',
    jobTitle: 'E-commerce Product Ads (3 clips)',
    appliedAt: '2026-05-18T00:00:00Z',
    status: 'Rejected',
  },
];

const TIMELINE_OPTIONS = [
  { value: '1-3 days', label: '1 – 3 days' },
  { value: '1 week', label: '1 week' },
  { value: '2 weeks', label: '2 weeks' },
  { value: '1 month', label: '1 month' },
];

// ─── status pill ─────────────────────────────────────────────────────────────

const APP_STATUS_CONFIG = {
  Pending: {
    icon: Clock,
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-200 dark:border-amber-800',
  },
  Accepted: {
    icon: CheckCircle,
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-800',
  },
  Rejected: {
    icon: AlertCircle,
    text: 'text-rose-500 dark:text-rose-400',
    bg: 'bg-rose-50 dark:bg-rose-950/40',
    border: 'border-rose-200 dark:border-rose-800',
  },
};

const AppStatusPill = ({ status }) => {
  const cfg = APP_STATUS_CONFIG[status] || APP_STATUS_CONFIG['Pending'];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <Icon size={11} />
      {status}
    </span>
  );
};

// ─── video type badge ─────────────────────────────────────────────────────────

const typeBg = {
  YouTube: 'bg-[var(--surface)] text-[var(--text-muted)]',
  'Short/Reel': 'bg-[var(--surface)] text-[var(--text-muted)]',
  Corporate: 'bg-[var(--surface)] text-[var(--text-muted)]',
  Wedding: 'bg-[var(--surface)] text-[var(--text-muted)]',
};

const TypeBadge = ({ label }) => (
  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${typeBg[label] || typeBg['YouTube']}`}>
    {label}
  </span>
);

// ─── stat card ────────────────────────────────────────────────────────────────

const StatCard = ({ icon: Icon, label, value, sub, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    className="glass-card p-5 flex items-center gap-4"
  >
    <div className="w-11 h-11 rounded-xl bg-[var(--surface)] flex items-center justify-center shrink-0">
      <Icon size={20} className="text-[var(--text-main)]" />
    </div>
    <div>
      <p className="section-label">{label}</p>
      <p className="text-2xl font-bold mt-0.5">{value}</p>
      {sub && <p className="text-xs text-[var(--text-muted)] mt-0.5">{sub}</p>}
    </div>
  </motion.div>
);

// ─── apply modal ─────────────────────────────────────────────────────────────

const ApplyModal = ({ job, onClose, token, userRate }) => {
  const [form, setForm] = useState({
    cover_letter: '',
    proposed_rate: userRate || '',
    timeline: '1 week',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.cover_letter.trim()) {
      toast.error('Add a cover letter — clients want to know why you\'re the right fit.');
      return;
    }
    setLoading(true);
    try {
      await api.post(`/jobs/${job.id}/apply`, form);
      toast.success('Application sent! Good luck 🎬');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not send application. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          key="modal-panel"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="glass-card w-full max-w-lg p-6 sm:p-8"
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold">Apply for this job</h3>
              <p className="text-sm text-[var(--text-muted)] mt-0.5 line-clamp-1">{job.title}</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-[var(--surface)] transition-colors text-[var(--text-muted)]"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Cover letter */}
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Why are you the right editor for this?
              </label>
              <textarea
                rows={4}
                required
                value={form.cover_letter}
                placeholder="Tell the client about your relevant experience, your editing style, and anything that makes you the best fit for this project..."
                className="input-field resize-none"
                onChange={(e) => setForm({ ...form, cover_letter: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Rate */}
              <div>
                <label className="block text-sm font-medium mb-1.5">Proposed Rate ($)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign size={15} className="text-[var(--text-muted)]" />
                  </div>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.proposed_rate}
                    placeholder="75"
                    className="input-field pl-8"
                    onChange={(e) => setForm({ ...form, proposed_rate: e.target.value })}
                  />
                </div>
              </div>

              {/* Timeline */}
              <div>
                <label className="block text-sm font-medium mb-1.5">Timeline</label>
                <select
                  value={form.timeline}
                  className="input-field appearance-none"
                  onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                >
                  {TIMELINE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button type="button" onClick={onClose} className="btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">
                {loading ? 'Sending...' : (
                  <>
                    <Send size={14} />
                    Send Application
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ─── profile completeness ─────────────────────────────────────────────────────

const calcCompleteness = (user) => {
  const checks = [
    !!user?.name,
    !!user?.bio,
    !!user?.portfolio_links?.length,
    !!user?.skills?.length,
    !!user?.hourly_rate,
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
};

// ─── main component ───────────────────────────────────────────────────────────

const EditorDashboard = () => {
  const { user, token } = useAuthStore();
  const [profile, setProfile] = useState(null);
  
  const firstName = profile?.name ? profile.name.split(' ')[0] : (user?.name?.split(' ')[0] || 'there');
  const completeness = calcCompleteness(user); // We could use profile here but we'll stick to user logic for now or update it later
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get(`/profiles/${user.id}`);
        setProfile(res.data);
      } catch (e) {
        // ignore
      }
    };
    if (user?.id) fetchProfile();
  }, [user?.id]);

  const upgradePlan = { name: 'Verified Pro Plan', price: '3' };

  const [jobs, setJobs] = useState(MOCK_OPEN_JOBS);
  const [selectedJob, setSelectedJob] = useState(null);
  const [appliedIds, setAppliedIds] = useState(new Set());

  // Attempt to fetch matched jobs; fall back to mock silently
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/jobs/match');
        if (res.data?.length) setJobs(res.data.slice(0, 4));
      } catch (_) {
        // backend not running or no profile setup — fetch standard open jobs
        try {
          const res2 = await api.get('/jobs');
          if (res2.data?.length) setJobs(res2.data.slice(0, 4));
        } catch (e) {
          // ignore
        }
      }
    };
    fetchJobs();
  }, []);

  const handleApplySuccess = (jobId) => {
    setAppliedIds((prev) => new Set(prev).add(jobId));
    setSelectedJob(null);
  };

  const stats = [
    { icon: Send, label: 'Applications Sent', value: 3, delay: 0.05 },
    { icon: Briefcase, label: 'Active Projects', value: 1, delay: 0.1 },
    { icon: DollarSign, label: 'Total Earned', value: '$2,400', delay: 0.15 },
    { icon: Eye, label: 'Profile Views', value: 48, sub: 'this month', delay: 0.2 },
  ];

  return (
    <div className="max-w-5xl mx-auto py-2 space-y-10">

      {/* ── Greeting ──────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex items-center gap-5"
      >
        {profile?.avatar_url ? (
          <img src={profile.avatar_url} alt="Profile" className="w-16 h-16 rounded-full object-cover border-2 border-border-color shrink-0" />
        ) : (
          <div className="w-16 h-16 rounded-full bg-text-main text-bg flex items-center justify-center font-bold text-xl shrink-0">
            {firstName.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <p className="section-label mb-1">Dashboard</p>
          <h1 className="text-3xl font-bold tracking-tight">
            {getGreeting()}, {firstName}.
          </h1>
          <p className="text-[var(--text-muted)] mt-1 text-sm">
            Here's your workspace — find jobs, track applications, and grow.
          </p>
        </div>
      </motion.div>

      {/* ── Profile Completeness Banner ───────────────────────────────────── */}
      {completeness < 100 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="glass-card p-5 flex flex-col sm:flex-row sm:items-center gap-4"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Zap size={15} className="text-amber-500" />
              <p className="text-sm font-semibold">
                Your profile is {completeness}% complete
              </p>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Complete your profile to start getting hired — clients filter by bio, portfolio, and rate.
            </p>
            <div className="mt-3 h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completeness}%` }}
                transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                className="h-full rounded-full bg-[var(--text-main)]"
              />
            </div>
          </div>
          <Link to="/editor/profile" className="btn-primary shrink-0 text-sm">
            Complete Profile
          </Link>
        </motion.div>
      )}

      {/* ── Quick Stats ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* ── Open Jobs ─────────────────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Zap size={18} className="text-amber-500" />
              Recommended for You
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Scored based on your skills, preferences, and rate.</p>
          </div>
          <Link
            to="/jobs"
            className="text-sm text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center gap-1 transition-colors"
          >
            Browse all <ChevronRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {jobs.map((job, i) => {
            const hasApplied = appliedIds.has(job.id);
            return (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.28 + i * 0.06 }}
                className="glass-card flex flex-col overflow-hidden"
              >
                <div className="p-5 flex flex-col gap-3 flex-1">
                  {/* Badges row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <TypeBadge label={job.video_type} />
                      <TypeBadge label={job.required_software} />
                    </div>
                    {job.match_score !== undefined && (
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                        job.recommended ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-[var(--surface)] text-[var(--text-muted)]'
                      }`}>
                        {job.match_score}% Match
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="font-semibold text-sm leading-snug">{job.title}</h3>

                  {/* Budget + deadline */}
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mt-1">
                    <span className="flex items-center gap-1">
                      <DollarSign size={12} />
                      ${job.budget_min} – ${job.budget_max}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      Due {formatDeadline(job.deadline)}
                    </span>
                  </div>
                  
                  {/* Match Reason */}
                  {job.reason && (
                    <div className="mt-2 text-[11px] text-[var(--text-muted)] bg-[var(--surface)] p-2.5 rounded-lg border border-[var(--border-color)]">
                      <span className="font-semibold block mb-0.5">Why you match:</span>
                      {job.reason}
                    </div>
                  )}
                </div>

                {/* Apply button area */}
                <div className="p-4 pt-0">
                  {hasApplied ? (
                    <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-500 font-medium py-2 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                      <CheckCircle size={13} />
                      Application sent
                    </div>
                  ) : (
                    <button
                      onClick={() => setSelectedJob(job)}
                      className="btn-primary w-full text-xs py-2"
                    >
                      <Send size={13} />
                      Apply Now
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* ── My Applications ───────────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35 }}
      >
        <h2 className="text-lg font-semibold mb-4">My Applications</h2>

        <div className="glass-card divide-y divide-[var(--border-color)]">
          {MOCK_MY_APPLICATIONS.length === 0 ? (
            <div className="p-6">
              <EmptyState 
                icon={Send} 
                title="No applications yet" 
                description="You haven't applied to any jobs yet. Browse open jobs to get started." 
                actionLabel="Browse Jobs" 
                actionLink="/jobs" 
              />
            </div>
          ) : (
            MOCK_MY_APPLICATIONS.map((app) => (
              <div key={app.id} className="flex items-center justify-between px-6 py-4 gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{app.jobTitle}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Applied {new Date(app.appliedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <AppStatusPill status={app.status} />
              </div>
            ))
          )}
        </div>
      </motion.section>

      {/* ── Earnings Card ─────────────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.42 }}
      >
        <div className="glass-card p-6 flex items-center justify-between gap-4">
          <div>
            <p className="section-label mb-1">Total Earned</p>
            <p className="text-4xl font-bold tracking-tight">$2,400</p>
            <p className="text-xs text-[var(--text-muted)] mt-1.5">Across 4 completed projects</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-[var(--surface)] flex items-center justify-center">
            <TrendingUp size={26} className="text-[var(--text-main)]" />
          </div>
        </div>
      </motion.section>

      {/* ── Apply Modal ───────────────────────────────────────────────────── */}
      {selectedJob && (
        <ApplyModal
          job={selectedJob}
          token={token}
          userRate={user?.hourly_rate}
          onClose={() => setSelectedJob(null)}
          onSuccess={() => handleApplySuccess(selectedJob.id)}
        />
      )}

      {showPayment && (
        <UPIPaymentModal
          plan={upgradePlan}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            // Upgrade state callback
          }}
        />
      )}

    </div>
  );
};

export default EditorDashboard;
