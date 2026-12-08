import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  Lock, 
  Unlock, 
  KeyRound, 
  Cpu, 
  FileCheck, 
  FileCheck2, 
  MousePointerClick, 
  Files, 
  DownloadCloud, 
  History, 
  UserCheck, 
  LayoutDashboard 
} from 'lucide-react';

export default function SecurityFeaturesSection() {
  const features = [
    {
      icon: Lock,
      title: 'Advanced File Encryption',
      desc: 'AES-256-GCM authenticated encryption at the raw byte level with 12-byte random IVs.',
      color: 'text-electric-cyan',
      glow: 'group-hover:shadow-[0_0_25px_rgba(0,217,219,0.25)]',
    },
    {
      icon: Unlock,
      title: 'Secure Decryption Engine',
      desc: 'Verifies GCM authentication tags prior to deciphering to prevent tampered payload execution.',
      color: 'text-neon-blue',
      glow: 'group-hover:shadow-[0_0_25px_rgba(46,140,255,0.25)]',
    },
    {
      icon: KeyRound,
      title: 'Password Key Derivation',
      desc: 'Argon2id memory-hard key derivation function converting user passwords into 256-bit keys.',
      color: 'text-violet-accent',
      glow: 'group-hover:shadow-[0_0_25px_rgba(139,61,255,0.25)]',
    },
    {
      icon: Cpu,
      title: 'Cryptographic Key Management',
      desc: 'Ephemeral key handling in isolated memory with zero plaintext key persistence to disk.',
      color: 'text-electric-cyan',
      glow: 'group-hover:shadow-[0_0_25px_rgba(0,217,219,0.25)]',
    },
    {
      icon: FileCheck,
      title: 'File Integrity Verification',
      desc: '16-byte authentication tags guarantee exact byte-for-byte fidelity without corruption.',
      color: 'text-neon-blue',
      glow: 'group-hover:shadow-[0_0_25px_rgba(46,140,255,0.25)]',
    },
    {
      icon: FileCheck2,
      title: 'File Type Validation',
      desc: 'Strict magic-number MIME signature inspection filtering unauthorized or executable files.',
      color: 'text-violet-accent',
      glow: 'group-hover:shadow-[0_0_25px_rgba(139,61,255,0.25)]',
    },
    {
      icon: MousePointerClick,
      title: 'Drag-and-Drop Studio',
      desc: 'Modern intuitive drag-and-drop file upload workspace supporting single and bulk queues.',
      color: 'text-electric-cyan',
      glow: 'group-hover:shadow-[0_0_25px_rgba(0,217,219,0.25)]',
    },
    {
      icon: Files,
      title: 'Multiple File Support',
      desc: 'Encrypt any format — PDF, DOCX, XLSX, PPTX, TXT, JPG, PNG, ZIP, and binary archives.',
      color: 'text-neon-blue',
      glow: 'group-hover:shadow-[0_0_25px_rgba(46,140,255,0.25)]',
    },
    {
      icon: DownloadCloud,
      title: 'Secure Download Packages',
      desc: 'Packages ciphertext, salt, IV, and metadata into portable .svault encrypted files.',
      color: 'text-violet-accent',
      glow: 'group-hover:shadow-[0_0_25px_rgba(139,61,255,0.25)]',
    },
    {
      icon: History,
      title: 'Encryption Audit Log',
      desc: 'Immutable security activity trail logging every encryption, decryption, and sharing action.',
      color: 'text-electric-cyan',
      glow: 'group-hover:shadow-[0_0_25px_rgba(0,217,219,0.25)]',
    },
    {
      icon: UserCheck,
      title: 'User Authentication & MFA',
      desc: 'JWT session security with optional TOTP-based Multi-Factor Authentication (MFA).',
      color: 'text-neon-blue',
      glow: 'group-hover:shadow-[0_0_25px_rgba(46,140,255,0.25)]',
    },
    {
      icon: LayoutDashboard,
      title: 'Security Insights Dashboard',
      desc: 'Real-time telemetry showing encrypted file stats, storage usage, and security status.',
      color: 'text-violet-accent',
      glow: 'group-hover:shadow-[0_0_25px_rgba(139,61,255,0.25)]',
    },
  ];

  return (
    <section id="features" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-accent/10 border border-violet-accent/30 text-violet-accent text-xs font-mono font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Security Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-soft-white tracking-tight">
            12 Enterprise-Grade <span className="bg-gradient-to-r from-electric-cyan to-violet-accent bg-clip-text text-transparent">Cybersecurity Features</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-gray leading-relaxed">
            Built from the ground up prioritizing cryptographic rigor, user experience, and total data confidentiality.
          </p>
        </div>

        {/* Feature Cards Grid (12 Items) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (idx % 4) * 0.1 }}
                tabIndex={0}
                className={`relative rounded-2xl p-6 bg-midnight-blue/40 backdrop-blur-xl border border-white/10 hover:border-white/30 transition-all duration-300 group hover:-translate-y-1.5 ${feat.glow} outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-deep-navy flex flex-col justify-between`}
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl bg-deep-navy border border-white/10 ${feat.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-inner`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-soft-white mb-2 group-hover:text-electric-cyan transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-muted-gray leading-relaxed">
                    {feat.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-muted-gray">
                  <span>SECUREVAULT ENGINE</span>
                  <span className={`w-1.5 h-1.5 rounded-full ${feat.color} bg-current`} />
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
