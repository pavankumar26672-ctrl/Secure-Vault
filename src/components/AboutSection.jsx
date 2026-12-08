import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, UploadCloud, Lock, Download, KeyRound, FileCheck } from 'lucide-react';

export default function AboutSection() {
  const steps = [
    {
      icon: UploadCloud,
      title: '1. Select & Upload',
      desc: 'Upload any document, spreadsheet, PDF, or image of any file size.',
      color: 'text-electric-cyan',
      border: 'border-electric-cyan/40',
      bg: 'bg-electric-cyan/10',
    },
    {
      icon: Lock,
      title: '2. Byte-Level Encryption',
      desc: 'AES-256-GCM cipher encrypts file bytes with a password-derived key.',
      color: 'text-violet-accent',
      border: 'border-violet-accent/40',
      bg: 'bg-violet-accent/10',
    },
    {
      icon: Download,
      title: '3. Save .svault Container',
      desc: 'Download the cryptographically sealed .svault payload file.',
      color: 'text-neon-blue',
      border: 'border-neon-blue/40',
      bg: 'bg-neon-blue/10',
    },
    {
      icon: KeyRound,
      title: '4. Decrypt & Restore',
      desc: 'Re-upload anytime, supply the correct password, and restore exact bytes.',
      color: 'text-electric-cyan',
      border: 'border-electric-cyan/40',
      bg: 'bg-electric-cyan/10',
    },
  ];

  return (
    <section id="about" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-accent/10 border border-violet-accent/30 text-violet-accent text-xs font-mono font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> About SecureVault
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-soft-white tracking-tight">
            Military-Grade Protection Made <span className="bg-gradient-to-r from-electric-cyan to-violet-accent bg-clip-text text-transparent">Seamless & Zero-Knowledge</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-gray leading-relaxed">
            SecureVault transforms complex cryptographic standards into an intuitive document protection engine. Every file is encrypted at the raw byte level into a custom <span className="text-electric-cyan font-mono font-semibold">.svault</span> container, ensuring total privacy whether stored in the cloud or sent over unsecure channels.
          </p>
        </div>

        {/* Animated Summary Pipeline (4-Stage Visual) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className={`relative rounded-2xl p-6 bg-midnight-blue/40 backdrop-blur-md border ${step.border} hover:border-white/30 transition-all duration-300 group hover:-translate-y-1.5 shadow-[0_4px_20px_rgba(7,26,43,0.6)] flex flex-col justify-between`}
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl ${step.bg} ${step.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-inner`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-soft-white mb-2 group-hover:text-electric-cyan transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-gray leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                {/* Stage Indicator Pill */}
                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-muted-gray">
                  <span>STAGE 0{idx + 1}</span>
                  <FileCheck className="w-3.5 h-3.5 text-electric-cyan/60" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
