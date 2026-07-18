import { Link } from 'react-router-dom';
import Logo from '../../components/Logo';

const Footer = () => {
  return (
    <footer className="border-t border-border-color bg-bg pt-14 pb-8">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-14">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <Logo size={28} />
              <span className="font-bold text-text-main tracking-tight leading-none mt-0.5">FindVE</span>
            </Link>
            <p className="text-sm text-text-muted leading-relaxed max-w-[220px]">
              A marketplace built specifically for video editors and the people who hire them.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/editors" className="text-text-muted hover:text-text-main transition-colors">Browse Editors</Link></li>
              <li><Link to="/jobs" className="text-text-muted hover:text-text-main transition-colors">Browse Jobs</Link></li>
              <li><Link to="/register" className="text-text-muted hover:text-text-main transition-colors">Post a Job</Link></li>
              <li><Link to="/register" className="text-text-muted hover:text-text-main transition-colors">Become an Editor</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-4">Company</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/contact" className="text-text-muted hover:text-text-main transition-colors">Contact</Link></li>
              {/* <li><Link to="/blog" className="text-text-muted hover:text-text-main transition-colors">Blog</Link></li> */}
              <li><Link to="/pricing" className="text-text-muted hover:text-text-main transition-colors">Pricing</Link></li>
              <li><Link to="/help" className="text-text-muted hover:text-text-main transition-colors">Help Center</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-4">Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/terms" className="text-text-muted hover:text-text-main transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy" className="text-text-muted hover:text-text-main transition-colors">Privacy Policy</Link></li>
              <li><Link to="/cookie" className="text-text-muted hover:text-text-main transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border-color pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} FindVE. All rights reserved.
          </p>
          <p className="text-xs text-text-muted">
            Made for editors, by people who work with them.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
