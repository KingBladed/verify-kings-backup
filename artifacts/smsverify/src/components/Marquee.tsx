import React from 'react';
import { SiWhatsapp, SiTelegram, SiGoogle, SiFacebook, SiTiktok, SiSnapchat, SiInstagram, SiX } from 'react-icons/si';

const platforms = [
  { name: 'WhatsApp', icon: SiWhatsapp },
  { name: 'Telegram', icon: SiTelegram },
  { name: 'Google', icon: SiGoogle },
  { name: 'Facebook', icon: SiFacebook },
  { name: 'TikTok', icon: SiTiktok },
  { name: 'Snapchat', icon: SiSnapchat },
  { name: 'Instagram', icon: SiInstagram },
  { name: 'X', icon: SiX },
];

const Marquee = () => {
  // Duplicate array for seamless infinite scrolling
  const items = [...platforms, ...platforms];

  return (
    <section className="py-10 border-y border-white/5 bg-white/[0.01] overflow-hidden">
      <div className="container mx-auto px-4 mb-6">
        <p className="text-center text-sm font-medium text-muted-foreground tracking-widest uppercase">
          Trusted for verification on top platforms
        </p>
      </div>
      
      <div className="relative w-full flex overflow-hidden">
        {/* Fading edges */}
        <div className="absolute left-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-r from-background to-transparent" />
        <div className="absolute right-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-l from-background to-transparent" />
        
        <div className="flex w-[200%] animate-marquee">
          {items.map((platform, i) => (
            <div 
              key={i} 
              className="flex-1 flex items-center justify-center gap-3 px-8 opacity-50 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
            >
              <platform.icon className="w-6 h-6 text-white" />
              <span className="text-lg font-semibold text-white tracking-tight">{platform.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Marquee;
