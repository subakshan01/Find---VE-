import React from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-bg p-4 relative overflow-hidden">
          {/* Background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vw] h-[40vw] bg-red-500/10 rounded-full blur-[100px] pointer-events-none" />
          
          <AnimatePresence>
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="max-w-md w-full glass-card p-10 text-center border-red-500/20 shadow-2xl relative z-10"
            >
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-6 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                <AlertTriangle size={32} className="text-red-500" />
              </div>
              <h1 className="text-2xl font-bold mb-3 text-text-main">Something went wrong</h1>
              <p className="text-text-muted mb-8 leading-relaxed text-sm">
                A critical error occurred while loading this page. Our team has been notified.
              </p>
              
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="text-left bg-surface/50 p-4 rounded-lg mb-8 overflow-auto max-h-32 text-xs font-mono text-text-muted border border-border-color">
                  {this.state.error.toString()}
                </div>
              )}

              <button 
                onClick={() => window.location.reload()} 
                className="btn-primary w-full group py-3"
              >
                <RefreshCcw size={16} className="group-hover:-rotate-180 transition-transform duration-500" />
                Reload Application
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
