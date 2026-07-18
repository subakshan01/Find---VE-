import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar, User, Clock, ArrowRight, Search, BookOpen, X } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';

const CATEGORIES = ['All', 'Growth', 'Retention', 'Workflows', 'Creator Economy'];

const POSTS = [
  {
    id: 1,
    title: 'The Retention Editing Playbook: Keeping Viewers Hooked past 30 Seconds',
    excerpt: 'A deep dive into visual pacing, narrative open-loops, and auditory cues that boost audience retention on YouTube.',
    category: 'Retention',
    readTime: '6 min read',
    author: 'Liam Vance',
    date: 'June 01, 2026',
    image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80',
    content: 'Long content placeholder...'
  },
  {
    id: 2,
    title: 'Pitching High-Ticket Clients: How to Stop Competing on Low Rates',
    excerpt: 'Learn the exact value-based pricing strategy and proposal framework that top-tier editors use to secure $5k+/mo retainer projects.',
    category: 'Growth',
    readTime: '8 min read',
    author: 'Sarah Chen',
    date: 'May 28, 2026',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    content: 'Long content...'
  },
  {
    id: 3,
    title: 'Color Grading in DaVinci Resolve: Achieving the Cinematic Brand Aesthetic',
    excerpt: 'Simple steps to match colors across multiple cameras and create a custom LUT pipeline for consistent corporate storytelling.',
    category: 'Workflows',
    readTime: '5 min read',
    author: 'Marcus Johnson',
    date: 'May 15, 2026',
    image: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80',
    content: 'Long content...'
  },
  {
    id: 4,
    title: 'AI Video Tools: Asset or Threat to Professional Editors?',
    excerpt: 'How to integrate AI transcription, rotoscoping, and sound cleanup into your timeline to edit 3x faster without compromising human touch.',
    category: 'Workflows',
    readTime: '7 min read',
    author: 'Elena Rostova',
    date: 'May 04, 2026',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 5,
    title: 'The Rise of Short-Form Editors: Mastering the TikTok and Shorts Format',
    excerpt: 'Analyzing the micro-edit trend: text styling, dynamic sound effects, and fast-paced animations that capture Gen-Z attention spans.',
    category: 'Creator Economy',
    readTime: '5 min read',
    author: 'Liam Vance',
    date: 'April 22, 2026',
    image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 6,
    title: 'Building a Scaleable Editing Agency: Hiring and Delegation Guide',
    excerpt: 'When to transition from solo freelancer to agency owner. How to hire junior cutters, maintain QA, and systemize your deliverables.',
    category: 'Growth',
    readTime: '10 min read',
    author: 'Sarah Chen',
    date: 'April 10, 2026',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
  }
];

const Blog = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredPosts = useMemo(() => {
    return POSTS.filter(post => {
      const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            post.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      <Navbar />

      <div className="flex-grow pt-24 pb-16">
        {/* Header Section */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border-color pb-8">
            <div>
              <p className="section-label mb-2">FindVE Insights</p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">The Video Editor's Journal</h1>
              <p className="text-text-muted text-sm mt-2 max-w-xl">
                Industry-tested guides on editing techniques, narrative structure, workflow speed, and client business strategy.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              <input
                type="text"
                placeholder="Search articles..."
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

          {/* Category Filter */}
          <div className="flex items-center gap-2 mt-6 flex-wrap">
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider mr-2">Topics:</span>
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`text-xs px-3.5 py-1.5 rounded-full border transition-all ${
                  selectedCategory === category
                    ? 'border-text-main bg-surface text-text-main font-medium'
                    : 'border-border-color text-text-muted hover:border-text-muted'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {/* Featured Post (only when not searching) */}
        {!searchTerm && selectedCategory === 'All' && filteredPosts.length > 0 && (
          <section className="max-w-6xl mx-auto px-5 sm:px-8 mb-16">
            <h2 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4">Featured Article</h2>
            <div className="glass-card overflow-hidden grid lg:grid-cols-2 gap-8 items-stretch group">
              <div className="relative aspect-[16/10] lg:aspect-auto overflow-hidden bg-surface">
                <img
                  src={POSTS[0].image}
                  alt={POSTS[0].title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
                />
              </div>
              <div className="p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <span className="text-xs px-2.5 py-0.5 rounded bg-primary/20 text-primary border border-primary/30 font-medium">
                      {POSTS[0].category}
                    </span>
                    <span className="text-xs text-text-muted flex items-center gap-1">
                      <Clock size={12} /> {POSTS[0].readTime}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold leading-snug group-hover:text-primary transition-colors mb-3">
                    {POSTS[0].title}
                  </h3>
                  <p className="text-text-muted text-sm leading-relaxed mb-6">
                    {POSTS[0].excerpt}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-border-color">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-surface border border-border-color flex items-center justify-center font-bold text-xs">
                      {POSTS[0].author[0]}
                    </div>
                    <div>
                      <p className="text-xs font-semibold">{POSTS[0].author}</p>
                      <p className="text-[10px] text-text-muted">{POSTS[0].date}</p>
                    </div>
                  </div>
                  <button className="text-xs font-semibold text-text-main flex items-center gap-1 hover:gap-2 transition-all">
                    Read Article <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Article Grid */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8">
          <h2 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-6">
            {searchTerm || selectedCategory !== 'All' ? 'Search Results' : 'Latest Articles'}
          </h2>

          {filteredPosts.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <BookOpen size={32} className="mx-auto text-text-muted mb-3 opacity-40" />
              <h3 className="font-semibold text-text-main mb-1">No articles found</h3>
              <p className="text-sm text-text-muted">Try adjusting your search terms or filters.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts
                .filter(post => searchTerm || selectedCategory !== 'All' || post.id !== 1)
                .map((post, index) => (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="glass-card flex flex-col h-full hover:border-text-main/20 group cursor-pointer"
                  >
                    <div className="relative aspect-video overflow-hidden bg-surface">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 flex-grow flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-surface border border-border-color text-text-muted font-medium">
                            {post.category}
                          </span>
                          <span className="text-[10px] text-text-muted flex items-center gap-1">
                            <Clock size={11} /> {post.readTime}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm leading-snug group-hover:text-primary transition-colors mb-2 line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-text-muted text-xs leading-relaxed mb-4 line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-border-color text-xs">
                        <span className="text-text-muted font-medium">{post.author}</span>
                        <span className="text-text-muted">{post.date}</span>
                      </div>
                    </div>
                  </motion.article>
                ))}
            </div>
          )}
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Blog;
