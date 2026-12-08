import React from 'react';
import { motion } from 'framer-motion';

export default function CyberLockIllustration() {
  return (
    <div className="relative w-full aspect-square max-w-[480px] mx-auto flex items-center justify-center select-none">
      {/* Background Ambient Glow Orbs */}
      <div className="absolute w-72 h-72 rounded-full bg-electric-cyan/20 blur-3xl animate-pulse" />
      <div className="absolute w-64 h-64 rounded-full bg-violet-accent/25 blur-3xl animate-pulse delay-750" />

      {/* Rotating Outer Encrypted Ring 1 */}
      <motion.svg
        className="absolute inset-0 w-full h-full text-electric-cyan/30 motion-reduce:animate-none"
        viewBox="0 0 500 500"
        animate={{ rotate: 360 }}
        transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
      >
        <circle
          cx="250"
          cy="250"
          r="210"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="15 10 30 15 5 15"
        />
        <circle cx="250" cy="40" r="4" fill="#00D9D9" />
        <circle cx="460" cy="250" r="4" fill="#8B3DFF" />
        <circle cx="250" cy="460" r="4" fill="#2E8CFF" />
        <circle cx="40" cy="250" r="4" fill="#00D9D9" />
      </motion.svg>

      {/* Rotating Counter Ring 2 */}
      <motion.svg
        className="absolute inset-0 w-full h-full text-violet-accent/40 motion-reduce:animate-none"
        viewBox="0 0 500 500"
        animate={{ rotate: -360 }}
        transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
      >
        <circle
          cx="250"
          cy="250"
          r="170"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="40 20 10 20"
        />
      </motion.svg>

      {/* Circuit Trace Lines Background SVG */}
      <svg className="absolute inset-0 w-full h-full text-electric-cyan/40" viewBox="0 0 500 500">
        {/* Top-left circuit trace */}
        <path d="M 120 120 H 180 V 220" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2" />
        <circle cx="120" cy="120" r="3" fill="#00D9D9" />
        
        {/* Top-right circuit trace */}
        <path d="M 380 120 H 320 V 200" fill="none" stroke="#8B3DFF" strokeWidth="1.5" />
        <circle cx="380" cy="120" r="3" fill="#8B3DFF" />

        {/* Bottom-left circuit trace */}
        <path d="M 100 380 H 200 V 300" fill="none" stroke="#2E8CFF" strokeWidth="1.5" />
        <circle cx="100" cy="380" r="3" fill="#2E8CFF" />

        {/* Bottom-right circuit trace */}
        <path d="M 400 380 H 300 V 320" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 3" />
        <circle cx="400" cy="380" r="3" fill="#00D9D9" />
      </svg>

      {/* Floating Encrypted File Tags */}
      <motion.div
        className="absolute top-6 left-2 sm:left-4 bg-midnight-blue/80 backdrop-blur-md border border-electric-cyan/40 px-3 py-1.5 rounded-xl shadow-[0_0_15px_rgba(0,217,219,0.3)] flex items-center gap-2 text-[11px] font-mono text-electric-cyan"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <span className="w-2 h-2 rounded-full bg-electric-cyan animate-ping" />
        <span>AES-256-GCM</span>
      </motion.div>

      <motion.div
        className="absolute bottom-10 right-2 sm:right-4 bg-midnight-blue/80 backdrop-blur-md border border-violet-accent/40 px-3 py-1.5 rounded-xl shadow-[0_0_15px_rgba(139,61,255,0.3)] flex items-center gap-2 text-[11px] font-mono text-violet-accent"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
      >
        <span className="w-2 h-2 rounded-full bg-violet-accent" />
        <span>Argon2id KDF</span>
      </motion.div>

      <motion.div
        className="absolute top-1/2 -right-4 sm:right-0 bg-midnight-blue/90 backdrop-blur-md border border-neon-blue/40 px-3 py-1 rounded-lg shadow-lg text-[10px] font-mono text-soft-white flex items-center gap-1.5"
        animate={{ x: [0, 6, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      >
        <span className="text-electric-cyan font-bold">.svault</span>
        <span className="text-muted-gray text-[9px]">ENCRYPTED</span>
      </motion.div>

      {/* Floating Binary Particle Text */}
      <div className="absolute top-16 right-16 text-[10px] font-mono text-electric-cyan/40 motion-reduce:hidden animate-pulse">
        01001001
      </div>
      <div className="absolute bottom-16 left-12 text-[10px] font-mono text-violet-accent/40 motion-reduce:hidden animate-pulse delay-500">
        11010010
      </div>

      {/* Core Glowing Vector Cyber Padlock */}
      <motion.div
        className="relative z-10 w-44 h-52 sm:w-52 sm:h-60 flex flex-col items-center justify-center filter drop-shadow-[0_0_25px_rgba(0,217,219,0.5)]"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg viewBox="0 0 200 240" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="lock-body-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0B2438" />
              <stop offset="50%" stopColor="#071A2B" />
              <stop offset="100%" stopColor="#24104F" />
            </linearGradient>
            <linearGradient id="shackle-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00D9D9" />
              <stop offset="50%" stopColor="#2E8CFF" />
              <stop offset="100%" stopColor="#8B3DFF" />
            </linearGradient>
            <radialGradient id="keyhole-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#00D9D9" stopOpacity="1" />
              <stop offset="100%" stopColor="#2E8CFF" stopOpacity="0.2" />
            </radialGradient>
          </defs>

          {/* Padlock Shackle */}
          <path
            d="M 50 110 V 65 C 50 35 72 15 100 15 C 128 15 150 35 150 65 V 110"
            fill="none"
            stroke="url(#shackle-grad)"
            strokeWidth="16"
            strokeLinecap="round"
            className="filter drop-shadow-[0_0_10px_#00D9D9]"
          />
          <path
            d="M 64 110 V 65 C 64 43 80 30 100 30 C 120 30 136 43 136 65 V 110"
            fill="none"
            stroke="#071A2B"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Padlock Body */}
          <rect
            x="30"
            y="95"
            width="140"
            height="125"
            rx="24"
            fill="url(#lock-body-grad)"
            stroke="#00D9D9"
            strokeWidth="2.5"
            className="filter drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]"
          />
          
          {/* Decorative Cyber Grid on Lock Body */}
          <rect
            x="45"
            y="110"
            width="110"
            height="95"
            rx="14"
            fill="none"
            stroke="#8B3DFF"
            strokeWidth="1"
            strokeOpacity="0.4"
            strokeDasharray="4 2"
          />

          {/* Glowing Keyhole */}
          <circle cx="100" cy="148" r="16" fill="url(#keyhole-glow)" />
          <path
            d="M 94 154 L 106 154 L 109 180 L 91 180 Z"
            fill="url(#keyhole-glow)"
          />
          <circle cx="100" cy="148" r="6" fill="#071A2B" />

          {/* Lock Status Glowing Indicator Dot */}
          <circle cx="100" cy="196" r="3" fill="#00D9D9" className="animate-ping" />
          <circle cx="100" cy="196" r="3" fill="#00D9D9" />
        </svg>
      </motion.div>
    </div>
  );
}
