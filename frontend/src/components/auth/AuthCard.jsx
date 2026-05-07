'use client';

import { motion } from 'framer-motion';

/**
 * AuthCard — Premium centered card wrapper for all auth pages.
 * Uses a subtle glassmorphism on dark background with smooth entrance animation.
 */
export default function AuthCard({ children, maxWidth = 'max-w-md' }) {
  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12 relative">
      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-white/[0.04] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-white/[0.02] rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`w-full ${maxWidth} relative z-10`}
      >
        {children}
      </motion.div>
    </div>
  );
}
