import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplets, Menu, X, LogOut, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const navLinks = [
  { to: '/home', label: 'Home' },
  { to: '/analyze', label: 'Analyze' },
  { to: '/bulk-upload', label: 'Bulk Upload' },
  { to: '/results', label: 'Results' },
  { to: '/disease-risk', label: 'Disease Risk' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <nav className="nav-glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/home" className="flex items-center gap-2 group">
            <Droplets className="h-8 w-8 text-primary transition-all group-hover:drop-shadow-[0_0_8px_hsl(195,100%,50%)]" />
            <span className="font-display text-xl font-bold gradient-text">AquaPureAI</span>
          </Link>
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${location.pathname === link.to ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
                {link.label}
              </Link>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground flex items-center gap-1.5"><User className="h-4 w-4" />{user?.name}</span>
                <button onClick={logout} className="glow-button-outline text-sm !px-4 !py-2 flex items-center gap-1.5"><LogOut className="h-4 w-4" /> Logout</button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/" className="glow-button-outline text-sm !px-4 !py-2">Login</Link>
                <Link to="/signup" className="glow-button text-sm !px-4 !py-2">Sign Up</Link>
              </div>
            )}
          </div>
          <button className="md:hidden text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="md:hidden overflow-hidden border-t border-border/30" style={{ background: 'hsl(220 20% 8% / 0.95)' }}>
            <div className="px-4 py-4 space-y-2">
              {navLinks.map(link => (
                <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${location.pathname === link.to ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'}`}>{link.label}</Link>
              ))}
              <div className="pt-3 border-t border-border/30">
                {isAuthenticated ? (
                  <button onClick={() => { logout(); setMobileOpen(false); }} className="w-full glow-button-outline text-sm !py-2.5">Logout ({user?.name})</button>
                ) : (
                  <div className="flex gap-2">
                    <Link to="/" onClick={() => setMobileOpen(false)} className="flex-1 text-center glow-button-outline text-sm !py-2.5">Login</Link>
                    <Link to="/signup" onClick={() => setMobileOpen(false)} className="flex-1 text-center glow-button text-sm !py-2.5">Sign Up</Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
