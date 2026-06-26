import React from 'react';
import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';
import { SiWhatsapp, SiTelegram } from 'react-icons/si';

const Footer = () => {
  return (
    <footer className="bg-[#050505] border-t border-white/10 pt-20 pb-10">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          {/* Brand Col */}
          <div className="lg:col-span-1">
            <a href="#" className="flex items-center gap-2 mb-6">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-background">
                <Crown className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">
                Verify<span className="text-primary">Kings</span>
              </span>
            </a>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              The fastest and most reliable virtual phone number provider. Verify any service, anywhere in the world, instantly.
            </p>
            <div className="flex gap-4">
              <a href="https://wa.me/+2349061647623" target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white hover:bg-[#25D366] hover:text-white transition-colors">
                <SiWhatsapp className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white hover:bg-[#0088cc] hover:text-white transition-colors">
                <SiTelegram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-white mb-6">Quick Links</h4>
            <ul className="space-y-4">
              <li><a href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">Home</a></li>
              <li><a href="#features" className="text-sm text-muted-foreground hover:text-primary transition-colors">Features</a></li>
              <li><a href="#pricing" className="text-sm text-muted-foreground hover:text-primary transition-colors">Pricing</a></li>
              <li><Link to="/register" className="text-sm text-muted-foreground hover:text-primary transition-colors">Sign Up</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-bold text-white mb-6">Top Services</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-sm text-muted-foreground hover:text-white transition-colors">WhatsApp Numbers</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-white transition-colors">Telegram Verification</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-white transition-colors">Google Voice</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-white transition-colors">Global SMS API</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold text-white mb-6">Support</h4>
            <ul className="space-y-4">
              <li><a href="#faq" className="text-sm text-muted-foreground hover:text-white transition-colors">FAQ & Help Center</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-white transition-colors">API Documentation</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground text-center md:text-left">
            &copy; {new Date().getFullYear()} Verify Kings. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
            System Status: <span className="text-secondary font-medium">All Systems Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
