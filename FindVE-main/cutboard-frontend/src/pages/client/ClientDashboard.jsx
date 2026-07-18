import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Plus,
  Clock,
  CheckCircle,
  Users,
  TrendingUp,
  ChevronRight,
  Circle,
  Zap,
} from 'lucide-react';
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

const formatDate = (isoDate) =>
  new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

// ─── mock data ───────────────────────────────────────────────────────────────

// MOCK_JOBS removed, fetching from API
const MOCK_ACTIVITY = [
  {
    id: 'a1',
    text: 'Alex Rivera applied to "10-Minute YouTube Tech Review Edit"',
    time: '2 hours ago',
  },
  {
    id: 'a2',
    text: 'Priya Mehta applied to "Short-Form Instagram Reels (5 videos)"',
    time: '5 hours ago',
  },
  {
    id: 'a3',
    text: 'You hired Jordan Lee for "Corporate Brand Video — 3 min cut"',
    time: '1 day ago',
  },
  {
    id: 'a4',
    text: 'Sam Torres applied to "Short-Form Instagram Reels (5 videos)"',
    time: '2 days ago',
  },
];

// ─── status badge config ──────────────────────────────────────────────────────

const STATUS_CONFIG = {
  Open: {
    dot: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-800',
  },
  'In Review': {
    dot: 'bg-amber-500',
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-200 dark:border-amber-800',
  },
  'In Progress': {
    dot: 'bg-blue-500',
    text: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-200 dark:border-blue-800',
  },
  Completed: {
    dot: 'bg-[var(--text-muted)]',
    text: 'text-[var(--text-muted)]',
    bg: 'bg-[var(--surface)]',
    border: 'border-[var(--border-color)]',
  },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG['Completed'];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {status}
    </span>
  );
};

// ─── stat card ────────────────────────────────────────────────────────────────

const StatCard = ({ icon: Icon, label, value, delay }) => (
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
    </div>
  </motion.div>
);

// ─── main component ───────────────────────────────────────────────────────────

const ClientDashboard = () => {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const [profile, setProfile] = useState(null);

  const firstName = profile?.name ? profile.name.split(' ')[0] : (user?.name?.split(' ')[0] || 'there');
  const [showPayment, setShowPayment] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/profiles/${user.id}`);
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
        }
      } catch (error) {
        // ignore
      }
    };
    if (user?.id) fetchProfile();
  }, [user?.id]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/jobs/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setJobs(data);
        }
      } catch (error) {
        console.error('Failed to fetch jobs', error);
      } finally {
        setLoadingJobs(false);
      }
    };
    if (token) fetchJobs();
  }, [token]);

  const upgradePlan = { name: 'Pro Creator Plan', price: '3' };

  const stats = [
    { icon: Briefcase, label: 'Active Jobs', value: 2, delay: 0.05 },
    { icon: Users, label: 'Pending Applications', value: 19, delay: 0.1 },
    { icon: TrendingUp, label: 'In Progress', value: 1, delay: 0.15 },
    { icon: CheckCircle, label: 'Completed', value: 4, delay: 0.2 },
  ];

  return (
    <div className="max-w-5xl mx-auto py-2 space-y-10">

      {/* ── Greeting ──────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex items-end justify-between"
      >
        <div className="flex items-center gap-5">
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
              Here's what's happening with your projects today.
            </p>
          </div>
        </div>

        <Link to="/client/post-job" className="btn-primary shrink-0">
          <Plus size={16} />
          Post a New Job
        </Link>
      </motion.div>

      {/* ── Quick Stats ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* ── Your Jobs ─────────────────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Your Jobs</h2>
          <Link
            to="/client/jobs"
            className="text-sm text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center gap-1 transition-colors"
          >
            View all <ChevronRight size={14} />
          </Link>
        </div>

        {loadingJobs ? (
          <div className="py-10 text-center text-[var(--text-muted)]">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          /* ── Empty State ────────────────────────────────────────────────── */
          <EmptyState 
            icon={Briefcase} 
            title="No jobs posted yet" 
            description="Post your first job and start receiving applications from talented editors within minutes." 
            actionLabel="Post your first job" 
            actionLink="/client/post-job" 
          />
        ) : (
          <div className="glass-card overflow-hidden">
            {/* Table header */}
            <div className="hidden md:grid grid-cols-[1fr_140px_120px_80px_140px] gap-4 px-6 py-3 border-b border-[var(--border-color)]">
              <span className="section-label">Job Title</span>
              <span className="section-label">Posted</span>
              <span className="section-label">Status</span>
              <span className="section-label text-center">Applicants</span>
              <span className="section-label text-right">Action</span>
            </div>

            {/* Rows */}
            {jobs.slice(0, 3).map((job, i) => {
              // Supabase bids(count) returns an array like [{count: 5}]
              const applicantCount = job.bids && job.bids[0] ? job.bids[0].count : 0;
              const displayStatus = job.status === 'open' ? 'Open' : job.status === 'in_progress' ? 'In Progress' : 'Completed';
              return (
              <div
                key={job.id}
                className={`flex flex-col md:grid md:grid-cols-[1fr_140px_120px_80px_140px] gap-4 items-start md:items-center px-6 py-4 ${
                  i < jobs.slice(0, 3).length - 1 ? 'border-b border-[var(--border-color)]' : ''
                } hover:bg-[var(--surface)] transition-colors`}
              >
                {/* Title */}
                <div>
                  <p className="font-medium text-sm leading-snug">{job.title}</p>
                  {/* Mobile-only meta */}
                  <p className="md:hidden text-xs text-[var(--text-muted)] mt-1 flex items-center gap-1">
                    <Clock size={11} /> {formatDate(job.created_at)}
                  </p>
                </div>

                {/* Posted date — desktop */}
                <div className="hidden md:flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
                  <Clock size={13} />
                  {formatDate(job.created_at)}
                </div>

                {/* Status badge */}
                <div>
                  <StatusBadge status={displayStatus} />
                </div>

                {/* Applicant count */}
                <div className="hidden md:flex items-center justify-center gap-1.5 text-sm font-medium">
                  <Users size={14} className="text-[var(--text-muted)]" />
                  {applicantCount}
                </div>

                {/* Action */}
                <div className="md:flex md:justify-end">
                  <Link
                    to={`/client/jobs/${job.id}/applications`}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    View Applicants
                  </Link>
                </div>
              </div>
            )})}
          </div>
        )}
      </motion.section>

      {/* ── Recent Activity ───────────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.32 }}
      >
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <div className="glass-card divide-y divide-[var(--border-color)]">
          {MOCK_ACTIVITY.map((item) => (
            <div key={item.id} className="flex items-start gap-3 px-6 py-4">
              <div className="mt-1 shrink-0">
                <Circle size={7} className="fill-[var(--text-muted)] text-[var(--text-muted)]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm leading-relaxed">{item.text}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{item.time}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {showPayment && (
        <UPIPaymentModal
          plan={upgradePlan}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            // Upgrade visual state simulation (e.g. could trigger reload or show badge)
          }}
        />
      )}

    </div>
  );
};

export default ClientDashboard;
