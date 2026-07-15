import { motion } from 'framer-motion';
import { Star, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

// Realistic editor profiles with initials-based avatars
const editors = [
  {
    initials: 'AR',
    color: '#1a1a1a',
    name: 'Alex Rivera',
    location: 'Los Angeles, CA',
    rating: 4.9,
    reviews: 124,
    skills: ['Premiere Pro', 'After Effects', 'Color Grading'],
    rate: '$45',
    tagline: 'YouTube & documentary specialist'
  },
  {
    initials: 'SC',
    color: '#18181b',
    name: 'Sarah Chen',
    location: 'Toronto, ON',
    rating: 5.0,
    reviews: 89,
    skills: ['DaVinci Resolve', 'Motion Graphics', 'Sound Design'],
    rate: '$60',
    tagline: 'Branded content & commercials'
  },
  {
    initials: 'MJ',
    color: '#111827',
    name: 'Marcus Johnson',
    location: 'Austin, TX',
    rating: 4.8,
    reviews: 210,
    skills: ['Final Cut Pro', 'Short-form Video', 'Reels'],
    rate: '$35',
    tagline: 'Social media & fast turnaround'
  }
];

const FeaturedEditors = () => {
  return (
    <section className="py-24 border-t border-border-color bg-bg">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="section-label mb-3">Featured editors</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main">
              Some of our best.
            </h2>
          </div>
          <Link
            to="/editors"
            className="text-sm text-text-muted hover:text-text-main transition-colors flex items-center gap-1 group self-start sm:self-auto"
          >
            See all editors
            <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {editors.map((editor, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="glass-card p-6 group"
            >
              {/* Avatar + Info */}
              <div className="flex items-start gap-4 mb-5">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-semibold text-sm flex-shrink-0"
                  style={{ backgroundColor: editor.color }}
                >
                  {editor.initials}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-text-main leading-tight">{editor.name}</h3>
                  <p className="text-xs text-text-muted mt-0.5">{editor.location}</p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Star size={11} fill="currentColor" className="text-amber-400" />
                    <span className="text-xs font-medium text-text-main">{editor.rating}</span>
                    <span className="text-xs text-text-muted">({editor.reviews} jobs)</span>
                  </div>
                </div>
                <div className="ml-auto text-right flex-shrink-0">
                  <span className="text-sm font-semibold text-text-main">{editor.rate}</span>
                  <span className="text-xs text-text-muted block">/hr</span>
                </div>
              </div>

              {/* Tagline */}
              <p className="text-sm text-text-muted mb-4 leading-relaxed">{editor.tagline}</p>

              {/* Skills */}
              <div className="flex flex-wrap gap-1.5 mb-5">
                {editor.skills.map((skill, i) => (
                  <span
                    key={i}
                    className="text-xs px-2.5 py-1 rounded-md bg-surface border border-border-color text-text-muted"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <button className="btn-secondary w-full text-sm py-2 group-hover:border-text-main/30 transition-colors">
                View profile
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedEditors;
