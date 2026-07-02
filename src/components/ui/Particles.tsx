import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

interface ParticlesProps {
  count?: number;
}

export default function Particles({ count = 30 }: ParticlesProps) {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    // Only run on client
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (windowSize.width === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => {
        // Randomize initial positions and animations
        const startX = Math.random() * windowSize.width;
        const startY = Math.random() * windowSize.height;
        const duration = 15 + Math.random() * 20; // 15-35s
        const delay = Math.random() * -20; // Random negative delay so it starts mid-animation
        
        return (
          <motion.div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-cyan-500/30"
            initial={{
              x: startX,
              y: startY,
              opacity: Math.random() * 0.5 + 0.1,
            }}
            animate={{
              y: [startY, startY - 100 - Math.random() * 200],
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration,
              repeat: Infinity,
              ease: "linear",
              delay,
            }}
            style={{
              boxShadow: "0 0 10px 2px rgba(6, 182, 212, 0.2)",
            }}
          />
        );
      })}
    </div>
  );
}
