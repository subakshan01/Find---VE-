import React from 'react';
import { motion } from 'framer-motion';

const EditorSkeletonCard = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="glass-card p-6 border border-border-color rounded-xl flex gap-5 animate-pulse"
    >
      {/* Avatar skeleton */}
      <div className="w-16 h-16 rounded-full bg-border-color shrink-0"></div>
      
      <div className="flex-1 space-y-3">
        {/* Name and Rate */}
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <div className="h-5 bg-border-color rounded-md w-32"></div>
            <div className="h-3 bg-surface rounded-md w-24"></div>
          </div>
          <div className="h-6 bg-surface rounded-md w-16"></div>
        </div>

        {/* Bio skeleton */}
        <div className="space-y-2 mt-2">
          <div className="h-3 bg-surface rounded-md w-full"></div>
          <div className="h-3 bg-surface rounded-md w-5/6"></div>
        </div>

        {/* Badges skeleton */}
        <div className="flex gap-2 mt-3">
          <div className="h-6 bg-surface rounded-full w-16"></div>
          <div className="h-6 bg-surface rounded-full w-20"></div>
        </div>
      </div>
    </motion.div>
  );
};

export default EditorSkeletonCard;
