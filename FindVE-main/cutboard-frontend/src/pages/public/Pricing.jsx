import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Info, ArrowRight, ShieldCheck, Zap, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';
import useAuthStore from '../../store/useAuthStore';
import UPIPaymentModal from '../../components/UPIPaymentModal';
import toast from 'react-hot-toast';

const FAQ_ITEMS = [
  {
    q: 'Are there any commission or platform fees taken from projects?',
    a: 'Absolutely not. FindVE is a direct hiring platform. The rate you negotiate with your editor or client is exactly what is paid. We do not take a percentage slice of your transaction.'
  },
  {
    q: 'Can I cancel my premium subscription at any time?',
    a: 'Yes, subscriptions are billed monthly and can be canceled at any time from your account settings with a single click. You will keep your premium features until the end of your billing cycle.'
  },
  {
    q: 'How does the Priority Application feature work for editors?',
    a: 'When you apply to an open job, your card is automatically pinned to the top of the client\'s applicant inbox, highlighted as a Verified Pro, and is 3x more likely to be reviewed first.'
  }
];

const Pricing = () => {
  const [roleMode, setRoleMode] = useState('client'); // 'client' or 'editor'
  const [selectedPlan, setSelectedPlan] = useState(null);
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const clientPlans = [
    {
      name: 'Starter Creator',
      price: '1',
      description: 'Perfect for budding creators listing single projects.',
      features: [
        'Post up to 2 active jobs',
        'Standard applicant filtering',
        'Receive up to 15 applications per job',
        'Basic secure project chat room'
      ],
      cta: 'Get Started',
      popular: false
    },
    {
      name: 'Pro Creator',
      price: '3',
      description: 'For growing channels and agencies hiring regularly.',
      features: [
        'Unlimited active job posts',
        'Premium dashboard & candidate search',
        'Receive unlimited applications',
        'Priority support (under 2 hours)',
        'Featured Job badge (boosts views by 4x)',
        'NDA templates & contract helpers'
      ],
      cta: 'Upgrade to Pro',
      popular: true
    },
    {
      name: 'Elite Production',
      price: '5',
      description: 'For production houses and enterprise teams.',
      features: [
        'Everything in Pro Creator',
        'Dedicated account manager',
        'Custom contract assistance',
        'Custom billing & invoice matching',
        'Top 1% vetted editor match assistance'
      ],
      cta: 'Go Elite',
      popular: false
    }
  ];

  const editorPlans = [
    {
      name: 'Basic Portfolio',
      price: '1',
      description: 'Showcase your work and start bidding on local gigs.',
      features: [
        'Public editor profile page',
        'Embed up to 3 portfolio videos (YouTube/Vimeo)',
        'Apply to up to 5 jobs per month',
        'Standard search positioning'
      ],
      cta: 'Get Started',
      popular: false
    },
    {
      name: 'Verified Pro',
      price: '3',
      description: 'For career editors who want to stand out and win retainers.',
      features: [
        'Verified Pro checkmark badge on profile',
        'Priority placement on client job listings',
        'Embed unlimited portfolio videos',
        'Apply to unlimited jobs',
        'Direct "Invite to Job" incoming client requests',
        'Advanced profile views & analytics stats'
      ],
      cta: 'Upgrade to Pro',
      popular: true
    },
    {
      name: 'Elite Master',
      price: '5',
      description: 'For premium studios and agencies.',
      features: [
        'Everything in Verified Pro',
        'Featured Editor showcase placement',
        'Custom page theme styling options',
        'No platform fee contract templates',
        'Dedicated agency support lines'
      ],
      cta: 'Go Elite',
      popular: false
    }
  ];

  const currentPlans = roleMode === 'client' ? clientPlans : editorPlans;

  const handlePlanSelect = (plan) => {
    if (isAuthenticated) {
      setSelectedPlan(plan);
    } else {
      toast('Sign up or log in first to upgrade!', { icon: '💡' });
      navigate('/register');
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      <Navbar />

      <div className="flex-grow pt-24 pb-16">
        {/* Header */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 text-center mb-10">
          <p className="section-label mb-2">Pricing Plans</p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4">
            Direct connections. No commission fees.
          </h1>
          <p className="text-text-muted text-sm sm:text-base max-w-xl mx-auto mb-8">
            Choose the plan that fits your growth. Scale your channel or fast-track your video editing career today.
          </p>

          {/* Toggle Switch */}
          <div className="inline-flex p-1 bg-surface border border-border-color rounded-xl">
            <button
              onClick={() => setRoleMode('client')}
              className={`text-xs sm:text-sm px-6 py-2 rounded-lg font-medium transition-all ${
                roleMode === 'client'
                  ? 'bg-text-main text-bg shadow-sm'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              I want to Hire (Client)
            </button>
            <button
              onClick={() => setRoleMode('editor')}
              className={`text-xs sm:text-sm px-6 py-2 rounded-lg font-medium transition-all ${
                roleMode === 'editor'
                  ? 'bg-text-main text-bg shadow-sm'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              I want to Work (Editor)
            </button>
          </div>
        </section>

        {/* Pricing Cards Grid */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 mb-20">
          <div className="grid md:grid-cols-3 gap-6 items-stretch">
            <AnimatePresence mode="wait">
              {currentPlans.map((plan, i) => (
                <motion.div
                  key={plan.name}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.35, delay: i * 0.05 }}
                  className={`glass-card p-6 flex flex-col justify-between relative overflow-hidden h-full ${
                    plan.popular ? 'border-primary/50 shadow-md ring-1 ring-primary/20 bg-surface/10' : ''
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute top-0 right-0 bg-primary/25 border-b border-l border-primary/40 text-primary text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-bl-lg flex items-center gap-1">
                      <Star size={10} className="fill-current" /> Popular
                    </div>
                  )}

                  <div>
                    {/* Header */}
                    <h3 className="text-base font-bold mb-1">{plan.name}</h3>
                    <p className="text-[11px] text-text-muted mb-5 leading-relaxed">{plan.description}</p>

                    {/* Price */}
                    <div className="flex items-baseline gap-1 mb-6">
                      <span className="text-3xl font-bold">${plan.price}</span>
                      <span className="text-[10px] text-text-muted">/month</span>
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-border-color mb-5" />

                    {/* Features */}
                    <ul className="space-y-3 mb-6">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-xs text-text-muted leading-relaxed">
                          <Check size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handlePlanSelect(plan)}
                    className={`w-full text-center py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      plan.popular
                        ? 'btn-primary'
                        : 'btn-secondary'
                    }`}
                  >
                    {plan.cta} <ArrowRight size={13} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 mb-20">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="glass-card p-6 flex gap-4">
              <ShieldCheck size={28} className="text-text-muted shrink-0" />
              <div>
                <h4 className="text-sm font-bold mb-1">Direct Payments</h4>
                <p className="text-xs text-text-muted leading-relaxed">
                  We don\'t hold escrow or take 20% of your earnings. Clients pay editors directly using their choice of payment provider.
                </p>
              </div>
            </div>
            <div className="glass-card p-6 flex gap-4">
              <Zap size={28} className="text-text-muted shrink-0" />
              <div>
                <h4 className="text-sm font-bold mb-1">Cancel Anytime</h4>
                <p className="text-xs text-text-muted leading-relaxed">
                  No annual contract commitments. Upgrade, downgrade, or suspend your subscription easily at any time.
                </p>
              </div>
            </div>
            <div className="glass-card p-6 flex gap-4">
              <Info size={28} className="text-text-muted shrink-0" />
              <div>
                <h4 className="text-sm font-bold mb-1">Verification Pipeline</h4>
                <p className="text-xs text-text-muted leading-relaxed">
                  Every user is email and mobile-verified via secure OTP tokens. Creators work with authenticated, genuine users.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section className="max-w-3xl mx-auto px-5 sm:px-8 border-t border-border-color pt-16">
          <h2 className="text-2xl font-bold tracking-tight text-center mb-10">Pricing FAQ</h2>
          <div className="space-y-6">
            {FAQ_ITEMS.map((item, idx) => (
              <div key={idx} className="glass-card p-5">
                <h3 className="text-sm font-bold text-text-main mb-2">{item.q}</h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <Footer />

      {selectedPlan && (
        <UPIPaymentModal
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
          onSuccess={() => {
            // Optional callback
          }}
        />
      )}
    </div>
  );
};

export default Pricing;
