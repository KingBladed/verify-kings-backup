import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Globe, ShieldCheck, Banknote, Clock, HeartHandshake } from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Instant Delivery',
    description: 'Numbers are generated instantly. OTPs arrive in milliseconds. No waiting, no delays.'
  },
  {
    icon: Globe,
    title: '100+ Countries',
    description: 'Access real SIM numbers from US, UK, Nigeria, India, and over 95 other countries globally.'
  },
  {
    icon: ShieldCheck,
    title: 'Privacy Protection',
    description: 'Keep your real number secure. Our temporary numbers protect you from spam and tracking.'
  },
  {
    icon: Banknote,
    title: 'Affordable Prices',
    description: 'Premium service without the premium price tag. Verifications start from just ₦100.'
  },
  {
    icon: Clock,
    title: '24/7 Availability',
    description: 'Our automated system never sleeps. Get numbers and receive OTPs at any hour of the day.'
  },
  {
    icon: HeartHandshake,
    title: 'Dedicated Support',
    description: 'Got an issue? Our human support team is ready to help via WhatsApp and Telegram.'
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

const Features = () => {
  return (
    <section id="features" className="py-24 relative z-10">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Why choose <span className="text-primary">Marksmsverify</span>?</h2>
          <p className="text-lg text-muted-foreground">
            We built our infrastructure for speed, reliability, and scale. Experience the best SMS verification service.
          </p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, i) => (
            <motion.div 
              key={i} 
              variants={itemVariants}
              className="glass-card p-8 rounded-2xl relative group overflow-hidden transition-all duration-300 hover:-translate-y-1"
            >
              {/* Top sweep light effect */}
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[0_0_10px_rgba(250,194,10,1)]" />
              
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="w-6 h-6" />
              </div>
              
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Features;
