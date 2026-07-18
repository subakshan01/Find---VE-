import { Shield } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';

const Privacy = () => {
  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      <Navbar />

      <div className="flex-grow pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          
          {/* Header */}
          <div className="mb-10 border-b border-border-color pb-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface border border-border-color flex items-center justify-center text-text-muted">
              <Shield size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-text-muted">Legal Documents</p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Privacy Policy</h1>
            </div>
          </div>

          {/* Document Content */}
          <div className="glass-card p-6 sm:p-10 space-y-8 text-xs sm:text-sm text-text-muted leading-relaxed max-w-none">
            <p>
              <strong>Last Updated: June 04, 2026</strong>
            </p>
            <p>
              At FindVE, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit or use our platform.
            </p>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">1. Information We Collect</h2>
              <p>
                We collect personal information that you voluntarily provide to us when registering, setting up a profile, or sending messages.
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Account Data:</strong> Name, email address, password hash, and account role (Client or Editor).</li>
                <li><strong>Profile Details (Editors):</strong> Taglines, biographies, list of skills/software, hourly pay rates, location, and portfolio link URLs.</li>
                <li><strong>Verification logs:</strong> OTP tokens, timestamps of generation, and attempts metadata.</li>
                <li><strong>Communications:</strong> Message transcripts exchanged inside the project workspace chat rooms.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">2. How We Use Your Information</h2>
              <p>
                We use the information we collect to operate, maintain, and improve the FindVE marketplace. Specific uses include:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Authenticating accounts and validating email domains via secure OTP codes.</li>
                <li>Displaying editor profiles to creators seeking professional editing services.</li>
                <li>Providing the real-time project messaging system.</li>
                <li>Responding to contact queries and platform feedback.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">3. Data Sharing & Third-Party Services</h2>
              <p>
                FindVE is built on direct relationships. We do not sell or lease your personal information. We share data only with trusted infrastructure providers necessary to run the Service:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Supabase Database:</strong> For secure data storage and real-time database listeners.</li>
                <li><strong>Nodemailer / Gmail SMTP:</strong> For generating and delivering secure account confirmation and password reset emails.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">4. Security of Data</h2>
              <p>
                We implement industry-standard database encryption, secure sockets layer (SSL), and token-based API authentication to shield your credentials. However, no electronic transmission over the Internet can be guaranteed 100% secure. You are responsible for keeping your credentials and OTP codes confidential.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">5. Cookies</h2>
              <p>
                We use strictly necessary cookies and local storage tokens (such as JWT tokens) to authenticate your login state and keep you logged into your dashboard across sessions. For more details, see our Cookie Policy.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">6. Contact Us</h2>
              <p>
                If you have questions about our data collection practices, contact us at: <strong>findve26@gmail.com</strong>.
              </p>
            </section>
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Privacy;
