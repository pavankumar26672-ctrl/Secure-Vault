import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Menu, X, Lock, LogOut, User, FileKey, Vault, LayoutDashboard, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home',              path: '/' },
    { name: 'About',             path: '/about-project' },
    { name: 'Security Features', path: '/security-features' },
    { name: 'How It Works',      path: '/how-it-works' },
  ];

  // App nav links shown only when authenticated
  const appLinks = [
    { name: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
    { name: 'Encrypt',   path: '/app/encrypt',   icon: FileKey },
    { name: 'Decrypt',   path: '/app/decrypt',   icon: Lock },
    { name: 'Vault',     path: '/app/vault',     icon: Vault },
    { name: 'Alerts',    path: '/app/alerts',    icon: Bell },
  ];

  const isActive = (path) => {
    if (path.includes('#')) return location.pathname + location.hash === path;
    return location.pathname === path;
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/app/login', { replace: true });
    } catch {
      navigate('/app/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-midnight-blue/80 backdrop-blur-md border-b border-electric-cyan/20 shadow-[0_4px_20px_rgba(7,26,43,0.8)] py-3'
          : 'bg-transparent py-5 border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">

        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-cyan/20 to-violet-accent/20 border border-electric-cyan/40 flex items-center justify-center group-hover:border-electric-cyan transition-colors shadow-[0_0_12px_rgba(0,217,219,0.2)]">
            {/* Cyber Security padlock logo */}
            <svg width="26" height="30" viewBox="0 0 26 30" fill="none" xmlns="http://www.w3.org/2000/svg" className="group-hover:scale-110 transition-transform">
              {/* Shackle */}
              <path d="M8 13V9a5 5 0 0 1 10 0v4" stroke="#1a2a3a" strokeWidth="2.4" strokeLinecap="round" fill="none"/>
              {/* Lock body outer */}
              <rect x="3" y="12" width="20" height="16" rx="3.5" fill="#1a2a3a"/>
              {/* Eye dial background */}
              <circle cx="13" cy="20" r="6" fill="#0e1a2b"/>
              {/* Blue segments */}
              <path d="M13 20 L13 14 A6 6 0 0 1 18.2 17 Z" fill="#4fc3f7"/>
              <path d="M13 20 L18.2 17 A6 6 0 0 1 18.2 23 Z" fill="#29b6f6"/>
              <path d="M13 20 L18.2 23 A6 6 0 0 1 13 26 Z" fill="#0288d1"/>
              <path d="M13 20 L13 26 A6 6 0 0 1 7.8 23 Z" fill="#3a5a8a"/>
              <path d="M13 20 L7.8 23 A6 6 0 0 1 7.8 17 Z" fill="#4a7ab5"/>
              <path d="M13 20 L7.8 17 A6 6 0 0 1 13 14 Z" fill="#5ba3d9"/>
              {/* Inner dark ring */}
              <circle cx="13" cy="20" r="2.8" fill="#0e1a2b"/>
              {/* Centre dot */}
              <circle cx="13" cy="20" r="1.2" fill="#1a2a3a"/>
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-mono font-bold tracking-wider text-soft-white text-lg flex items-center gap-1.5">
              SECURE <span className="text-electric-cyan">//</span> VAULT
            </span>
            <span className="text-[10px] text-muted-gray tracking-widest uppercase -mt-1 font-mono">
              SecureVault Platform
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
          {isAuthenticated ? (
            // App nav for logged-in users
            appLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-3 py-1.5 rounded-lg text-xs lg:text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                  isActive(link.path)
                    ? 'text-electric-cyan bg-electric-cyan/10 border border-electric-cyan/30 shadow-[0_0_10px_rgba(0,217,219,0.15)]'
                    : 'text-muted-gray hover:text-soft-white hover:bg-midnight-blue/50'
                }`}
              >
                <link.icon className="w-3.5 h-3.5" />
                {link.name}
              </Link>
            ))
          ) : (
            // Public nav for visitors
            navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-3 py-1.5 rounded-lg text-xs lg:text-sm font-medium transition-all duration-200 ${
                  isActive(link.path)
                    ? 'text-electric-cyan bg-electric-cyan/10 border border-electric-cyan/30 shadow-[0_0_10px_rgba(0,217,219,0.15)]'
                    : 'text-muted-gray hover:text-soft-white hover:bg-midnight-blue/50'
                }`}
              >
                {link.name}
              </Link>
            ))
          )}
        </nav>

        {/* Right CTA — auth-aware */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {/* User chip */}
              <Link
                to="/app/dashboard"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-electric-cyan/30 hover:bg-electric-cyan/5 transition-all duration-200"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-electric-cyan/30 to-violet-accent/30 border border-electric-cyan/40 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-electric-cyan" />
                </div>
                <span className="text-xs font-mono text-soft-white font-semibold">
                  @{user?.username}
                </span>
              </Link>

              {/* Logout button */}
              <button
                id="navbar-logout"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-red-500/30 text-red-400 text-xs font-medium
                  hover:bg-red-500/10 hover:border-red-500/50 transition-all duration-200
                  disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoggingOut ? (
                  <div className="w-3.5 h-3.5 border-2 border-red-400/40 border-t-red-400 rounded-full animate-spin" />
                ) : (
                  <LogOut className="w-3.5 h-3.5" />
                )}
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/app/login"
              className="relative group px-4 py-2 rounded-xl text-xs lg:text-sm font-semibold overflow-hidden transition-all duration-300 bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy shadow-[0_0_15px_rgba(0,217,219,0.4)] hover:shadow-[0_0_25px_rgba(0,217,219,0.7)] hover:scale-105 active:scale-95 flex items-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Launch App</span>
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 rounded-xl text-muted-gray hover:text-electric-cyan hover:bg-midnight-blue/60 border border-white/10 transition-colors"
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6 text-electric-cyan" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-midnight-blue/95 backdrop-blur-xl border-b border-electric-cyan/20 px-6 py-6 space-y-3 animate-in fade-in slide-in-from-top-4 duration-200">
          <nav className="flex flex-col space-y-2">
            {(isAuthenticated ? appLinks : navLinks).map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                  isActive(link.path)
                    ? 'text-electric-cyan bg-electric-cyan/10 border border-electric-cyan/30'
                    : 'text-muted-gray hover:text-soft-white hover:bg-white/5'
                }`}
              >
                {isAuthenticated && link.icon && <link.icon className="w-4 h-4" />}
                {link.name}
              </Link>
            ))}
          </nav>
          <div className="pt-4 border-t border-white/10 flex flex-col space-y-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/app/dashboard"
                  className="w-full py-3 rounded-xl text-sm font-bold text-center bg-white/5 border border-white/10 text-soft-white flex items-center justify-center gap-2"
                >
                  <User className="w-4 h-4 text-electric-cyan" />
                  @{user?.username} — Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="w-full py-3 rounded-xl text-sm font-bold text-center border border-red-500/30 text-red-400 flex items-center justify-center gap-2 hover:bg-red-500/10 transition-colors disabled:opacity-60"
                >
                  <LogOut className="w-4 h-4" />
                  {isLoggingOut ? 'Signing out...' : 'Sign Out'}
                </button>
              </>
            ) : (
              <Link
                to="/app/login"
                className="w-full py-3 rounded-xl text-sm font-bold text-center bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,217,219,0.3)]"
              >
                <Lock className="w-4 h-4" />
                Launch SecureVault App
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
