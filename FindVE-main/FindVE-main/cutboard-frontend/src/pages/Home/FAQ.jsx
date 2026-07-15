import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';

const faqs = [
  {
    q: "How does payment actually work right now?",
    a: "In the current version, payment happens directly between you and the editor — PayPal, bank transfer, whatever you both agree on. We're building escrow support that will hold funds securely until milestones are approved. It's coming in the next major update."
  },
  {
    q: "How do I know an editor's portfolio is legit?",
    a: "Editors link their work directly from YouTube or Vimeo — nothing can be faked. We also verify email addresses and run a mutual review system after every job, so reputation is earned, not assumed."
  },
  {
    q: "Can I just use Slack or email instead of the built-in chat?",
    a: "You could, but FindVE's chat ties your messages to the specific project. Revision requests, milestone updates, and file sharing all stay in one thread. It's easier to look back at what was agreed on when everything lives in one place."
  },
  {
    q: "What if I need more revisions than agreed?",
    a: "You set the number of revisions when you post the job. The platform tracks them automatically so both sides know exactly where they stand. If you need extras, that's a conversation between you and the editor to renegotiate."
  },
  {
    q: "Is FindVE only for long-form video or can I hire for Reels/Shorts?",
    a: "Both. You can specify the format when posting — YouTube long-form, short-form social content, commercials, documentaries, whatever the project needs. Editors tag their specialties so the match is easier."
  }
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section className="py-24 border-t border-border-color bg-card">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <div className="mb-12">
          <p className="section-label mb-3">Questions</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main">
            Things people actually ask.
          </h2>
        </div>

        <div className="space-y-1">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border-b border-border-color last:border-0"
            >
              <button
                className="w-full py-5 flex justify-between items-start gap-4 text-left focus-visible:outline-none"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                aria-expanded={openIndex === index}
              >
                <span className={`font-medium text-sm sm:text-base transition-colors ${openIndex === index ? 'text-text-main' : 'text-text-muted hover:text-text-main'}`}>
                  {faq.q}
                </span>
                <span className={`flex-shrink-0 transition-transform duration-300 text-text-muted mt-0.5 ${openIndex === index ? 'rotate-45' : ''}`}>
                  <Plus size={18} />
                </span>
              </button>

              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <p className="pb-5 text-sm text-text-muted leading-relaxed pr-8">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
