import { motion } from 'framer-motion';

export default function Scene3() {
  return (
    <motion.div
      className="w-full h-full flex items-center px-[10vw] relative"
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="w-1/2 space-y-8 z-10">
        <motion.div 
          className="text-accent text-[1.5vw] font-mono tracking-widest uppercase"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          01 // The Context
        </motion.div>
        
        <motion.h2
          className="text-[4.5vw] font-display font-bold leading-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1 }}
        >
          Import your<br/>
          <span className="text-gradient">LinkedIn archive.</span>
        </motion.h2>

        <motion.p
          className="text-[2vw] text-text-secondary font-light"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
        >
          Parsed locally. Zero data retention.<br/>
          Nothing leaves your browser.
        </motion.p>
      </div>

      {/* Visual representation of parsing */}
      <div className="w-1/2 h-full flex items-center justify-center relative">
        <motion.div 
          className="w-[30vw] h-[30vw] border border-white/10 rounded-full flex items-center justify-center relative"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.5, duration: 2, ease: "easeOut" }}
        >
          {/* Scanning rings */}
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="absolute border border-accent/30 rounded-full"
              style={{ width: `${i * 30}%`, height: `${i * 30}%` }}
              animate={{ 
                rotate: [0, 360],
                scale: [1, 1.05, 1]
              }}
              transition={{ 
                rotate: { duration: 10 + i * 5, repeat: Infinity, ease: "linear" },
                scale: { duration: 3 + i, repeat: Infinity, ease: "easeInOut" }
              }}
            />
          ))}

          {/* Center lock / local icon */}
          <motion.div 
            className="w-[10vw] h-[10vw] bg-bg-elevated rounded-2xl border border-accent/50 flex flex-col items-center justify-center shadow-[0_0_50px_rgba(139,92,246,0.2)]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.5, type: "spring" }}
          >
            <div className="text-accent text-[3vw] mb-2">🔒</div>
            <div className="text-accent-light text-[1vw] font-mono">LOCAL_ONLY</div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
