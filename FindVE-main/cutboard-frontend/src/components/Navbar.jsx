import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, ArrowLeftRight, User, Plus, LayoutDashboard, ChevronDown } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import useAuthStore from '../store/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from './ThemeToggle';
import Logo from './Logo';

// --- User Profile Dropdown Component ---
const UserMenu = ({ user, handleLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1 pl-2 pr-3 rounded-full border border-border-color bg-surface hover:bg-border-color transition-colors"
      >
        {user?.avatar_url ? (
          <img src={user.avatar_url} alt="Profile" className="w-7 h-7 rounded-full object-cover border border-border-color" />
        ) : (
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
            {initials}
          </div>
        )}
        <span className="text-sm font-medium text-text-main max-w-[100px] truncate">{user?.name?.split(' ')[0]}</span>
        <ChevronDown size={14} className={`text-text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 mt-2 w-56 glass-card p-1.5 shadow-xl z-50 flex flex-col"
          >
            <div className="px-3 py-2 border-b border-border-color mb-1.5">
              <p className="text-sm font-semibold text-text-main truncate">{user?.name}</p>
              <p className="text-xs text-text-muted truncate capitalize">{user?.role} Account</p>
            </div>

            <Link
              to={user?.role === 'editor' ? '/editor/dashboard' : '/client/dashboard'}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm text-text-muted hover:text-text-main hover:bg-surface rounded-md transition-colors"
            >
              <LayoutDashboard size={15} />
              Dashboard
            </Link>

            {user?.role === 'client' && (
              <Link
                to="/post-job"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-text-muted hover:text-text-main hover:bg-surface rounded-md transition-colors"
              >
                <Plus size={15} />
                Post a Job
              </Link>
            )}



            <button
              onClick={handleLogout}
              className="flex items-center w-full gap-2.5 px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-md transition-colors text-left"
            >
              <LogOut size={15} />
              Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main Navbar ---
const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isClient = location.pathname.includes('/client') || user?.role === 'client';

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 10);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    // Sync profile globally on load
    if (isAuthenticated && user?.id) {
      fetch(`${import.meta.env.VITE_API_URL}/profiles/${user.id}`)
        .then(res => res.json())
        .then(data => {
          if (data && (data.name !== user.name || data.avatar_url !== user.avatar_url)) {
            useAuthStore.getState().updateUser({ 
              name: data.name || user.name, 
              avatar_url: data.avatar_url || null 
            });
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };



  const isActive = (path) => location.pathname === path;
  const navLinkClass = (path) => `
    text-sm font-medium px-3 py-2 rounded-md transition-colors
    ${isActive(path) ? 'bg-surface text-text-main' : 'text-text-muted hover:bg-surface hover:text-text-main'}
  `;

  return (
    <nav className={`fixed w-full z-50 top-0 transition-all duration-300 ${scrolled ? 'bg-bg/65 backdrop-blur-xl border-b border-border-color shadow-sm py-1' : 'bg-transparent py-2'}`}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex justify-between items-center h-14">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 group mr-6">
            <Logo size={26} className="transition-transform group-hover:scale-105" />
            <span className="font-bold text-text-main tracking-tight text-lg leading-none mt-0.5">FindVE</span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1 flex-1">
            <Link to="/editors" className={navLinkClass('/editors')}>Browse Editors</Link>
            <Link to="/jobs" className={navLinkClass('/jobs')}>Browse Jobs</Link>
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />
            <div className="h-5 w-px bg-border-color" />

            {isAuthenticated ? (
              <UserMenu 
                user={user} 
                handleLogout={handleLogout} 
              />
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium text-text-muted hover:text-text-main px-4 py-2 transition-colors">
                  Log in
                </Link>
                <Link to="/register" className="btn-primary text-sm px-5 py-2">
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-text-muted hover:text-text-main transition-colors p-1"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-bg border-b border-border-color overflow-hidden shadow-lg"
          >
            <div className="px-5 py-5 space-y-2 flex flex-col">
              <Link to="/editors" className="text-sm font-medium text-text-muted hover:text-text-main py-2.5 px-3 hover:bg-surface rounded-md transition-colors">
                Browse Editors
              </Link>
              <Link to="/jobs" className="text-sm font-medium text-text-muted hover:text-text-main py-2.5 px-3 hover:bg-surface rounded-md transition-colors">
                Browse Jobs
              </Link>

              {isAuthenticated ? (
                <>
                  <div className="h-px bg-border-color my-2" />
                  <Link
                    to={user?.role === 'editor' ? '/editor/dashboard' : '/client/dashboard'}
                    className="text-sm font-semibold text-text-main py-2.5 px-3 flex items-center gap-2 hover:bg-surface rounded-md transition-colors"
                  >
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="text-sm text-red-500 font-medium text-left flex items-center gap-2 py-2.5 px-3 hover:bg-red-500/10 rounded-md transition-colors"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </>
              ) : (
                <div className="pt-4 flex flex-col gap-3">
                  <Link to="/login" className="btn-secondary text-center text-sm py-2.5">Log in</Link>
                  <Link to="/register" className="btn-primary text-center text-sm py-2.5">Sign up free</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
