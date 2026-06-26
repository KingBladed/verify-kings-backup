import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const tiers = [
  {
    name: 'Basic',
    price: '₦100',
    description: 'Perfect for local apps and basic services.',
    features: [
      'Nigerian Virtual Numbers',
      'Local Social Media Apps',
      'Standard Delivery Speed',
      'Email Support'
    ],
    highlight: false
  },
  {
    name: 'Standard',
    price: '₦300',
    description: 'Most popular for major global platforms.',
    features: [
      'US/UK/EU Numbers Available',
      'WhatsApp & Telegram',
      'High Priority Delivery',
      '24/7 Priority Support',
      'API Access'
    ],
    highlight: true
  },
  {
    name: 'Premium',
    price: '₦600+',
    description: 'For rare apps and high-trust verifications.',
    features: [
      'Premium Clean Numbers',
      'Financial/Crypto Platforms',
      'Instant Dedicated Route',
      '1-on-1 VIP Support',
      'Advanced API + Webhooks'
    ],
    highlight: false
  }
];

const Pricing = () => {
  return (
    <section id="pricing" className="py-24 bg-white/[0.02] border-y border-white/5">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Pay only for what you <span className="text-primary">receive.</span></h2>
          <p className="text-lg text-muted-foreground">
            No monthly fees. No hidden charges. Your balance never expires. 
            If you don't receive the SMS, you are automatically refunded.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {tiers.map((tier, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`relative rounded-3xl p-8 flex flex-col h-full ${
                tier.highlight 
                  ? 'bg-gradient-to-b from-primary/20 to-background border-2 border-primary/50 shadow-[0_0_30px_rgba(250,194,10,0.1)]' 
                  : 'glass-card'
              }`}
            >
              {tier.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-primary text-background text-sm font-bold shadow-lg">
                  Most Popular
                </div>
              )}
              
              <h3 className="text-xl font-bold text-white mb-2">{tier.name}</h3>
              <p className="text-sm text-muted-foreground mb-6 h-10">{tier.description}</p>
              
              <div className="mb-8">
                <span className="text-sm text-muted-foreground">From</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-white">{tier.price}</span>
                  <span className="text-muted-foreground">/ OTP</span>
                </div>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {tier.features.map((feature, j) => (
                  <li key={j} className="flex items-start gap-3">
                    <Check className={`w-5 h-5 shrink-0 ${tier.highlight ? 'text-primary' : 'text-secondary'}`} />
                    <span className="text-sm text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Link 
                to="/register"
                className={`w-full py-4 rounded-xl text-center font-bold transition-all block ${
                  tier.highlight
                    ? 'bg-primary text-background hover:bg-primary/90'
                    : 'bg-white/5 text-white hover:bg-white/10'
                }`}
              >
                Get Started
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
