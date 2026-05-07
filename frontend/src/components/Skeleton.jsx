'use client';

import { motion } from 'framer-motion';

const pulse = 'animate-pulse bg-white/5 rounded-lg';

export function SkeletonCard({ count = 1 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass p-5">
          <div className={`w-10 h-10 rounded-xl ${pulse} mb-3`} />
          <div className={`h-7 w-20 ${pulse} mb-2`} />
          <div className={`h-4 w-28 ${pulse}`} />
        </div>
      ))}
    </>
  );
}

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <div className="glass overflow-hidden">
      <div className="p-4 border-b border-white/10 flex gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className={`h-4 flex-1 ${pulse}`} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="p-4 border-b border-white/5 flex gap-4">
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className={`h-4 flex-1 ${pulse}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonChart({ height = 'h-64' }) {
  return (
    <div className="glass p-6">
      <div className={`h-5 w-32 ${pulse} mb-4`} />
      <div className={`${height} ${pulse}`} />
    </div>
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`h-4 ${pulse}`} style={{ width: `${85 - i * 15}%` }} />
      ))}
    </div>
  );
}
