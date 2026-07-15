import { Link } from 'react-router-dom';
import { ArrowRight, Scissors, Clock, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const Hero = () => {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-bg">
      {/* Animated Grid Background */}
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center">
        {/* CSS Grid Pattern */}
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(to right, var(--border-color) 1px, transparent 1px),
              linear-gradient(to bottom, var(--border-color) 1px, transparent 1px)
            `,
            backgroundSize: '4rem 4rem',
            opacity: 0.3,
            maskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, #000 20%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, #000 20%, transparent 100%)'
          }}
        />
        {/* Glowing Orbs */}
        <div className="absolute top-[20%] left-[20%] w-[40vw] max-w-[600px] h-[40vw] max-h-[600px] bg-primary/10 rounded-full blur-[100px] opacity-70 animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-[20%] right-[20%] w-[30vw] max-w-[500px] h-[30vw] max-h-[500px] bg-fuchsia-600/5 rounded-full blur-[100px] opacity-70 animate-pulse" style={{ animationDuration: '6s', animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-32 pb-24 flex flex-col items-center text-center">
        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="section-label mb-6 px-4 py-1.5 rounded-full border border-border-color bg-surface/50 backdrop-blur-sm"
        >
          Built for video professionals
        </motion.p>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tighter leading-[1.08] text-text-main mb-6 max-w-4xl"
        >
          Where great edits
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-text-muted to-text-main">
            find their home.
          </span>
        </motion.h1>

        {/* Sub */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg text-text-muted leading-relaxed max-w-xl mb-10"
        >
          FindVE is a focused marketplace for video editors and the creators
          who need them. No bloat, no guesswork — just the right match.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
        >
          <Link
            to="/post-job"
            className="btn-primary text-base px-8 py-3.5 group w-full sm:w-auto shadow-lg shadow-primary/20"
          >
            Post a job
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link to="/editors" className="btn-secondary text-base px-8 py-3.5 w-full sm:w-auto bg-surface/50 backdrop-blur-sm">
            Browse editors
          </Link>
        </motion.div>

        {/* Trust strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.55 }}
          className="mt-16 pt-10 border-t border-border-color flex flex-wrap justify-center gap-8 text-sm text-text-muted w-full max-w-3xl"
        >
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/30 backdrop-blur-sm border border-border-color/50">
            <Scissors size={14} className="text-primary" />
            <span className="font-medium">Video editing only</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/30 backdrop-blur-sm border border-border-color/50">
            <Clock size={14} className="text-primary" />
            <span className="font-medium">Real-time chat</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/30 backdrop-blur-sm border border-border-color/50">
            <Shield size={14} className="text-primary" />
            <span className="font-medium">Verified portfolios</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Hero;
