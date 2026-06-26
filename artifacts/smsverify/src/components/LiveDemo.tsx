import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Smartphone, RefreshCcw, Check, Loader2 } from 'lucide-react';
import { SiWhatsapp, SiTelegram, SiGoogle, SiTiktok } from 'react-icons/si';

const platforms = [
  { id: 'whatsapp', name: 'WhatsApp', icon: SiWhatsapp, color: '#25D366' },
  { id: 'telegram', name: 'Telegram', icon: SiTelegram, color: '#0088cc' },
  { id: 'google', name: 'Google', icon: SiGoogle, color: '#DB4437' },
  { id: 'tiktok', name: 'TikTok', icon: SiTiktok, color: '#ff0050' },
];

const countries = [
  { id: 'ng', name: 'Nigeria (+234)', flag: '🇳🇬', prefix: '+234' },
  { id: 'us', name: 'United States (+1)', flag: '🇺🇸', prefix: '+1' },
  { id: 'uk', name: 'United Kingdom (+44)', flag: '🇬🇧', prefix: '+44' },
  { id: 'in', name: 'India (+91)', flag: '🇮🇳', prefix: '+91' },
];

const generateFakeNumber = (prefix: string) => {
  const digits = Math.floor(100000000 + Math.random() * 900000000);
  return `${prefix} ${digits.toString().match(/.{1,3}/g)?.join('-')}`;
};

const generateFakeCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const LiveDemo = () => {
  const [selectedPlatform, setSelectedPlatform] = useState(platforms[0]);
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [status, setStatus] = useState('idle'); // idle, loading, active, received
  const [number, setNumber] = useState('');
  const [code, setCode] = useState('');

  const handleGetNumber = () => {
    setStatus('loading');
    setTimeout(() => {
      setNumber(generateFakeNumber(selectedCountry.prefix));
      setStatus('active');
      
      // Simulate receiving OTP after 3 seconds
      setTimeout(() => {
        setCode(generateFakeCode());
        setStatus('received');
      }, 3000);
    }, 1500);
  };

  const handleReset = () => {
    setStatus('idle');
    setNumber('');
    setCode('');
  };

  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/3 h-[500px] bg-secondary/10 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="max-w-xl"
          >
            <div className="inline-block px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-sm font-medium mb-6">
              Interactive Demo
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">See how fast it <span className="text-secondary">really is.</span></h2>
            <p className="text-lg text-muted-foreground mb-8">
              Select a platform and country below to simulate our real-time OTP delivery process. No refreshing required.
            </p>
            
            <ul className="space-y-4 mb-8">
              {[
                'Instant number assignment',
                'Webhooks for immediate SMS delivery',
                'Clean, unbanned virtual numbers',
                'Auto-refund if no code received'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-white">
                  <Check className="w-5 h-5 text-secondary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card p-6 md:p-8 rounded-2xl shadow-2xl border-white/10"
          >
            {status === 'idle' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-3">Select Platform</label>
                  <div className="grid grid-cols-2 gap-3">
                    {platforms.map(p => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPlatform(p)}
                        className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                          selectedPlatform.id === p.id 
                            ? 'bg-primary/10 border-primary text-white' 
                            : 'bg-background/50 border-white/10 text-muted-foreground hover:border-white/30'
                        }`}
                      >
                        <p.icon className="w-5 h-5" style={{ color: selectedPlatform.id === p.id ? p.color : undefined }} />
                        <span className="font-medium text-sm">{p.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-3">Select Country</label>
                  <div className="grid grid-cols-2 gap-3">
                    {countries.map(c => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedCountry(c)}
                        className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                          selectedCountry.id === c.id 
                            ? 'bg-secondary/10 border-secondary text-white' 
                            : 'bg-background/50 border-white/10 text-muted-foreground hover:border-white/30'
                        }`}
                      >
                        <span className="text-lg">{c.flag}</span>
                        <span className="font-medium text-sm truncate">{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={handleGetNumber}
                  className="w-full py-4 rounded-xl bg-primary text-background font-bold text-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-5 h-5" />
                  Generate Number
                </button>
              </div>
            )}

            {status === 'loading' && (
              <div className="py-20 flex flex-col items-center justify-center text-center h-[350px]">
                <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Connecting to Carrier...</h3>
                <p className="text-muted-foreground">Assigning a clean number in {selectedCountry.name}</p>
              </div>
            )}

            {(status === 'active' || status === 'received') && (
              <div className="space-y-6 animate-in fade-in zoom-in duration-500">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <selectedPlatform.icon className="w-8 h-8" style={{ color: selectedPlatform.color }} />
                    <div>
                      <h3 className="font-bold text-white">{selectedPlatform.name}</h3>
                      <p className="text-xs text-muted-foreground">{selectedCountry.flag} {selectedCountry.name}</p>
                    </div>
                  </div>
                  <button onClick={handleReset} className="p-2 text-muted-foreground hover:text-white transition-colors">
                    <RefreshCcw className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-[#050505] border border-white/10 rounded-xl p-6 text-center">
                  <p className="text-sm text-muted-foreground mb-2">Your Virtual Number</p>
                  <div className="text-3xl font-mono text-white font-bold tracking-wider mb-2">
                    {number}
                  </div>
                  <p className="text-xs text-secondary flex items-center justify-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" /> Number active and waiting
                  </p>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 text-center relative overflow-hidden">
                  <p className="text-sm text-muted-foreground mb-3">SMS Verification Code</p>
                  
                  {status === 'active' ? (
                    <div className="flex flex-col items-center">
                      <Loader2 className="w-6 h-6 text-primary animate-spin mb-2" />
                      <p className="text-sm text-primary font-medium">Waiting for SMS...</p>
                    </div>
                  ) : (
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-5xl font-mono text-primary font-bold tracking-widest"
                    >
                      {code}
                    </motion.div>
                  )}
                  
                  {/* Sweep effect on receive */}
                  {status === 'received' && (
                    <motion.div 
                      initial={{ left: '-100%' }}
                      animate={{ left: '200%' }}
                      transition={{ duration: 1 }}
                      className="absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
                    />
                  )}
                </div>

                {status === 'received' && (
                  <button 
                    onClick={handleReset}
                    className="w-full py-3 rounded-lg border border-white/10 text-white font-medium hover:bg-white/5 transition-colors"
                  >
                    Try Another Service
                  </button>
                )}
              </div>
            )}
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default LiveDemo;
