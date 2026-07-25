import { motion } from 'framer-motion';

export default function Scene2() {
  return (
    <motion.div
      className="w-full h-full flex flex-col items-center justify-center relative"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -50 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div 
        className="absolute w-full h-[1px] bg-accent/20 top-1/2 -translate-y-1/2"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      />

      <div className="z-10 text-center flex flex-col items-center bg-bg-base/40 backdrop-blur-sm px-16 py-12 rounded-3xl border border-white/5">
        <motion.div
          className="mb-6 w-16 h-16 rounded-2xl bg-accent/20 border border-accent/50 flex items-center justify-center"
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 20 }}
        >
          <div className="w-6 h-6 rounded-full bg-accent animate-pulse" />
        </motion.div>

        <motion.h1
          className="text-[6vw] font-display font-bold tracking-tighter text-white"
          initial={{ opacity: 0, y: 20, clipPath: 'inset(100% 0 0 0)' }}
          animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0)' }}
          transition={{ delay: 1, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          Career Mission Control
        </motion.h1>

        <motion.p
          className="mt-6 text-[2vw] text-accent-light font-body font-light tracking-wide uppercase"
          initial={{ opacity: 0, letterSpacing: '0.2em' }}
          animate={{ opacity: 1, letterSpacing: '0.05em' }}
          transition={{ delay: 2.2, duration: 1.5 }}
        >
          Your AI Chief of Staff
        </motion.p>
      </div>
    </motion.div>
  );
}
