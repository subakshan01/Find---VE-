import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, HelpCircle, Briefcase, User, ShieldCheck, Mail, ChevronRight, X } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';

const GUIDES = [
  {
    category: 'Client Guides',
    icon: Briefcase,
    items: [
      {
        q: 'How do I post my first job listing?',
        a: 'To post a job, register or log in as a Client, navigate to your Dashboard, and click "Post a New Job". Fill out the project details, required software, timeline, and budget. Once submitted, it will be visible under "Browse Jobs" for all editors.'
      },
      {
        q: 'How do I hire and approve an editor?',
        a: 'When editors apply, their bids and portfolios appear on your job applications page. You can review their initials, rates, and sample work. Once you find the perfect match, click "Hire Editor". This automatically moves the project to active status and opens a direct project workspace chat.'
      },
      {
        q: 'Can I write custom requirements for my video projects?',
        a: 'Yes, in the job creation form, there is a dedicated field for "Additional Requirements" where you can specify preferences like 4K editing, asset delivery details, specific assets formatting, or audio soundscape expectations.'
      }
    ]
  },
  {
    category: 'Editor Guides',
    icon: User,
    items: [
      {
        q: 'How do I complete my profile to 100%?',
        a: 'Go to your Editor Dashboard and click "Complete Profile". Fill out your Display Name, Tagline, Bio, location, specific Skills, hourly starting rate, and add at least one portfolio URL (YouTube or Vimeo links are required for video card renders).'
      },
      {
        q: 'How do my portfolio video embeds render?',
        a: 'FindVE parses standard YouTube and Vimeo URLs automatically. We extract the video ID and display a dynamic thumbnail image with an interactive play button overlay on your public profile page.'
      },
      {
        q: 'How do I submit applications to open jobs?',
        a: 'Browse the jobs list, click "Apply Now", write a tailored cover letter explaining why you are the best editor, propose your hourly rate, select a delivery timeline, and click submit.'
      }
    ]
  },
  {
    category: 'Security & OTP',
    icon: ShieldCheck,
    items: [
      {
        q: 'Why did I get a "Failed to send reset code" error?',
        a: 'Ensure you have registered an account with that email first. Emails are case-insensitive, but you must enter a valid email address. If the error persists, there may be a temporary SMTP service issue. Please try again after a few moments.'
      },
      {
        q: 'How long do verification OTP codes last?',
        a: 'All secure email verification codes are valid for exactly 10 minutes from generation. If a code expires, you can request a new one from the verification screen.'
      },
      {
        q: 'Is my personal database account encrypted?',
        a: 'Yes. All passwords are encrypted on the database using industry-standard bcrypt hashing with a salt factor of 12. We do not store raw passwords.'
      }
    ]
  }
];

const Help = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedIndex, setExpandedIndex] = useState(null); // format: 'categoryIdx-itemIdx'

  const toggleExpand = (catIdx, itemIdx) => {
    const key = `${catIdx}-${itemIdx}`;
    setExpandedIndex(expandedIndex === key ? null : key);
  };

  const filteredGuides = useMemo(() => {
    if (!searchTerm.trim()) return GUIDES;
    return GUIDES.map(category => {
      const items = category.items.filter(item => 
        item.q.toLowerCase().includes(searchTerm.toLowerCase()) || 
        item.a.toLowerCase().includes(searchTerm.toLowerCase())
      );
      return { ...category, items };
    }).filter(category => category.items.length > 0);
  }, [searchTerm]);

  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      <Navbar />

      <div className="flex-grow pt-24 pb-16">
        {/* Hero Section */}
        <section className="max-w-4xl mx-auto px-5 sm:px-8 text-center mb-12">
          <p className="section-label mb-2">Help Center</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-6">How can we help you today?</h1>
          
          {/* Search bar */}
          <div className="relative w-full max-w-lg mx-auto">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input
              type="text"
              placeholder="Search guides, FAQs, and support topics..."
              className="input-field pl-11 pr-11 py-3 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </section>

        {/* Support Guides Accordion */}
        <section className="max-w-3xl mx-auto px-5 sm:px-8 mb-16">
          {filteredGuides.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <HelpCircle size={32} className="mx-auto text-text-muted mb-3 opacity-40" />
              <h3 className="font-semibold text-text-main mb-1">No results match your search</h3>
              <p className="text-sm text-text-muted">Try typing different keywords or browse support categories below.</p>
            </div>
          ) : (
            <div className="space-y-10">
              {filteredGuides.map((cat, catIdx) => {
                const Icon = cat.icon;
                return (
                  <div key={cat.category} className="space-y-4">
                    <div className="flex items-center gap-2.5 border-b border-border-color pb-2">
                      <Icon size={16} className="text-text-muted" />
                      <h2 className="text-sm font-bold uppercase tracking-wider text-text-muted">{cat.category}</h2>
                    </div>

                    <div className="space-y-3">
                      {cat.items.map((item, itemIdx) => {
                        const isExpanded = expandedIndex === `${catIdx}-${itemIdx}`;
                        return (
                          <div 
                            key={itemIdx} 
                            className="glass-card overflow-hidden transition-all duration-300"
                          >
                            <button
                              onClick={() => toggleExpand(catIdx, itemIdx)}
                              className="w-full text-left p-5 flex items-center justify-between gap-4 font-semibold text-sm hover:bg-surface/50 transition-colors"
                            >
                              <span>{item.q}</span>
                              <ChevronRight 
                                size={16} 
                                className={`text-text-muted transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`} 
                              />
                            </button>
                            {isExpanded && (
                              <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-text-muted leading-relaxed border-t border-border-color/30">
                                {item.a}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Contact Support CTA */}
        <section className="max-w-xl mx-auto px-5 sm:px-8 text-center">
          <div className="glass-card p-6 flex flex-col items-center">
            <Mail size={24} className="text-text-muted mb-3" />
            <h3 className="text-sm font-semibold mb-1">Still need assistance?</h3>
            <p className="text-xs text-text-muted mb-4">Our support staff is on standby to help resolve any account or project disputes.</p>
            <a href="/contact" className="btn-primary text-xs px-5 py-2">
              Contact Support
            </a>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Help;
