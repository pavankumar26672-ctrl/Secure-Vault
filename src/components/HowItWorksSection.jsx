import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, 
  FileCheck2, 
  Key, 
  Lock, 
  Download, 
  FileSymlink, 
  ShieldCheck, 
  Unlock, 
  RotateCcw, 
  Cpu 
} from 'lucide-react';

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      num: '01',
      title: 'Upload File',
      subtitle: 'Input Raw Payload',
      icon: Upload,
      desc: 'User selects any document (PDF, DOCX, TXT, images, archives) of any size.',
      detail: 'Raw binary stream reading in memory without writing readable temp files.',
      color: 'text-electric-cyan',
      glow: 'shadow-[0_0_20px_rgba(0,217,219,0.3)]',
      border: 'border-electric-cyan/40',
    },
    {
      num: '02',
      title: 'Validate',
      subtitle: 'MIME & Integrity Check',
      icon: FileCheck2,
      desc: 'System checks file extension, MIME header signature, and byte size.',
      detail: 'Ensures file integrity and prevents malformed file buffer overflows.',
      color: 'text-neon-blue',
      glow: 'shadow-[0_0_20px_rgba(46,140,255,0.3)]',
      border: 'border-neon-blue/40',
    },
    {
      num: '03',
      title: 'Derive Key',
      subtitle: 'Argon2id KDF Engine',
      icon: Key,
      desc: 'Generates 256-bit key from user password + 16-byte random salt.',
      detail: 'Argon2id configured with high memory cost (64MB) resisting GPU cracking.',
      color: 'text-violet-accent',
      glow: 'shadow-[0_0_20px_rgba(139,61,255,0.3)]',
      border: 'border-violet-accent/40',
    },
    {
      num: '04',
      title: 'Encrypt',
      subtitle: 'AES-256-GCM Cipher',
      icon: Lock,
      desc: 'Encrypts raw file bytes producing ciphertext + 16-byte GCM auth tag.',
      detail: 'Uses 12-byte cryptographically secure random IV (Initialization Vector).',
      color: 'text-electric-cyan',
      glow: 'shadow-[0_0_20px_rgba(0,217,219,0.3)]',
      border: 'border-electric-cyan/40',
    },
    {
      num: '05',
      title: 'Download .svault',
      subtitle: 'Custom Encrypted Container',
      icon: Download,
      desc: 'Packs salt, IV, tag, metadata, and ciphertext into a single .svault file.',
      detail: 'Completely unreadable by text editors or forensic hex analyzers.',
      color: 'text-neon-blue',
      glow: 'shadow-[0_0_20px_rgba(46,140,255,0.3)]',
      border: 'border-neon-blue/40',
    },
    {
      num: '06',
      title: 'Re-upload .svault',
      subtitle: 'Initiate Decryption',
      icon: FileSymlink,
      desc: 'User re-uploads the encrypted .svault package for restoration.',
      detail: 'Extracts cryptographic header parameters (salt, IV, tag, original extension).',
      color: 'text-violet-accent',
      glow: 'shadow-[0_0_20px_rgba(139,61,255,0.3)]',
      border: 'border-violet-accent/40',
    },
    {
      num: '07',
      title: 'Verify & Authenticate',
      subtitle: 'GCM Tag Check',
      icon: ShieldCheck,
      desc: 'Re-derives key and verifies the 16-byte authentication tag for tampering.',
      detail: 'If a single byte of .svault was altered, decryption aborts immediately.',
      color: 'text-electric-cyan',
      glow: 'shadow-[0_0_20px_rgba(0,217,219,0.3)]',
      border: 'border-electric-cyan/40',
    },
    {
      num: '08',
      title: 'Decrypt',
      subtitle: 'AES-256 Payload Unlocking',
      icon: Unlock,
      desc: 'Unlocks ciphertext payload using the verified 256-bit symmetric key.',
      detail: 'Reconstructs exact original byte sequence in isolated stream buffer.',
      color: 'text-neon-blue',
      glow: 'shadow-[0_0_20px_rgba(46,140,255,0.3)]',
      border: 'border-neon-blue/40',
    },
    {
      num: '09',
      title: 'Restore Original File',
      subtitle: 'Exact Byte Recovery',
      icon: RotateCcw,
      desc: 'Delivers the exact original filename, extension, and binary contents.',
      detail: 'Hash verification matches 100% with the original unencrypted file.',
      color: 'text-violet-accent',
      glow: 'shadow-[0_0_20px_rgba(139,61,255,0.3)]',
      border: 'border-violet-accent/40',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-xs font-mono font-semibold uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5" /> How It Works
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-soft-white tracking-tight">
            The 9-Step <span className="bg-gradient-to-r from-electric-cyan via-neon-blue to-violet-accent bg-clip-text text-transparent">Cryptographic Lifecycle</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-gray leading-relaxed">
            From raw bytes to authenticated cipher containers — trace every step performed by SecureVault's underlying cryptographic engine.
          </p>
        </div>

        {/* 9-Step Circuit Sequence Container */}
        <div className="relative">
          
          {/* Circuit Trace Background Path Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-4 right-4 h-1 -translate-y-1/2 bg-gradient-to-r from-electric-cyan via-neon-blue to-violet-accent opacity-20 pointer-events-none rounded-full" />

          {/* Grid of Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-6">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isActive = activeStep === idx;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  onClick={() => setActiveStep(idx)}
                  onMouseEnter={() => setActiveStep(idx)}
                  className={`relative rounded-2xl p-6 bg-midnight-blue/50 backdrop-blur-xl border ${
                    isActive ? `${step.border} ${step.glow} bg-midnight-blue/90` : 'border-white/10 hover:border-white/20'
                  } transition-all duration-300 cursor-pointer group flex flex-col justify-between`}
                >
                  <div>
                    {/* Top Row: Number & Icon */}
                    <div className="flex items-center justify-between mb-4">
                      <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-deep-navy ${step.color} border border-white/10`}>
                        STEP {step.num}
                      </span>
                      <div className={`w-10 h-10 rounded-xl bg-deep-navy border border-white/10 ${step.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    {/* Step Title & Subtitle */}
                    <h3 className="text-lg font-bold text-soft-white mb-1 group-hover:text-electric-cyan transition-colors">
                      {step.title}
                    </h3>
                    <p className={`text-xs font-mono mb-3 ${step.color}`}>
                      {step.subtitle}
                    </p>
                    <p className="text-xs sm:text-sm text-muted-gray leading-relaxed mb-4">
                      {step.desc}
                    </p>
                  </div>

                  {/* Technical Detail Card Footer */}
                  <div className="pt-3 border-t border-white/5 text-[11px] font-mono text-soft-white/70 bg-deep-navy/40 p-2.5 rounded-lg">
                    <span className="text-electric-cyan/70 font-semibold uppercase">Engine: </span>
                    {step.detail}
                  </div>
                </motion.div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
}
