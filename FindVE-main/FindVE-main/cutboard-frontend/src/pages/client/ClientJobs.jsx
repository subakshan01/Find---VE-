import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase, Clock, Users, ChevronLeft } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';
import EmptyState from '../../components/EmptyState';

const formatDate = (isoDate) =>
  new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const StatusBadge = ({ status }) => {
  let cfg = {
    dot: 'bg-[var(--text-muted)]',
    text: 'text-[var(--text-muted)]',
    bg: 'bg-[var(--surface)]',
    border: 'border-[var(--border-color)]',
  };
  if (status === 'Open') cfg = {
    dot: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-800',
  };
  else if (status === 'In Progress') cfg = {
    dot: 'bg-blue-500',
    text: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-200 dark:border-blue-800',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {status}
    </span>
  );
};

const ClientJobs = () => {
  const token = useAuthStore((s) => s.token);
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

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

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex items-center gap-4"
      >
        <Link to="/client/dashboard" className="btn-secondary px-2">
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your Jobs</h1>
          <p className="text-[var(--text-muted)] mt-1 text-sm">
            View and manage all your posted jobs.
          </p>
        </div>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        {loadingJobs ? (
          <div className="py-10 text-center text-[var(--text-muted)]">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <EmptyState 
            icon={Briefcase} 
            title="No jobs posted yet" 
            description="Post your first job and start receiving applications." 
            actionLabel="Post your first job" 
            actionLink="/client/post-job" 
          />
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="hidden md:grid grid-cols-[1fr_140px_120px_80px_140px] gap-4 px-6 py-3 border-b border-[var(--border-color)]">
              <span className="section-label">Job Title</span>
              <span className="section-label">Posted</span>
              <span className="section-label">Status</span>
              <span className="section-label text-center">Applicants</span>
              <span className="section-label text-right">Action</span>
            </div>

            {jobs.map((job, i) => {
              const applicantCount = job.bids && job.bids[0] ? job.bids[0].count : 0;
              const displayStatus = job.status === 'open' ? 'Open' : job.status === 'in_progress' ? 'In Progress' : 'Completed';
              return (
              <div
                key={job.id}
                className={`flex flex-col md:grid md:grid-cols-[1fr_140px_120px_80px_140px] gap-4 items-start md:items-center px-6 py-4 ${
                  i < jobs.length - 1 ? 'border-b border-[var(--border-color)]' : ''
                } hover:bg-[var(--surface)] transition-colors`}
              >
                <div>
                  <p className="font-medium text-sm leading-snug">{job.title}</p>
                  <p className="md:hidden text-xs text-[var(--text-muted)] mt-1 flex items-center gap-1">
                    <Clock size={11} /> {formatDate(job.created_at)}
                  </p>
                </div>
                <div className="hidden md:flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
                  <Clock size={13} />
                  {formatDate(job.created_at)}
                </div>
                <div>
                  <StatusBadge status={displayStatus} />
                </div>
                <div className="hidden md:flex items-center justify-center gap-1.5 text-sm font-medium">
                  <Users size={14} className="text-[var(--text-muted)]" />
                  {applicantCount}
                </div>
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
    </div>
  );
};

export default ClientJobs;
