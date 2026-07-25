import { motion } from 'framer-motion';

export default function Scene8() {
  return (
    <motion.div
      className="w-full h-full flex flex-col items-center justify-center relative"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        className="mb-8 w-24 h-24 rounded-3xl bg-accent/20 border-2 border-accent/50 flex items-center justify-center shadow-[0_0_80px_rgba(139,92,246,0.3)]"
        initial={{ scale: 0, rotate: 45 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 20 }}
      >
        <div className="w-10 h-10 rounded-full bg-accent animate-pulse" />
      </motion.div>

      <motion.h1
        className="text-[6vw] font-display font-bold tracking-tighter text-white mb-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 1.2 }}
      >
        Career Mission Control
      </motion.h1>

      <motion.p
        className="text-[2vw] text-accent-light font-body font-light tracking-widest uppercase mb-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
      >
        Your AI Chief of Staff
      </motion.p>

      <motion.div
        className="px-6 py-3 rounded-full border border-white/20 bg-white/5 backdrop-blur-sm flex items-center gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 3, duration: 1 }}
      >
        <span className="text-text-secondary text-[1.2vw] uppercase tracking-widest font-mono">Built with</span>
        <span className="text-white font-bold text-[1.5vw]">You.com</span>
      </motion.div>
    </motion.div>
  );
}
