import React from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Wallet, MousePointerClick, MessageSquare } from 'lucide-react';

const steps = [
  {
    icon: UserPlus,
    title: 'Create Account',
    description: 'Sign up in seconds. No KYC or complicated verification required.'
  },
  {
    icon: Wallet,
    title: 'Add Funds',
    description: 'Top up your balance using cards, crypto, or local payment methods.'
  },
  {
    icon: MousePointerClick,
    title: 'Select Service',
    description: 'Choose the platform (e.g. WhatsApp) and country you want to verify.'
  },
  {
    icon: MessageSquare,
    title: 'Get OTP',
    description: 'Use the provided number. Your OTP appears instantly on your dashboard.'
  }
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-24 bg-white/[0.02] border-y border-white/5 relative">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">How it <span className="text-secondary">Works</span></h2>
          <p className="text-lg text-muted-foreground">
            Get your verification code in 4 simple steps. It takes less than 2 minutes.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-8 relative">
          {/* Connector Line for Desktop */}
          <div className="hidden md:block absolute top-12 left-[12%] right-[12%] h-[2px] bg-white/10 z-0">
            <motion.div 
              initial={{ width: 0 }}
              whileInView={{ width: '100%' }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              viewport={{ once: true }}
              className="h-full bg-gradient-to-r from-primary to-secondary"
            />
          </div>

          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.2 }}
              className="relative z-10 flex flex-col items-center text-center group"
            >
              <div className="w-24 h-24 rounded-full bg-background border-2 border-white/10 flex items-center justify-center mb-6 relative group-hover:border-primary transition-colors duration-300 shadow-xl">
                <step.icon className="w-10 h-10 text-white group-hover:text-primary transition-colors" />
                <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-background font-bold flex items-center justify-center border-4 border-background">
                  {i + 1}
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
