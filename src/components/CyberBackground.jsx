import React from 'react';
import { motion } from 'framer-motion';

export default function CyberBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-deep-navy">
      {/* Radial ambient purple and cyan glows */}
      <div 
        className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-dark-purple/40 blur-[140px] opacity-70" 
      />
      <div 
        className="absolute top-1/3 -right-40 w-[700px] h-[700px] rounded-full bg-violet-accent/20 blur-[160px] opacity-60" 
      />
      <div 
        className="absolute -bottom-40 left-1/4 w-[600px] h-[600px] rounded-full bg-electric-cyan/10 blur-[150px] opacity-50" 
      />

      {/* Cyber Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #00D9D9 1px, transparent 1px),
            linear-gradient(to bottom, #00D9D9 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* SVG Circuit Traces Overlay */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
        <pattern id="circuit-pattern" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
          <path d="M 20 0 V 40 H 80 V 120 H 140 V 200" fill="none" stroke="#00D9D9" strokeWidth="1.5" strokeDasharray="4 2" />
          <path d="M 180 0 V 80 H 100 V 160 H 40 V 200" fill="none" stroke="#8B3DFF" strokeWidth="1.5" />
          <circle cx="80" cy="40" r="3" fill="#00D9D9" />
          <circle cx="140" cy="120" r="3" fill="#8B3DFF" />
          <circle cx="100" cy="80" r="3" fill="#2E8CFF" />
        </pattern>
        <rect width="100%" height="100%" fill="url(#circuit-pattern)" />
      </svg>

      {/* Ambient Glowing Floating Particles */}
      <div className="absolute inset-0 motion-reduce:hidden">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-electric-cyan/40"
            style={{
              width: Math.random() * 4 + 2 + 'px',
              height: Math.random() * 4 + 2 + 'px',
              top: Math.random() * 100 + '%',
              left: Math.random() * 100 + '%',
              boxShadow: '0 0 10px #00D9D9',
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 5 + (i % 5) * 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.4,
            }}
          />
        ))}
      </div>
    </div>
  );
}
