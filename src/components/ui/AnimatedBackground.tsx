import { motion } from "motion/react";
import { useEffect, useState } from "react";

export default function AnimatedBackground() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-slate-50 dark:bg-[#030712] transition-colors duration-500">
      {/* Noise Texture */}
      <div 
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.08] mix-blend-overlay z-10"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Animated Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      {/* Aurora / Mesh Gradients */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
          rotate: [0, 90, 0]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -top-[20%] -left-[10%] w-[70vw] h-[70vw] rounded-full bg-cyan-400/20 dark:bg-cyan-600/20 blur-[120px] mix-blend-screen"
      />
      <motion.div
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.2, 0.4, 0.2],
          rotate: [0, -90, 0]
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute top-[20%] -right-[20%] w-[60vw] h-[60vw] rounded-full bg-blue-400/20 dark:bg-blue-600/20 blur-[120px] mix-blend-screen"
      />
      
      {/* Moving Blue Light Blobs */}
      <motion.div
        animate={{
          x: [0, 100, 0],
          y: [0, 50, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-10%] left-[20%] w-[40vw] h-[40vw] rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 blur-[100px]"
      />

      {/* Interactive Mouse Glow */}
      <motion.div
        animate={{
          x: mousePosition.x - 200,
          y: mousePosition.y - 200,
        }}
        transition={{ type: "spring", damping: 40, stiffness: 200, mass: 0.5 }}
        className="absolute w-[400px] h-[400px] rounded-full bg-cyan-400/10 dark:bg-cyan-400/15 blur-[80px] pointer-events-none z-20"
      />
      
      {/* Cybersecurity Neural Network Lines (Abstract Representation) */}
      <div className="absolute inset-0 opacity-20 dark:opacity-30 mask-image:linear-gradient(to_bottom,transparent,black,transparent)">
         <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
               <pattern id="neural-pattern" width="100" height="100" patternUnits="userSpaceOnUse">
                  <path d="M0 100 L50 50 L100 100 M50 50 L50 0 M0 0 L50 50 L100 0" stroke="currentColor" strokeWidth="0.5" className="text-cyan-500/20" fill="none" />
                  <circle cx="50" cy="50" r="2" className="fill-cyan-500/40" />
               </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#neural-pattern)" />
         </svg>
      </div>
    </div>
  );
}
