import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    name: "Samuel O.",
    initial: "S",
    role: "Digital Marketer",
    text: "I've tried 5 different SMS sites and Marksmsverify is by far the fastest. The WhatsApp numbers work instantly without bans.",
    rating: 5,
    color: "bg-blue-500"
  },
  {
    name: "Aisha T.",
    initial: "A",
    role: "E-commerce Owner",
    text: "Very reliable service! I use it to verify my business accounts on Telegram. Support is also very responsive when I need help.",
    rating: 5,
    color: "bg-emerald-500"
  },
  {
    name: "Chinedu M.",
    initial: "C",
    role: "Developer",
    text: "The API is straightforward and the pricing is unbeatable in Naira. Auto-refund feature gives peace of mind.",
    rating: 5,
    color: "bg-purple-500"
  }
];

const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Trusted by <span className="text-white">thousands</span></h2>
          <p className="text-lg text-muted-foreground">
            Don't just take our word for it. Here's what our active users have to say.
          </p>
        </div>

        <div className="max-w-4xl mx-auto relative h-[300px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="glass-card w-full max-w-2xl p-8 md:p-12 rounded-3xl relative">
                <Quote className="absolute top-6 left-6 w-12 h-12 text-white/5" />
                
                <div className="flex gap-1 mb-6 justify-center">
                  {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                  ))}
                </div>
                
                <p className="text-xl md:text-2xl text-center text-white mb-8 font-medium leading-relaxed">
                  "{testimonials[currentIndex].text}"
                </p>
                
                <div className="flex items-center justify-center gap-4">
                  <div className={`w-12 h-12 rounded-full ${testimonials[currentIndex].color} flex items-center justify-center text-white font-bold text-xl`}>
                    {testimonials[currentIndex].initial}
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-white">{testimonials[currentIndex].name}</h4>
                    <p className="text-sm text-muted-foreground">{testimonials[currentIndex].role}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots */}
          <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-3">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-3 h-3 rounded-full transition-all ${
                  i === currentIndex ? 'bg-primary w-8' : 'bg-white/20 hover:bg-white/40'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
