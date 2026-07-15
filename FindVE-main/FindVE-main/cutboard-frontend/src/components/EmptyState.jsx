import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const EmptyState = ({ 
  icon: IconComponent, 
  title = 'No data found', 
  description = 'There is nothing to display here right now.', 
  actionLabel, 
  actionLink 
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-border-color bg-surface/30"
    >
      <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center mb-4 text-text-muted shadow-sm border border-border-color">
        {IconComponent && <IconComponent size={28} strokeWidth={1.5} />}
      </div>
      <h3 className="text-lg font-semibold text-text-main mb-1">{title}</h3>
      <p className="text-sm text-text-muted max-w-sm mx-auto mb-6">
        {description}
      </p>
      
      {actionLabel && actionLink && (
        <Link to={actionLink} className="btn-primary">
          {actionLabel}
        </Link>
      )}
    </motion.div>
  );
};

export default EmptyState;
