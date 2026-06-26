import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const CTA = () => {
  const { user } = useAuth();

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Intense glow background */}
      <div className="absolute inset-0 bg-primary/20 blur-[150px] opacity-50" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-secondary/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto glass-card border border-primary/20 rounded-[3rem] p-10 md:p-16 text-center shadow-2xl relative overflow-hidden"
        >
          {/* Sweeping line */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
          
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
            Ready to secure your <br className="hidden md:block"/>
            <span className="text-primary">online identity?</span>
          </h2>
          
          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
            Join 50,000+ users who trust Verify Kings for fast, reliable, and affordable SMS verifications globally.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            {user ? (
              <Link
                to="/dashboard"
                className="px-8 py-4 rounded-xl bg-primary text-background font-bold text-lg hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(250,194,10,0.4)]"
              >
                Go to Dashboard <ArrowRight className="w-5 h-5" />
              </Link>
            ) : (
              <>
                <Link 
                  to="/register"
                  className="px-8 py-4 rounded-xl bg-primary text-background font-bold text-lg hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(250,194,10,0.4)]"
                >
                  Create Free Account <ArrowRight className="w-5 h-5" />
                </Link>
                <Link 
                  to="/login"
                  className="px-8 py-4 rounded-xl bg-white/10 text-white font-bold text-lg hover:bg-white/20 transition-all flex items-center justify-center"
                >
                  Login to Dashboard
                </Link>
              </>
            )}
          </div>
          
          <p className="mt-8 text-sm text-muted-foreground">
            No credit card required for signup. Add funds only when you need a number.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
