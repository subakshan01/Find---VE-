import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, Star, MapPin, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import api from '../../lib/api';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';
import EditorSkeletonCard from '../../components/skeletons/EditorSkeletonCard';

const SOFTWARE_OPTIONS = ['All', 'Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Final Cut Pro', 'Motion Graphics'];

const RATE_OPTIONS = [
  { label: 'Any Rate', value: 'any' },
  { label: 'Under $30/hr', value: 'under30' },
  { label: '$30–$60/hr', value: '30to60' },
  { label: '$60+/hr', value: 'above60' },
];

const SORT_OPTIONS = [
  { label: 'Top Rated', value: 'rating' },
  { label: 'Newest', value: 'newest' },
  { label: 'Most Reviews', value: 'reviews' },
];

const AVATAR_COLORS = [
  'bg-violet-600', 'bg-blue-600', 'bg-emerald-600', 'bg-rose-600',
  'bg-amber-600', 'bg-cyan-600', 'bg-fuchsia-600', 'bg-indigo-600',
];

const getAvatarColor = (name = '') => {
  const idx = (name.charCodeAt(0) || 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
};

const MOCK_EDITORS = [
  {
    id: 'mock-1',
    name: 'Marcus Reid',
    location: 'Los Angeles, CA',
    tagline: 'YouTube & documentary specialist',
    skills: ['Premiere Pro', 'After Effects', 'Color Grading'],
    hourly_rate: 55,
    rating: 4.9,
    review_count: 42,
    available: true,
    created_at: '2024-01-15',
  },
  {
    id: 'mock-2',
    name: 'Priya Nair',
    location: 'Austin, TX',
    tagline: 'Motion graphics & brand videos',
    skills: ['After Effects', 'Motion Graphics', 'Cinema 4D'],
    hourly_rate: 70,
    rating: 5.0,
    review_count: 28,
    available: true,
    created_at: '2024-02-10',
  },
  {
    id: 'mock-3',
    name: 'Jake Torres',
    location: 'New York, NY',
    tagline: 'Short-form content & reels expert',
    skills: ['DaVinci Resolve', 'Premiere Pro', 'Sound Design'],
    hourly_rate: 40,
    rating: 4.7,
    review_count: 61,
    available: false,
    created_at: '2023-11-20',
  },
  {
    id: 'mock-4',
    name: 'Sofia Andersson',
    location: 'Remote (Sweden)',
    tagline: 'Cinematic wedding & event films',
    skills: ['Final Cut Pro', 'DaVinci Resolve', 'LUTs'],
    hourly_rate: 65,
    rating: 4.8,
    review_count: 19,
    available: true,
    created_at: '2024-03-01',
  },
  {
    id: 'mock-5',
    name: 'DeShawn Walters',
    location: 'Atlanta, GA',
    tagline: 'Music videos & hip-hop content',
    skills: ['Premiere Pro', 'After Effects', 'VFX'],
    hourly_rate: 80,
    rating: 4.9,
    review_count: 35,
    available: true,
    created_at: '2023-09-05',
  },
  {
    id: 'mock-6',
    name: 'Anika Sharma',
    location: 'Mumbai, India',
    tagline: 'Corporate & explainer video pro',
    skills: ['After Effects', 'Motion Graphics', 'Premiere Pro'],
    hourly_rate: 25,
    rating: 4.6,
    review_count: 14,
    available: false,
    created_at: '2024-04-18',
  },
];

const StarRating = ({ rating, count, size = 12 }) => (
  <div className="flex items-center gap-1.5">
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={star <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-border-color fill-border-color'}
        />
      ))}
    </div>
    <span className="text-xs text-text-muted font-medium">
      {rating?.toFixed(1)} {count !== undefined && <span className="text-text-muted/60">({count})</span>}
    </span>
  </div>
);

const EditorCard = ({ editor, index }) => {
  const initials = editor.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  const avatarColor = getAvatarColor(editor.name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.3 }}
      className="glass-card p-5 flex flex-col gap-4 hover:border-text-main/20 group"
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-lg flex items-center justify-center text-sm font-bold text-white flex-shrink-0 ${avatarColor}`}>
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-text-main leading-tight">{editor.name}</h3>
              {editor.available && (
                <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                  Available
                </span>
              )}
            </div>
            {editor.location && (
              <div className="flex items-center gap-1 mt-0.5">
                <MapPin size={10} className="text-text-muted flex-shrink-0" />
                <span className="text-xs text-text-muted truncate">{editor.location}</span>
              </div>
            )}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="text-base font-bold text-text-main">${editor.hourly_rate}<span className="text-xs font-normal text-text-muted">/hr</span></div>
        </div>
      </div>

      {/* Rating */}
      <StarRating rating={editor.rating || 0} count={editor.review_count || 0} />

      {/* Tagline */}
      {editor.tagline && (
        <p className="text-xs text-text-muted leading-relaxed line-clamp-2">{editor.tagline}</p>
      )}

      {/* Skills */}
      {editor.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {editor.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="text-[10px] px-2 py-0.5 rounded-md bg-surface border border-border-color text-text-muted font-medium"
            >
              {skill}
            </span>
          ))}
          {editor.skills.length > 4 && (
            <span className="text-[10px] px-2 py-0.5 text-text-muted">+{editor.skills.length - 4}</span>
          )}
        </div>
      )}

      {/* CTA */}
      <div className="pt-1 mt-auto">
        <Link
          to={`/editors/${editor.id}`}
          className="btn-secondary text-xs px-4 py-2 w-full text-center"
        >
          View Profile
        </Link>
      </div>
    </motion.div>
  );
};

const BrowseEditors = () => {
  const [editors, setEditors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');   // raw input — instant
  const [searchTerm, setSearchTerm] = useState('');     // debounced — used for filter
  const [softwareFilter, setSoftwareFilter] = useState('All');
  const [rateFilter, setRateFilter] = useState('any');
  const [sortBy, setSortBy] = useState('rating');
  const [showSort, setShowSort] = useState(false);
  const debounceTimer = useRef(null);

  useEffect(() => {
    const fetchEditors = async () => {
      try {
        const res = await api.get('/profiles');
        const data = Array.isArray(res.data) ? res.data : [];
        setEditors(data.length > 0 ? data : MOCK_EDITORS);
      } catch {
        setEditors(MOCK_EDITORS);
      } finally {
        setLoading(false);
      }
    };
    fetchEditors();
  }, []);

  const filtered = useMemo(() => {
    let list = [...editors];

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (e) =>
          e.name?.toLowerCase().includes(q) ||
          e.skills?.some((s) => s.toLowerCase().includes(q)) ||
          e.tagline?.toLowerCase().includes(q)
      );
    }

    if (softwareFilter !== 'All') {
      list = list.filter((e) =>
        e.skills?.some((s) => s.toLowerCase().includes(softwareFilter.toLowerCase()))
      );
    }

    if (rateFilter !== 'any') {
      list = list.filter((e) => {
        const rate = Number(e.hourly_rate) || 0;
        if (rateFilter === 'under30') return rate < 30;
        if (rateFilter === '30to60') return rate >= 30 && rate <= 60;
        if (rateFilter === 'above60') return rate > 60;
        return true;
      });
    }

    if (sortBy === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sortBy === 'reviews') list.sort((a, b) => (b.review_count || 0) - (a.review_count || 0));
    if (sortBy === 'newest') list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

    return list;
  }, [editors, searchTerm, softwareFilter, rateFilter, sortBy]);

  const hasFilters = searchTerm || softwareFilter !== 'All' || rateFilter !== 'any';

  const clearFilters = useCallback(() => {
    setSearchInput('');
    setSearchTerm('');
    setSoftwareFilter('All');
    setRateFilter('any');
  }, []);

  const handleSearch = useCallback((e) => {
    const val = e.target.value;
    setSearchInput(val);  // update input immediately
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => setSearchTerm(val), 200);
  }, []);
  const handleSoftware = useCallback((opt) => setSoftwareFilter(opt), []);
  const handleRate = useCallback((e) => setRateFilter(e.target.value), []);
  const handleSort = useCallback((val) => { setSortBy(val); setShowSort(false); }, []);

  const currentSortLabel = SORT_OPTIONS.find((o) => o.value === sortBy)?.label;

  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      <Navbar />

      {/* Header */}
      <div className="border-b border-border-color pt-24 pb-10 bg-card">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <p className="section-label mb-3">Editors</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main">
                Find your editor.
              </h1>
              <p className="text-text-muted text-sm mt-1.5">
                {loading
                  ? 'Loading editors...'
                  : `${filtered.length} editor${filtered.length !== 1 ? 's' : ''} available`}
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              <input
                type="text"
                placeholder="Search by name or skill..."
                className="input-field pl-9 pr-9"
                value={searchInput}
                onChange={handleSearch}
              />
              {searchInput && (
                <button
                  onClick={() => { setSearchInput(''); setSearchTerm(''); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Filters row */}
          <div className="mt-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              <SlidersHorizontal size={14} className="text-text-muted flex-shrink-0" />
              {SOFTWARE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => handleSoftware(opt)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    softwareFilter === opt
                      ? 'border-text-main bg-surface text-text-main font-medium'
                      : 'border-border-color text-text-muted hover:border-text-muted'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {/* Rate + Sort */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Rate filter */}
              <div className="relative">
                <select
                  value={rateFilter}
                  onChange={handleRate}
                  className="text-xs px-3 py-1.5 rounded-full border border-border-color text-text-muted bg-card appearance-none pr-7 hover:border-text-muted transition-colors cursor-pointer"
                >
                  {RATE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              </div>

              {/* Sort */}
              <div className="relative">
                <button
                  onClick={() => setShowSort((v) => !v)}
                  className="text-xs px-3 py-1.5 rounded-full border border-border-color text-text-muted hover:border-text-muted transition-colors flex items-center gap-1.5 bg-card"
                >
                  {currentSortLabel}
                  <ChevronDown size={11} className={`transition-transform ${showSort ? 'rotate-180' : ''}`} />
                </button>
                {showSort && (
                  <div className="absolute right-0 top-full mt-1.5 bg-card border border-border-color rounded-lg shadow-lg py-1 z-10 min-w-[140px]">
                    {SORT_OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        onClick={() => handleSort(o.value)}
                        className={`w-full text-left text-xs px-3 py-2 hover:bg-surface transition-colors ${sortBy === o.value ? 'text-text-main font-medium' : 'text-text-muted'}`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-text-muted hover:text-text-main underline underline-offset-2 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-grow">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <EditorSkeletonCard key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <p className="text-4xl mb-4">🎬</p>
              <p className="text-xl font-bold text-text-main mb-2">No editors found</p>
              <p className="text-text-muted text-sm mb-6">
                Try a different search or adjust your filters.
              </p>
              <button onClick={clearFilters} className="btn-secondary text-sm px-5 py-2">
                Clear filters
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((editor, index) => (
                <EditorCard key={editor.id} editor={editor} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BrowseEditors;
