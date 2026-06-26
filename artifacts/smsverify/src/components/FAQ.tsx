import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: "What is a virtual phone number?",
    a: "A virtual phone number is a real SIM-based number that exists in our cloud infrastructure. It allows you to receive SMS verification codes (OTPs) without needing a physical SIM card or phone."
  },
  {
    q: "How long does the number last?",
    a: "Numbers are typically active for 15-20 minutes, giving you plenty of time to request and receive your OTP. Once the time expires or you receive the code, the number is securely disposed of."
  },
  {
    q: "What platforms are supported?",
    a: "We support over 500+ services including WhatsApp, Telegram, Google, Facebook, TikTok, Instagram, Twitter, Tinder, and various banking/crypto applications."
  },
  {
    q: "Is the service anonymous?",
    a: "Yes. Using our service helps protect your real identity. The virtual numbers cannot be traced back to your personal device or location, keeping you safe from spam and tracking."
  },
  {
    q: "How do I pay?",
    a: "You can fund your wallet using local Nigerian bank transfers, cards (via Paystack/Flutterwave), or Cryptocurrencies. Your balance never expires."
  }
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="py-24 bg-white/[0.02] border-t border-white/5">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Frequently Asked <span className="text-secondary">Questions</span></h2>
          <p className="text-lg text-muted-foreground">
            Everything you need to know about Marksmsverify.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, i) => (
            <div 
              key={i} 
              className={`border border-white/10 rounded-2xl overflow-hidden transition-colors ${openIndex === i ? 'bg-white/5' : 'glass-card'}`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? -1 : i)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
              >
                <span className="font-semibold text-lg text-white pr-8">{faq.q}</span>
                <ChevronDown 
                  className={`w-5 h-5 text-muted-foreground transition-transform duration-300 shrink-0 ${openIndex === i ? 'rotate-180 text-primary' : ''}`} 
                />
              </button>
              
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-5 text-muted-foreground leading-relaxed">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
