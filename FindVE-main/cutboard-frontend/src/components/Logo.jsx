import React from 'react';
import { motion } from 'framer-motion';

const Logo = ({ className = '', size = 28 }) => {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      whileHover="hover"
    >
      {/* Outer rounded box */}
      <rect x="5" y="5" width="90" height="90" rx="24" fill="currentColor" className="text-primary" />
      
      {/* Abstract Play/Cut Motif */}
      <motion.path
        d="M38 32V68L68 50L38 32Z"
        fill="white"
        variants={{
          hover: { x: 3, scale: 1.05, filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.3))' }
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
      />
      {/* Stylish cut line 1 */}
      <motion.path
        d="M30 50L75 50"
        stroke="white"
        strokeWidth="6"
        strokeLinecap="round"
        className="opacity-90"
        variants={{
          hover: { scaleX: 0.85, opacity: 1 }
        }}
        transition={{ duration: 0.3 }}
      />
      {/* Stylish cut line 2 */}
      <motion.path
        d="M48 35L48 65"
        stroke="white"
        strokeWidth="6"
        strokeLinecap="round"
        className="opacity-90"
        variants={{
          hover: { scaleY: 0.85, opacity: 1 }
        }}
        transition={{ duration: 0.3 }}
      />
    </motion.svg>
  );
};

export default Logo;
