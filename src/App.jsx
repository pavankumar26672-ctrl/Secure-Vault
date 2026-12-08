import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Auth
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

// Layout Components
import CyberBackground from './components/CyberBackground';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Public Pages
import Home from './pages/public/Home';
import AboutProject from './pages/public/AboutProject';
import SecurityFeatures from './pages/public/SecurityFeatures';
import HowItWorks from './pages/public/HowItWorks';

// Auth Pages (public)
import Login from './pages/app/Login';
import Register from './pages/app/Register';

// App Pages (protected via PrivateRoute)
import Dashboard from './pages/app/Dashboard';
import Encrypt from './pages/app/Encrypt';
import Decrypt from './pages/app/Decrypt';
import QuickProcess from './pages/app/QuickProcess';
import Vault from './pages/app/Vault';
import FileDetails from './pages/app/FileDetails';
import DocumentPassport from './pages/app/DocumentPassport';
import DocumentSecurityReport from './pages/app/DocumentSecurityReport';
import SharedWithMe from './pages/app/SharedWithMe';
import SecurityActivity from './pages/app/SecurityActivity';
import SecurityAlertCenter from './pages/app/SecurityAlertCenter';
import Scanner from './pages/app/Scanner';
import DigitalSignature from './pages/app/DigitalSignature';
import AccountSettings from './pages/app/AccountSettings';
import MfaSettings from './pages/app/MfaSettings';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="relative min-h-screen flex flex-col bg-deep-navy text-soft-white font-sans selection:bg-electric-cyan selection:text-deep-navy">
          {/* Animated Reusable Cyber Background */}
          <CyberBackground />

          {/* Sticky Glassmorphic Navbar */}
          <Navbar />

          {/* Main Content Area */}
          <main className="relative z-10 flex-1 flex flex-col">
            <Routes>
              {/* ── Public Product Layer ──────────────────────────── */}
              <Route path="/" element={<Home />} />
              <Route path="/about-project" element={<AboutProject />} />
              <Route path="/security-features" element={<SecurityFeatures />} />
              <Route path="/how-it-works" element={<HowItWorks />} />

              {/* ── Auth Pages (unauthenticated only; self-redirect when authed) */}
              <Route path="/app/login" element={<Login />} />
              <Route path="/app/register" element={<Register />} />

              {/* ── Protected App Layer — requires authentication ─────── */}
              <Route element={<PrivateRoute />}>
                <Route path="/app/dashboard" element={<Dashboard />} />
                <Route path="/app/encrypt" element={<Encrypt />} />
                <Route path="/app/decrypt" element={<Decrypt />} />
                <Route path="/app/quick-process" element={<QuickProcess />} />
                <Route path="/app/vault" element={<Vault />} />
                <Route path="/app/vault/files/:fileId" element={<FileDetails />} />
                <Route path="/app/vault/files/:fileId/passport" element={<DocumentPassport />} />
                <Route path="/app/vault/files/:fileId/report" element={<DocumentSecurityReport />} />
                <Route path="/app/file/:fileId" element={<FileDetails />} />
                <Route path="/app/shared" element={<SharedWithMe />} />
                <Route path="/app/activity" element={<SecurityActivity />} />
                <Route path="/app/alerts" element={<SecurityAlertCenter />} />
                <Route path="/app/scanner" element={<Scanner />} />
                <Route path="/app/signatures" element={<DigitalSignature />} />
                <Route path="/app/settings" element={<AccountSettings />} />
                <Route path="/app/mfa" element={<MfaSettings />} />
              </Route>
            </Routes>
          </main>

          {/* Global Footer */}
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}
