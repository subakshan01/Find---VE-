import { motion } from 'framer-motion';

const stats = [
  { value: '1,200+', label: 'Editors on the platform' },
  { value: '94%', label: 'Client satisfaction rate' },
  { value: '3 days', label: 'Average time to hire' },
  { value: '$2.4M', label: 'Paid out to editors' },
];

const Stats = () => {
  return (
    <section className="py-16 border-t border-border-color bg-bg">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 md:divide-x divide-border-color">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.45 }}
              className="md:px-8 first:pl-0 last:pr-0"
            >
              <div className="text-3xl font-bold tracking-tight text-text-main mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-text-muted">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
