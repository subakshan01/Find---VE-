import { motion } from 'framer-motion';

const steps = [
  {
    number: '01',
    title: 'Describe your project',
    description:
      'Tell us the type of video, your deadline, software preferences, and what you\'re working with. The more detail, the better the match.'
  },
  {
    number: '02',
    title: 'Review bids & reels',
    description:
      'Editors apply with their rates and portfolio links — real YouTube or Vimeo work, not stock clips. Watch their edits before you decide.'
  },
  {
    number: '03',
    title: 'Work together, stay in sync',
    description:
      'Once hired, you manage revisions, milestones, and communication in one place. No email threads, no lost files.'
  }
];

const HowItWorks = () => {
  return (
    <section className="py-24 border-t border-border-color bg-card">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="mb-14">
          <p className="section-label mb-3">How it works</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main max-w-lg">
            Simpler than you think.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-10">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: index * 0.12, duration: 0.5 }}
            >
              <span className="text-5xl font-bold text-border-color leading-none block mb-5 select-none">
                {step.number}
              </span>
              <h3 className="text-lg font-semibold mb-2 text-text-main">{step.title}</h3>
              <p className="text-text-muted text-sm leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
