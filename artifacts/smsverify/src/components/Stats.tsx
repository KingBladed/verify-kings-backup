import React, { useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

interface StatCounterProps {
  end: number;
  suffix?: string;
  duration?: number;
  label: string;
}

const StatCounter = ({ end, suffix = '', duration = 2, label }: StatCounterProps) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (!isInView) return;
    
    let startTime: number | undefined;
    const animate = (time: number) => {
      if (!startTime) startTime = time;
      const progress = Math.min((time - startTime) / (duration * 1000), 1);
      // easeOutExpo
      const easeOut = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(easeOut * end));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isInView, end, duration]);

  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-2 font-mono">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-sm md:text-base text-primary tracking-wider uppercase font-medium">
        {label}
      </div>
    </div>
  );
};

const Stats = () => {
  return (
    <section className="py-20 relative">
      <div className="absolute inset-0 bg-primary/5"></div>
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
          <StatCounter end={50} suffix="K+" label="Active Users" />
          <StatCounter end={1} suffix="M+" label="OTPs Delivered" />
          <StatCounter end={100} suffix="+" label="Countries" />
          <StatCounter end={24} suffix="/7" label="Support" />
        </div>
      </div>
    </section>
  );
};

export default Stats;
