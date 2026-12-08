import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, ArrowRight, Terminal, Cpu, Key, FileCheck } from 'lucide-react';

import CyberLockIllustration from '../../components/CyberLockIllustration';
import AboutSection from '../../components/AboutSection';
import HowItWorksSection from '../../components/HowItWorksSection';
import SecurityFeaturesSection from '../../components/SecurityFeaturesSection';
import StatsSection from '../../components/StatsSection';

export default function Home() {
  return (
    <div className="w-full space-y-12">
      {/* 1. Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
        <section className="relative rounded-3xl border border-white/10 bg-midnight-blue/40 backdrop-blur-xl shadow-[0_0_50px_rgba(7,26,43,0.8)] overflow-hidden p-6 sm:p-10 lg:p-16">
          <div className="absolute top-0 left-1/4 right-1/4 h-[2px] bg-gradient-to-r from-transparent via-electric-cyan to-transparent shadow-[0_0_15px_#00D9D9]" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-violet-accent/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-7 flex flex-col items-start space-y-6">
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-xs font-mono font-semibold tracking-wide shadow-[0_0_15px_rgba(0,217,219,0.15)]"
              >
                <span className="w-2 h-2 rounded-full bg-electric-cyan animate-pulse" />
                <span>ENTERPRISE-GRADE ENCRYPTION</span>
                <span className="text-muted-gray">|</span>
                <span className="text-soft-white/80 font-sans">Zero-Knowledge Platform</span>
              </motion.div>

              <motion.p 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-sm sm:text-base text-neon-blue font-mono font-medium tracking-wide flex items-center gap-2"
              >
                <Terminal className="w-4 h-4 text-electric-cyan" />
                Cybersecurity & Secure Systems Flagship Project
              </motion.p>

              <motion.h1 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-soft-white leading-[1.1]"
              >
                <span className="bg-gradient-to-r from-electric-cyan via-soft-white to-violet-accent bg-clip-text text-transparent drop-shadow-sm">
                  SECURE THE DATA.
                </span>
                <br />
                <span className="text-soft-white">
                  PROTECT THE FUTURE.
                </span>
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="text-base sm:text-lg text-muted-gray max-w-2xl leading-relaxed"
              >
                SecureVault is a full-stack document encryption platform designed for military-grade data protection. Encrypt any document at the byte level with custom passwords using <span className="text-electric-cyan font-semibold">AES-256-GCM</span> authenticated encryption and <span className="text-violet-accent font-semibold">Argon2id</span> key derivation.
              </motion.p>

              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="flex flex-wrap items-center gap-4 pt-2 w-full sm:w-auto"
              >
                <Link
                  to="/about-project"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy shadow-[0_0_20px_rgba(0,217,219,0.4)] hover:shadow-[0_0_30px_rgba(0,217,219,0.7)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 group"
                >
                  <span>Explore Project</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/app/login"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-semibold text-sm bg-midnight-blue/80 text-soft-white border border-violet-accent/40 hover:border-violet-accent hover:bg-violet-accent/10 shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 group"
                >
                  <span>Launch App</span>
                  <Terminal className="w-4 h-4 text-violet-accent group-hover:rotate-12 transition-transform" />
                </Link>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="pt-4 flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono text-muted-gray"
              >
                <span className="text-soft-white/60 font-sans">Core Stack:</span>
                <span className="px-2.5 py-1 rounded-lg bg-deep-navy border border-white/10 text-electric-cyan flex items-center gap-1.5">
                  <Cpu className="w-3 h-3" /> Python
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-deep-navy border border-white/10 text-violet-accent flex items-center gap-1.5">
                  <Key className="w-3 h-3" /> Cryptography
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-deep-navy border border-white/10 text-neon-blue flex items-center gap-1.5">
                  <Shield className="w-3 h-3" /> Cybersecurity
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-deep-navy border border-white/10 text-soft-white flex items-center gap-1.5">
                  <FileCheck className="w-3 h-3" /> Secure Systems
                </span>
              </motion.div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-5 flex items-center justify-center relative">
              <CyberLockIllustration />
            </div>
          </div>
        </section>
      </div>

      {/* 2. About the Project Section */}
      <AboutSection />

      {/* 3. How It Works Animated Step Sequence Section */}
      <HowItWorksSection />

      {/* 4. Security Features Interactive Cards Section */}
      <SecurityFeaturesSection />

      {/* 5. Security Stats Viewport-Triggered Section */}
      <StatsSection />
    </div>
  );
}
