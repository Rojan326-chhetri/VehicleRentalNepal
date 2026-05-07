'use client';

import { motion } from 'framer-motion';

/**
 * AuthButton — Premium submit button with loading spinner and hover scale.
 * Matches Apple-style filled button design.
 */
export default function AuthButton({
  children,
  loading = false,
  disabled = false,
  type = 'submit',
  variant = 'primary',
  onClick,
  className = '',
}) {
  const baseStyles = `
    relative w-full flex items-center justify-center gap-2.5
    font-semibold text-[15px] py-3.5 rounded-xl
    transition-all duration-300
    disabled:opacity-40 disabled:cursor-not-allowed
    active:scale-[0.98]
  `;

  const variants = {
    primary: `bg-white hover:bg-white/90 text-black shadow-lg shadow-white/10 hover:shadow-white/15`,
    outline: `bg-white/[0.03] border border-white/10 text-white hover:bg-white/[0.06] hover:border-white/15`,
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      whileHover={!disabled && !loading ? { scale: 1.01 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {loading ? (
        <div className="flex items-center gap-2.5">
          <motion.div
            className="w-[18px] h-[18px] border-2 border-white/30 border-t-white rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
          />
          <span className="text-white/70">Please wait...</span>
        </div>
      ) : (
        children
      )}
    </motion.button>
  );
}
