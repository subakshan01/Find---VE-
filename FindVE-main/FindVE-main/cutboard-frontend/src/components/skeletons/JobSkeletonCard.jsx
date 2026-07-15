import React from 'react';
import { motion } from 'framer-motion';

const JobSkeletonCard = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="glass-card p-6 border border-border-color rounded-xl flex flex-col gap-4 animate-pulse"
    >
      <div className="flex justify-between items-start">
        <div className="space-y-3 flex-1">
          {/* Title skeleton */}
          <div className="h-5 bg-border-color rounded-md w-3/4 max-w-[300px]"></div>
          {/* Company skeleton */}
          <div className="h-3 bg-surface rounded-md w-1/4 max-w-[120px]"></div>
        </div>
        {/* Budget skeleton */}
        <div className="h-6 bg-border-color rounded-md w-20"></div>
      </div>

      {/* Description lines skeleton */}
      <div className="space-y-2 mt-2">
        <div className="h-3 bg-surface rounded-md w-full"></div>
        <div className="h-3 bg-surface rounded-md w-full"></div>
        <div className="h-3 bg-surface rounded-md w-5/6"></div>
      </div>

      {/* Badges skeleton */}
      <div className="flex gap-2 mt-3">
        <div className="h-6 bg-surface rounded-full w-16"></div>
        <div className="h-6 bg-surface rounded-full w-24"></div>
        <div className="h-6 bg-surface rounded-full w-20"></div>
      </div>
      
      {/* Footer skeleton */}
      <div className="flex justify-between items-center mt-4 pt-4 border-t border-border-color">
        <div className="h-3 bg-surface rounded-md w-32"></div>
        <div className="h-8 bg-border-color rounded-md w-24"></div>
      </div>
    </motion.div>
  );
};

export default JobSkeletonCard;
