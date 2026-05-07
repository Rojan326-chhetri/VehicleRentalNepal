'use client';

import { motion } from 'framer-motion';
import { FcGoogle } from 'react-icons/fc';
import { FaApple } from 'react-icons/fa';

/**
 * SocialButtons — Google and Apple OAuth login buttons.
 * Currently placeholder onClick handlers — ready for OAuth integration.
 */
export default function SocialButtons({ onGoogle, onApple, loading = false }) {
  return (
    <div className="space-y-3">
      {/* Divider */}
      <div className="flex items-center gap-4 my-2">
        <div className="flex-1 h-px bg-white/8" />
        <span className="text-xs text-white/30 uppercase tracking-wider font-medium">or</span>
        <div className="flex-1 h-px bg-white/8" />
      </div>

      {/* Google */}
      <motion.button
        type="button"
        disabled={loading}
        onClick={onGoogle}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-white/[0.04] border border-white/8 text-[15px] font-medium text-white/80 hover:bg-white/[0.07] hover:border-white/15 transition-all disabled:opacity-40"
      >
        <FcGoogle size={20} />
        Continue with Google
      </motion.button>

      {/* Apple */}
      <motion.button
        type="button"
        disabled={loading}
        onClick={onApple}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-white/[0.04] border border-white/8 text-[15px] font-medium text-white/80 hover:bg-white/[0.07] hover:border-white/15 transition-all disabled:opacity-40"
      >
        <FaApple size={20} />
        Continue with Apple
      </motion.button>
    </div>
  );
}
