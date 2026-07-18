import React from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo';

const Loader = ({ fullScreen = false, text = 'Loading...' }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.8, 1, 0.8],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <Logo size={48} className="drop-shadow-lg" />
      </motion.div>
      {text && (
        <p className="text-sm font-medium text-text-muted animate-pulse tracking-wide">
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-[100] bg-bg/80 backdrop-blur-sm flex items-center justify-center">
        {content}
      </div>
    );
  }

  return (
    <div className="flex-1 w-full flex items-center justify-center p-12">
      {content}
    </div>
  );
};

export default Loader;
