import { Wrench } from 'lucide-react';

const ComingSoon = ({ title }) => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-16 h-16 bg-surface border border-border-color rounded-2xl flex items-center justify-center mb-6">
        <Wrench size={32} className="text-primary opacity-80" />
      </div>
      <h1 className="text-2xl font-bold text-text-main mb-3">{title || 'Coming Soon'}</h1>
      <p className="text-sm text-text-muted max-w-md leading-relaxed">
        We're currently working hard to bring this feature to life. Check back later for updates!
      </p>
    </div>
  );
};

export default ComingSoon;
