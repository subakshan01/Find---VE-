import { Scale } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';

const Terms = () => {
  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      <Navbar />

      <div className="flex-grow pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          
          {/* Header */}
          <div className="mb-10 border-b border-border-color pb-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface border border-border-color flex items-center justify-center text-text-muted">
              <Scale size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-text-muted">Legal Documents</p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Terms of Service</h1>
            </div>
          </div>

          {/* Document Content */}
          <div className="glass-card p-6 sm:p-10 space-y-8 text-xs sm:text-sm text-text-muted leading-relaxed max-w-none">
            <p>
              <strong>Last Updated: June 04, 2026</strong>
            </p>
            <p>
              Welcome to FindVE. These Terms of Service ("Terms") govern your access to and use of the FindVE website, mobile applications, API, and platform services ("Service"). Please read these Terms carefully before using the Service.
            </p>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">1. Acceptance of Terms</h2>
              <p>
                By creating an account, posting job listings, submitting bids, or accessing any part of the Service, you agree to be bound by these Terms and our Privacy Policy. If you do not agree to these Terms, you may not access or use the Service.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">2. Description of Service</h2>
              <p>
                FindVE provides an online directory and matching marketplace connecting independent video editors ("Editors") with creators, brands, and companies seeking editing services ("Clients"). FindVE functions solely as an introduction platform. We do not act as employers, agents, or contractors for any user.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">3. User Accounts & OTP Verification</h2>
              <p>
                To access features of the Service, you must register for an account. You agree to provide accurate, current, and complete information. You are responsible for safeguarding your account credentials. Every account requires email verification via a One-Time Password (OTP). You agree to keep your OTP codes secure and confidential.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">4. Direct Hiring and Financial Terms</h2>
              <p>
                All contracts, project specifications, deadlines, and financial transactions are negotiated directly between the Client and the Editor. FindVE is not a party to any contract.
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>FindVE does not hold client funds in escrow.</li>
                <li>FindVE does not take commission fees or transaction cuts from project bids.</li>
                <li>Users are solely responsible for setting up independent invoice agreements, tax reporting, and processing payments using external platforms.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">5. User Conduct and Integrity</h2>
              <p>
                Users agree not to upload, post, or transmit any portfolio links, project specs, or messages that violate copyrights, contain explicit material, or constitute harassment. FindVE reserves the right to suspend or terminate accounts that breach user conduct guidelines.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">6. Limitation of Liability</h2>
              <p>
                In no event shall FindVE, its officers, or employees be liable for any indirect, incidental, or consequential damages arising out of your contract agreements, editor deliverables, payment disputes, or your inability to use the Service.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-text-main">7. Contact Information</h2>
              <p>
                If you have questions regarding these Terms, please contact support at: <strong>findve26@gmail.com</strong>.
              </p>
            </section>
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Terms;
