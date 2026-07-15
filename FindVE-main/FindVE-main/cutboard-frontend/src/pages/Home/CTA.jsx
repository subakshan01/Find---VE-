import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const CTA = () => {
  return (
    <section className="py-24 border-t border-border-color bg-bg">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="bg-card border border-border-color rounded-2xl p-10 sm:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-lg">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main mb-3">
              Ready to find your editor?
            </h2>
            <p className="text-text-muted text-sm leading-relaxed">
              Post your first job in under 5 minutes. No subscription required to browse — pay only when you hire.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
            <Link to="/post-job" className="btn-primary px-7 py-3 text-base group">
              Get started
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link to="/editors" className="btn-secondary px-7 py-3 text-base">
              Browse first
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
