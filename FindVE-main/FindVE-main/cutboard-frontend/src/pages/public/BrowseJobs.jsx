import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, DollarSign, Calendar, SlidersHorizontal, X } from 'lucide-react';
import api from '../../lib/api';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';
import JobSkeletonCard from '../../components/skeletons/JobSkeletonCard';
import { useDebounce } from '../../hooks/useDebounce';

// Software filter options
const SOFTWARE_OPTIONS = ['All', 'Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Final Cut Pro'];

const BrowseJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [softwareFilter, setSoftwareFilter] = useState('All');

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const fetchJobs = async (pageNum, isLoadMore = false) => {
    try {
      if (isLoadMore) setLoadingMore(true);
      else setLoading(true);

      const response = await api.get(`/jobs?page=${pageNum}&limit=12`);
      const newJobs = response.data;
      
      if (newJobs.length < 12) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }

      setJobs(prev => isLoadMore ? [...prev, ...newJobs] : newJobs);
    } catch (error) {
      console.error('Failed to fetch jobs', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchJobs(1, false);
  }, []);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchJobs(nextPage, true);
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch =
      job.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
      job.description?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
      job.required_software?.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
    const matchesSoftware =
      softwareFilter === 'All' ||
      job.required_software?.toLowerCase().includes(softwareFilter.toLowerCase());
    return matchesSearch && matchesSoftware;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setSoftwareFilter('All');
  };
  const hasFilters = searchTerm || softwareFilter !== 'All';

  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      <Helmet>
        <title>Browse Video Editing Jobs — FindVE</title>
        <meta name="description" content="Discover hundreds of open video editing projects. Filter by software, budget, and project type to find your next gig." />
      </Helmet>
      <Navbar />
      {/* Hero-ish header */}
      <div className="border-b border-border-color pt-24 pb-10 bg-card">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <p className="section-label mb-3">Open projects</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main">
                Find your next gig.
              </h1>
              <p className="text-text-muted text-sm mt-1.5">
                {loading ? 'Loading...' : `${filteredJobs.length} project${filteredJobs.length !== 1 ? 's' : ''} available right now`}
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              <input
                type="text"
                placeholder="Search by title, software..."
                className="input-field pl-9 pr-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Software filters */}
          <div className="flex items-center gap-2 mt-6 flex-wrap">
            <SlidersHorizontal size={14} className="text-text-muted flex-shrink-0" />
            {SOFTWARE_OPTIONS.map(opt => (
              <button
                key={opt}
                onClick={() => setSoftwareFilter(opt)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  softwareFilter === opt
                    ? 'border-text-main bg-surface text-text-main font-medium'
                    : 'border-border-color text-text-muted hover:border-text-muted'
                }`}
              >
                {opt}
              </button>
            ))}
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-text-muted hover:text-text-main ml-1 underline underline-offset-2"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Job Listings */}
      <div className="flex-grow">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <JobSkeletonCard key={i} />
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-2xl font-bold text-text-main mb-2">Nothing found</p>
              <p className="text-text-muted text-sm mb-6">
                Try a different search term or adjust the software filter.
              </p>
              <button onClick={clearFilters} className="btn-secondary text-sm px-5 py-2">
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {filteredJobs.map((job, index) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.06, duration: 0.35 }}
                    className="glass-card p-5 sm:p-6 hover:border-text-main/20 group"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h2 className="text-base font-semibold text-text-main group-hover:opacity-80 transition-opacity">
                            {job.title}
                          </h2>
                          {job.required_software && (
                            <span className="text-xs px-2 py-0.5 rounded-md bg-surface border border-border-color text-text-muted">
                              {job.required_software}
                            </span>
                          )}
                        </div>

                        <div className="text-sm text-text-muted leading-relaxed line-clamp-2 mb-3 prose prose-sm prose-invert max-w-none">
                          <ReactMarkdown>{job.description}</ReactMarkdown>
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs text-text-muted">
                          {job.video_type && (
                            <span className="capitalize">{job.video_type}</span>
                          )}
                          {job.deadline && (
                            <span className="flex items-center gap-1">
                              <Calendar size={11} />
                              Due {new Date(job.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 flex-shrink-0">
                        <div className="text-right">
                          <div className="text-xs text-text-muted mb-0.5">Budget</div>
                          <div className="text-base font-semibold text-text-main flex items-center gap-0.5">
                            <DollarSign size={14} className="opacity-60" />
                            {job.budget_min}–{job.budget_max}
                          </div>
                        </div>
                        <Link
                          to={`/jobs/${job.id}`}
                          className="btn-primary text-xs px-4 py-2 flex-shrink-0"
                        >
                          View job
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              {hasMore && filteredJobs.length > 0 && !searchTerm && softwareFilter === 'All' && (
                <div className="flex justify-center mt-10">
                  <button 
                    onClick={handleLoadMore} 
                    disabled={loadingMore}
                    className="btn-secondary px-8 py-3"
                  >
                    {loadingMore ? 'Loading...' : 'Load More Jobs'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BrowseJobs;
