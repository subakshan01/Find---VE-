import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Star, MapPin, Clock, CheckCircle, Share2, ExternalLink,
  Play, Briefcase, MessageSquare, Users, Calendar, ArrowLeft,
} from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';
import useAuthStore from '../../store/useAuthStore';
import Loader from '../../components/Loader';

/* ─── helpers ─────────────────────────────────────────── */

const AVATAR_COLORS = [
  'bg-violet-600', 'bg-blue-600', 'bg-emerald-600', 'bg-rose-600',
  'bg-amber-600', 'bg-cyan-600', 'bg-fuchsia-600', 'bg-indigo-600',
];

const getAvatarColor = (name = '') => {
  const idx = (name.charCodeAt(0) || 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
};

const getYouTubeId = (url = '') => {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
};

const getVimeoId = (url = '') => {
  const match = url.match(/vimeo\.com\/(\d+)/);
  return match ? match[1] : null;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

/* ─── mock data ────────────────────────────────────────── */

const MOCK_PROFILE = {
  id: 'mock',
  name: 'Marcus Reid',
  location: 'Los Angeles, CA',
  tagline: 'YouTube & documentary specialist',
  bio: "I've been editing professionally for 7+ years, working with YouTubers, brands, and documentary filmmakers across the US. I love storytelling through pacing, sound design, and subtle color work that makes footage feel alive — not just assembled. Whether it's a 90-second reel or a 60-minute doc, I bring the same care to every frame.",
  skills: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Color Grading', 'Sound Design', 'Motion Graphics'],
  hourly_rate: 55,
  available: true,
  portfolio_links: [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/watch?v=9bZkp7q19f0',
    'https://vimeo.com/148751763',
  ],
  created_at: '2023-08-12',
  rating: 4.9,
  review_count: 42,
  jobs_completed: 38,
  response_time: '< 2 hrs',
  repeat_clients: 14,
  experience_years: 7,
  social_links: ['https://twitter.com/marcusreid', 'https://linkedin.com/in/marcusreid']
};

const MOCK_REVIEWS = [
  {
    id: 1,
    client_name: 'Sarah K.',
    rating: 5,
    comment: "Marcus delivered exactly what I envisioned — and faster than expected. The pacing on the documentary edit was just *chef's kiss*. Will absolutely hire again.",
    date: '2024-11-03',
  },
  {
    id: 2,
    client_name: 'James O.',
    rating: 5,
    comment: 'Super communicative throughout. He caught things in the footage I totally missed. The final cut was miles ahead of what I handed him.',
    date: '2024-09-18',
  },
  {
    id: 3,
    client_name: 'Leila M.',
    rating: 4,
    comment: 'Great work overall. A few rounds of revision but he was patient and got it right. Color grading looked stunning.',
    date: '2024-07-22',
  },
];

const MOCK_PROJECTS = [
  {
    id: 1,
    title: 'Travel Vlog Series – Southeast Asia',
    rating: 5,
    date: '2024-10-15',
    description: '12-episode YouTube series. Handled all editing, color grading, and audio cleanup.',
  },
  {
    id: 2,
    title: 'Brand Documentary – Artisan Coffee Co.',
    rating: 5,
    date: '2024-08-05',
    description: '20-minute brand film. Interview editing, B-roll assembly, and music sync.',
  },
  {
    id: 3,
    title: 'Short Film – "The Last Train"',
    rating: 4,
    date: '2024-05-30',
    description: 'Indie short film, 18 min. Narrative editing + sound mix.',
  },
];

/* ─── sub-components ───────────────────────────────────── */

const StarRating = ({ rating, size = 14 }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={size}
        className={star <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-border-color fill-border-color'}
      />
    ))}
  </div>
);

const PortfolioCard = ({ url, index }) => {
  const ytId = getYouTubeId(url);
  const vimeoId = getVimeoId(url);

  if (ytId) {
    const thumbnail = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    return (
      <motion.a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1 }}
        className="glass-card overflow-hidden group block"
      >
        <div className="relative aspect-video overflow-hidden">
          <img
            src={thumbnail}
            alt={`Portfolio video ${index + 1}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/50 transition-colors">
            <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Play size={20} className="text-black fill-black translate-x-0.5" />
            </div>
          </div>
        </div>
        <div className="p-3 flex items-center justify-between">
          <span className="text-xs text-text-muted font-medium">YouTube</span>
          <ExternalLink size={12} className="text-text-muted" />
        </div>
      </motion.a>
    );
  }

  if (vimeoId) {
    return (
      <motion.a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1 }}
        className="glass-card overflow-hidden group block"
      >
        <div className="relative aspect-video bg-surface flex items-center justify-center overflow-hidden">
          <div className="w-12 h-12 rounded-full bg-border-color flex items-center justify-center group-hover:bg-text-muted transition-colors">
            <Play size={20} className="text-text-main fill-text-main translate-x-0.5" />
          </div>
        </div>
        <div className="p-3 flex items-center justify-between">
          <span className="text-xs text-text-muted font-medium">Vimeo</span>
          <ExternalLink size={12} className="text-text-muted" />
        </div>
      </motion.a>
    );
  }

  // Generic link card
  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="glass-card p-4 flex items-center gap-3 group"
    >
      <ExternalLink size={16} className="text-text-muted flex-shrink-0" />
      <span className="text-sm text-text-muted truncate group-hover:text-text-main transition-colors">{url}</span>
    </motion.a>
  );
};

/* ─── main component ────────────────────────────────────── */

const EditorPublicProfile = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuthStore();

  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, reviewsRes] = await Promise.allSettled([
          api.get(`/profiles/${id}`),
          api.get(`/reviews/${id}`),
        ]);

        if (profileRes.status === 'fulfilled' && profileRes.value.data) {
          setProfile(profileRes.value.data);
        } else {
          setProfile({ ...MOCK_PROFILE, id });
        }

        if (reviewsRes.status === 'fulfilled' && Array.isArray(reviewsRes.value.data)) {
          setReviews(reviewsRes.value.data.length > 0 ? reviewsRes.value.data : MOCK_REVIEWS);
        } else {
          setReviews(MOCK_REVIEWS);
        }
      } catch {
        setProfile({ ...MOCK_PROFILE, id });
        setReviews(MOCK_REVIEWS);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleInvite = () => {
    if (!isAuthenticated || user?.role !== 'client') {
      toast('Post a job first to invite editors.', { icon: '💡' });
      return;
    }
    toast.success('Invitation sent!');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      toast.success('Profile link copied to clipboard!');
    }).catch(() => {
      toast.error('Could not copy link.');
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex flex-col">
        <Navbar />
        <Loader text="Loading profile..." />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-bg flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center text-center px-5">
          <div>
            <p className="text-4xl mb-4">🎬</p>
            <h2 className="text-xl font-bold text-text-main mb-2">Editor not found</h2>
            <p className="text-text-muted text-sm mb-6">This profile doesn't exist or was removed.</p>
            <Link to="/editors" className="btn-primary text-sm px-5 py-2">Browse Editors</Link>
          </div>
        </div>
      </div>
    );
  }

  const initials = profile.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  const avatarColor = getAvatarColor(profile.name);
  const portfolioLinks = Array.isArray(profile.portfolio_links)
    ? profile.portfolio_links
    : typeof profile.portfolio_links === 'string'
    ? profile.portfolio_links.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  const skills = Array.isArray(profile.skills)
    ? profile.skills
    : typeof profile.skills === 'string'
    ? profile.skills.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  const socialLinks = Array.isArray(profile.social_links)
    ? profile.social_links
    : typeof profile.social_links === 'string'
    ? profile.social_links.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
      : profile.rating?.toFixed(1) || '—';

  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      <Navbar />

      <div className="flex-grow pt-20">
        {/* Back link */}
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-2">
          <Link to="/editors" className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-main transition-colors">
            <ArrowLeft size={13} /> Back to editors
          </Link>
        </div>

        <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-16 pt-4">
          <div className="flex flex-col lg:flex-row gap-8 items-start">

            {/* ── LEFT SIDEBAR ── */}
            <motion.aside
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="w-full lg:w-80 flex-shrink-0 lg:sticky lg:top-24"
            >
              <div className="glass-card p-6 flex flex-col gap-5">
                {/* Avatar + name */}
                <div className="flex flex-col items-center text-center gap-3">
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold text-white ${avatarColor}`}>
                    {initials}
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-text-main">{profile.name}</h1>
                    {profile.location && (
                      <div className="flex items-center justify-center gap-1 mt-1">
                        <MapPin size={12} className="text-text-muted" />
                        <span className="text-xs text-text-muted">{profile.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Rating */}
                  <div className="flex flex-col items-center gap-1">
                    <StarRating rating={Number(avgRating)} size={16} />
                    <span className="text-sm font-semibold text-text-main">
                      {avgRating} <span className="text-text-muted font-normal text-xs">({reviews.length} reviews)</span>
                    </span>
                  </div>

                  {/* Rate */}
                  <div className="text-2xl font-bold text-text-main">
                    ${profile.hourly_rate}<span className="text-base font-normal text-text-muted">/hr</span>
                  </div>

                  {/* Availability */}
                  {profile.available ? (
                    <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                      Available for work
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted bg-surface border border-border-color px-3 py-1 rounded-full">
                      <span className="w-2 h-2 rounded-full bg-text-muted inline-block" />
                      Currently busy
                    </span>
                  )}
                </div>

                <div className="border-t border-border-color" />

                {/* Member since */}
                {profile.created_at && (
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <Calendar size={13} className="flex-shrink-0" />
                    Member since {formatDate(profile.created_at)}
                  </div>
                )}

                {/* Skills */}
                {skills.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="text-xs px-2 py-0.5 rounded-md bg-surface border border-border-color text-text-muted font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t border-border-color" />

                {/* CTA buttons */}
                <div className="flex flex-col gap-2">
                  <button onClick={handleInvite} className="btn-primary w-full text-sm py-2.5">
                    Invite to Job
                  </button>
                  <button onClick={handleShare} className="btn-secondary w-full text-sm py-2.5 gap-2">
                    <Share2 size={14} /> Share Profile
                  </button>
                </div>
              </div>
            </motion.aside>

            {/* ── MAIN CONTENT ── */}
            <motion.main
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="flex-1 min-w-0 space-y-8"
            >
              {/* Stats strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { icon: <CheckCircle size={16} />, label: 'Jobs Completed', value: profile.jobs_completed ?? MOCK_PROFILE.jobs_completed },
                  { icon: <Star size={16} />, label: 'Avg Rating', value: avgRating },
                  { icon: <Briefcase size={16} />, label: 'Experience', value: profile.experience_years ? `${profile.experience_years} Yrs` : (MOCK_PROFILE.experience_years + ' Yrs') },
                  { icon: <Users size={16} />, label: 'Repeat Clients', value: profile.repeat_clients ?? MOCK_PROFILE.repeat_clients },
                ].map(({ icon, label, value }, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 + 0.2 }}
                    key={label} 
                    className="glass-card p-4 text-center group"
                  >
                    <div className="text-text-muted flex justify-center mb-1 group-hover:text-primary transition-colors">{icon}</div>
                    <div className="text-lg font-bold text-text-main group-hover:text-primary transition-colors">{value}</div>
                    <div className="text-[10px] text-text-muted font-medium uppercase tracking-wide mt-0.5">{label}</div>
                  </motion.div>
                ))}
              </div>

              {/* About */}
              {profile.bio && (
                <section className="glass-card p-6">
                  <h2 className="text-base font-semibold text-text-main mb-4">About</h2>
                  <p className="text-sm text-text-muted leading-relaxed whitespace-pre-line mb-6">{profile.bio}</p>
                  
                  {socialLinks.length > 0 && (
                    <div className="pt-4 border-t border-border-color">
                      <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">On the Web</h3>
                      <div className="flex flex-wrap gap-3">
                        {socialLinks.map(link => (
                          <a key={link} href={link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-primary transition-colors bg-surface px-3 py-1.5 rounded-full border border-border-color">
                            <ExternalLink size={12} />
                            {new URL(link).hostname.replace('www.', '')}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Portfolio */}
              {portfolioLinks.length > 0 && (
                <section>
                  <h2 className="text-base font-semibold text-text-main mb-4">Portfolio</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {portfolioLinks.map((url, i) => (
                      <PortfolioCard key={url} url={url} index={i} />
                    ))}
                  </div>
                </section>
              )}

              {/* Project History */}
              <section>
                <h2 className="text-base font-semibold text-text-main mb-4">Project History</h2>
                <div className="space-y-3">
                  {MOCK_PROJECTS.map((project, i) => (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08 }}
                      className="glass-card p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <Briefcase size={13} className="text-text-muted flex-shrink-0" />
                            <h3 className="text-sm font-semibold text-text-main">{project.title}</h3>
                          </div>
                          <p className="text-xs text-text-muted leading-relaxed">{project.description}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <StarRating rating={project.rating} size={12} />
                          <p className="text-xs text-text-muted mt-1">
                            {new Date(project.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* Reviews */}
              <section>
                <h2 className="text-base font-semibold text-text-main mb-4">
                  Reviews <span className="text-text-muted font-normal text-sm">({reviews.length})</span>
                </h2>
                {reviews.length === 0 ? (
                  <div className="glass-card p-8 text-center">
                    <MessageSquare size={24} className="text-text-muted mx-auto mb-3 opacity-40" />
                    <p className="text-sm text-text-muted">No reviews yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review, i) => (
                      <motion.div
                        key={review.id}
                        initial={{ opacity: 0, y: 8 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.08 }}
                        className="glass-card p-5"
                      >
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${getAvatarColor(review.client_name)}`}>
                              {review.client_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-text-main">{review.client_name}</p>
                              <p className="text-xs text-text-muted">
                                {review.date
                                  ? new Date(review.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                                  : ''}
                              </p>
                            </div>
                          </div>
                          <StarRating rating={review.rating} size={13} />
                        </div>
                        <p className="text-sm text-text-muted leading-relaxed">{review.comment}</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </section>
            </motion.main>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default EditorPublicProfile;
