import { motion } from 'framer-motion';

export default function Scene7() {
  return (
    <motion.div
      className="w-full h-full flex flex-col items-center justify-center relative px-[10vw]"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div 
        className="text-accent text-[1.5vw] font-mono tracking-widest uppercase mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        05 // The Opportunity Brief
      </motion.div>

      <motion.h2
        className="text-[4.5vw] font-display font-bold text-center mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 1 }}
      >
        Specific to you.<br/>
        <span className="text-gradient">Actionable today.</span>
      </motion.h2>

      <div className="flex gap-8 w-full max-w-[80vw]">
        {/* Document / Plan mockup */}
        <motion.div 
          className="flex-1 bg-bg-elevated/80 border border-white/10 rounded-2xl p-8 backdrop-blur-md"
          initial={{ opacity: 0, y: 50, rotateX: 20 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 1.5, type: "spring", bounce: 0.2 }}
        >
          <div className="w-16 h-16 rounded-xl bg-accent/20 flex items-center justify-center mb-6">
            <span className="text-[2vw]">📅</span>
          </div>
          <h3 className="text-[2vw] font-bold mb-4">30-Day Execution Plan</h3>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4 items-center">
                <div className="w-6 h-6 rounded-full border border-accent/50" />
                <div className="h-3 bg-white/10 rounded w-full" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Probability / Stats */}
        <motion.div 
          className="flex-[0.6] bg-bg-elevated/80 border border-accent/30 rounded-2xl p-8 backdrop-blur-md flex flex-col justify-center items-center"
          initial={{ opacity: 0, y: 50, rotateX: 20 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 1.8, type: "spring", bounce: 0.2 }}
        >
          <div className="text-text-secondary text-[1.2vw] font-mono mb-2">Probability of Success</div>
          <div className="text-[5vw] font-display font-bold text-accent-light">87%</div>
          <div className="w-full h-2 bg-white/10 rounded-full mt-4 overflow-hidden">
            <motion.div 
              className="h-full bg-accent"
              initial={{ width: 0 }}
              animate={{ width: '87%' }}
              transition={{ delay: 2.5, duration: 1.5, ease: "easeOut" }}
            />
          </div>
        </motion.div>

        {/* Outreach Draft */}
        <motion.div 
          className="flex-1 bg-bg-elevated/80 border border-white/10 rounded-2xl p-8 backdrop-blur-md"
          initial={{ opacity: 0, y: 50, rotateX: 20 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 2.1, type: "spring", bounce: 0.2 }}
        >
          <div className="w-16 h-16 rounded-xl bg-accent/20 flex items-center justify-center mb-6">
            <span className="text-[2vw]">✉️</span>
          </div>
          <h3 className="text-[2vw] font-bold mb-4">Personalized Outreach</h3>
          <div className="space-y-3">
            <div className="h-3 bg-white/20 rounded w-1/3 mb-6" />
            <div className="h-3 bg-white/10 rounded w-full" />
            <div className="h-3 bg-white/10 rounded w-full" />
            <div className="h-3 bg-white/10 rounded w-4/5" />
          </div>
        </motion.div>
      </div>

    </motion.div>
  );
}
