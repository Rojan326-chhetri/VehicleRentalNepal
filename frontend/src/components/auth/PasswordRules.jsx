'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { FiCheck, FiX } from 'react-icons/fi';

/**
 * PasswordRules — Live password strength validation checklist.
 * Each rule animates in/out with check/cross icons.
 */
const rules = [
  { key: 'length', test: (pw) => pw.length >= 6, label: 'At least 6 characters' },
  { key: 'upper', test: (pw) => /[A-Z]/.test(pw), label: 'One uppercase letter' },
  { key: 'number', test: (pw) => /[0-9]/.test(pw), label: 'One number' },
  { key: 'special', test: (pw) => /[^A-Za-z0-9]/.test(pw), label: 'One special character' },
];

export default function PasswordRules({ password = '' }) {
  if (!password) return null;

  const passedCount = rules.filter((r) => r.test(password)).length;
  const strength = passedCount <= 1 ? 'Weak' : passedCount <= 2 ? 'Fair' : passedCount <= 3 ? 'Good' : 'Strong';
  const strengthColors = { Weak: 'bg-red-500', Fair: 'bg-yellow-500', Good: 'bg-white/60', Strong: 'bg-emerald-400' };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="space-y-2"
    >
      {/* Strength bar */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1 flex-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                i <= passedCount ? strengthColors[strength] : 'bg-white/8'
              }`}
            />
          ))}
        </div>
        <span className="text-xs text-white/40 min-w-[44px] text-right">{strength}</span>
      </div>

      {/* Rule checklist */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
        {rules.map((rule) => {
          const passed = rule.test(password);
          return (
            <div key={rule.key} className="flex items-center gap-1.5 text-xs">
              {passed ? (
                <FiCheck size={12} className="text-white/60 shrink-0" />
              ) : (
                <FiX size={12} className="text-white/20 shrink-0" />
              )}
              <span className={passed ? 'text-white/50' : 'text-white/25'}>{rule.label}</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

export { rules };
