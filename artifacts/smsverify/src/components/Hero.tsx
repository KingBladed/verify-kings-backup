import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { SiWhatsapp, SiTelegram, SiGoogle, SiTiktok } from 'react-icons/si';
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

const platforms = [
  { name: 'WhatsApp', icon: SiWhatsapp, color: '#25D366', code: '849-212' },
  { name: 'Telegram', icon: SiTelegram, color: '#0088cc', code: '410-993' },
  { name: 'Google', icon: SiGoogle, color: '#DB4437', code: 'G-11029' },
  { name: 'TikTok', icon: SiTiktok, color: '#ff0050', code: '8812' }
];

interface CounterProps {
  from?: number;
  to: number;
  duration?: number;
  suffix?: string;
}

const Counter = ({ from = 0, to, duration = 2, suffix = '' }: CounterProps) => {
  const [count, setCount] = useState(from);

  useEffect(() => {
    let startTime: number | undefined;
    const animate = (time: number) => {
      if (!startTime) startTime = time;
      const progress = Math.min((time - startTime) / (duration * 1000), 1);
      setCount(Math.floor(progress * (to - from) + from));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [from, to, duration]);

  return <span>{count.toLocaleString()}{suffix}</span>;
};

const Hero = () => {
  const [platformIndex, setPlatformIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlatformIndex((prev) => (prev + 1) % platforms.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const CurrentPlatform = platforms[platformIndex];

  return (
    <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          
          {/* Left Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              <span>Fastest SMS Delivery Network</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
              Verify anything. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-200">
                Instantly.
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0">
              Rent temporary virtual phone numbers to receive OTP codes for WhatsApp, Telegram, Google, and more. Total privacy starting from just ₦100.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-12">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-4 rounded-lg bg-primary text-background font-bold text-lg hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(250,194,10,0.3)]"
              >
                Get Your Number <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-4 rounded-lg glass-card text-white font-semibold text-lg hover:bg-white/5 transition-all flex items-center justify-center"
              >
                Login to Dashboard
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-white mb-1">
                  <Counter to={50} suffix="K+" />
                </div>
                <div className="text-sm text-muted-foreground">Happy Users</div>
              </div>
              <div className="text-center lg:text-left border-l border-white/10 pl-4">
                <div className="text-2xl md:text-3xl font-bold text-white mb-1">
                  <Counter to={100} suffix="+" />
                </div>
                <div className="text-sm text-muted-foreground">Countries</div>
              </div>
              <div className="text-center lg:text-left border-l border-white/10 pl-4">
                <div className="text-2xl md:text-3xl font-bold text-white mb-1">
                  <Counter to={99} suffix=".9%" />
                </div>
                <div className="text-sm text-muted-foreground">Uptime</div>
              </div>
            </div>
          </motion.div>

          {/* Right Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative mx-auto w-full max-w-[340px] lg:max-w-[400px]"
          >
            {/* Glow behind phone */}
            <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full" />
            
            {/* Phone Mockup */}
            <div className="relative glass-card rounded-[2.5rem] p-2 shadow-2xl border-white/10">
              <div className="absolute top-0 inset-x-0 h-6 flex justify-center z-20">
                <div className="w-32 h-6 bg-background rounded-b-3xl"></div>
              </div>
              
              <div className="relative bg-[#050505] rounded-[2rem] overflow-hidden aspect-[9/19] flex flex-col items-center justify-center p-6 text-center">
                
                <AnimatePresence mode="wait">
                  <motion.div
                    key={platformIndex}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col items-center w-full"
                  >
                    <div 
                      className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg"
                      style={{ backgroundColor: `${CurrentPlatform.color}20`, color: CurrentPlatform.color }}
                    >
                      <CurrentPlatform.icon className="w-8 h-8" />
                    </div>
                    
                    <h3 className="text-xl font-medium text-white mb-2">New Message</h3>
                    <p className="text-sm text-muted-foreground mb-8">
                      Your {CurrentPlatform.name} verification code is:
                    </p>
                    
                    <div className="text-4xl font-mono font-bold tracking-widest text-primary mb-8 bg-primary/10 px-6 py-3 rounded-lg border border-primary/20">
                      {CurrentPlatform.code}
                    </div>
                    
                    <div className="flex items-center gap-2 text-secondary text-sm font-medium bg-secondary/10 px-4 py-2 rounded-full">
                      <ShieldCheck className="w-4 h-4" />
                      Verified Successfully
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Status Bar Fake */}
                <div className="absolute top-2 right-4 flex gap-1 items-end">
                  <div className="w-1 h-2 bg-white rounded-sm"></div>
                  <div className="w-1 h-3 bg-white rounded-sm"></div>
                  <div className="w-1 h-4 bg-white rounded-sm"></div>
                  <div className="w-1 h-2.5 bg-white/30 rounded-sm"></div>
                </div>
                <div className="absolute top-2.5 left-5 text-[10px] font-medium text-white">
                  02:00
                </div>
              </div>
            </div>

            {/* Floating elements */}
            <motion.div 
              animate={{ y: [0, -10, 0] }} 
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -right-8 top-20 glass-card p-3 rounded-xl flex items-center gap-3 backdrop-blur-md"
            >
              <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              <span className="text-xs font-medium text-white">+1 (234) 567-890</span>
            </motion.div>
            
            <motion.div 
              animate={{ y: [0, 10, 0] }} 
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
              className="absolute -left-8 bottom-32 glass-card p-3 rounded-xl flex items-center gap-3 backdrop-blur-md"
            >
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium text-white">Instant Delivery</span>
            </motion.div>

          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
