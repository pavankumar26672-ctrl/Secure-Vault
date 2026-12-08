import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Github, Linkedin, Lock, Code } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative bg-deep-navy border-t border-white/10 text-muted-gray text-xs font-mono overflow-hidden">
      {/* Subtle Animated Circuit Top Line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-electric-cyan to-transparent opacity-60 animate-pulse" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2 text-soft-white font-extrabold text-lg">
              <Shield className="w-5 h-5 text-electric-cyan" />
              <span>SecureVault</span>
            </Link>
            <p className="text-muted-gray text-xs max-w-sm leading-relaxed">
              Military-Grade Encrypted File Storage &amp; Zero-Knowledge Container Platform. Total privacy and zero-trust security.
            </p>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h4 className="text-soft-white font-bold uppercase tracking-wider text-[11px]">Platform</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/app/quick-process" className="hover:text-electric-cyan transition-colors">
                  Quick Process
                </Link>
              </li>
              <li>
                <Link to="/app/encrypt" className="hover:text-electric-cyan transition-colors">
                  Encrypt File
                </Link>
              </li>
              <li>
                <Link to="/app/decrypt" className="hover:text-electric-cyan transition-colors">
                  Decrypt Container
                </Link>
              </li>
              <li>
                <Link to="/app/vault" className="hover:text-electric-cyan transition-colors">
                  My Secure Vault
                </Link>
              </li>
            </ul>
          </div>

          {/* Security & Features Links */}
          <div className="space-y-3">
            <h4 className="text-soft-white font-bold uppercase tracking-wider text-[11px]">Security &amp; Features</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/security-features" className="hover:text-electric-cyan transition-colors">
                  Security Standards
                </Link>
              </li>
              <li>
                <Link to="/app/signatures" className="hover:text-electric-cyan transition-colors">
                  Digital Signatures
                </Link>
              </li>
              <li>
                <Link to="/app/activity" className="hover:text-electric-cyan transition-colors">
                  Security Activity Audit
                </Link>
              </li>
              <li>
                <Link to="/app/mfa" className="hover:text-electric-cyan transition-colors">
                  2FA &amp; Security Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <div>
            &copy; {new Date().getFullYear()} SecureVault. All Rights Reserved. Built with Argon2id + AES-256-GCM + React.
          </div>
          <div className="flex items-center gap-4">
            {/* Secure SSL Encryption Badge */}
            <div className="flex items-center select-none" title="Secure SSL Encryption">
              {/* Shield */}
              <svg width="44" height="50" viewBox="0 0 44 50" fill="none" xmlns="http://www.w3.org/2000/svg" className="-mr-1 drop-shadow-md">
                {/* Outer white shield */}
                <path d="M22 2L4 9v14c0 11 7.6 21.3 18 24 10.4-2.7 18-13 18-24V9L22 2z" fill="#f0f0f0"/>
                {/* Inner green shield */}
                <path d="M22 5L6.5 11.5v11.3c0 9.5 6.6 18.4 15.5 20.7C31 41.2 37.5 32.3 37.5 22.8V11.5L22 5z" fill="#2ecc40"/>
                {/* Lock body */}
                <rect x="15" y="24" width="14" height="10" rx="2" fill="#f0d080"/>
                {/* Lock shackle */}
                <path d="M17 24v-3a5 5 0 0 1 10 0v3" stroke="#f0d080" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
                {/* Keyhole */}
                <circle cx="22" cy="28.5" r="1.6" fill="#2ecc40"/>
                <rect x="21.1" y="28.5" width="1.8" height="2.8" rx="0.9" fill="#2ecc40"/>
              </svg>
              {/* Green label */}
              <div className="bg-[#2ecc40] rounded-r-lg px-3 py-1 flex flex-col leading-tight shadow-md">
                <span className="text-white font-extrabold text-[11px] tracking-widest uppercase">SECURE</span>
                <span className="text-[#f0d080] font-bold text-[9px] tracking-widest uppercase">SSL ENCRYPTION</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-electric-cyan">
              <Lock className="w-3.5 h-3.5" />
              <span>Zero-Trust Architecture</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
