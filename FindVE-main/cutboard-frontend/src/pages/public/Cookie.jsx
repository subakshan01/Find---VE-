import { FileText } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';

const Cookie = () => {
  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      <Navbar />

      <div className="flex-grow pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          
          {/* Header */}
          <div className="mb-10 border-b border-border-color pb-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface border border-border-color flex items-center justify-center text-text-muted">
              <FileText size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-text-muted">Legal Documents</p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Cookie Policy</h1>
            </div>
          </div>

          {/* Document Content */}
          <div className="glass-card p-6 sm:p-10 space-y-8 text-xs sm:text-sm text-text-muted leading-relaxed max-w-none">
            <p>
              <strong>Last Updated: June 04, 2026</strong>
            </p>
            <p>
              This Cookie Policy explains how FindVE ("we", "us", and "our") uses cookies and similar technologies (like localStorage) to recognize you when you visit our website.
            </p>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">1. What are Cookies and LocalStorage?</h2>
              <p>
                Cookies are small data files that are placed on your computer or mobile device when you visit a website. LocalStorage is a standard browser database technology that stores data persistently across page refreshes. We use localStorage keys to manage active user logins, dashboard configurations, and light/dark theme choices.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">2. Why do we use them?</h2>
              <p>
                We use cookies and localStorage for strictly necessary reasons to run our platform:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Authentication:</strong> Keeping you logged in as you move between your dashboard, profiles, and job pages (stored via the `auth-storage` token).</li>
                <li><strong>Security:</strong> Enhancing verification protocols and monitoring rate limiting.</li>
                <li><strong>Preferences:</strong> Saving user theme selections (e.g. dark/light modes) so the platform renders in your preferred aesthetic on reload.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">3. How can I control them?</h2>
              <p>
                You have the right to accept or refuse cookies. You can set or amend your web browser controls to accept or refuse cookies. If you choose to reject cookies, you may still use our website, but access to dashboard features, job posting, and messaging will be severely restricted as we cannot authenticate your session.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">4. Updates to this Policy</h2>
              <p>
                We may update this Cookie Policy from time to time in order to reflect changes to the cookies we use or for other operational, legal, or regulatory reasons.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">5. Contact Information</h2>
              <p>
                If you have any questions about our use of cookies or other technologies, please email us at: <strong>findve26@gmail.com</strong>.
              </p>
            </section>
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Cookie;
