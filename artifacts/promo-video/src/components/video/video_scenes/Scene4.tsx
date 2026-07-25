import { motion } from 'framer-motion';

export default function Scene4() {
  const dimensions = [
    { name: 'Impact', weight: '0.25' },
    { name: 'Likelihood', weight: '0.20' },
    { name: 'Strategic Alignment', weight: '0.20' },
    { name: 'Effort', weight: '0.15' },
    { name: 'Urgency', weight: '0.15' },
    { name: 'Network Adv.', weight: '0.05' }
  ];

  return (
    <motion.div
      className="w-full h-full flex flex-col items-center justify-center relative px-[10vw]"
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div 
        className="text-accent text-[1.5vw] font-mono tracking-widest uppercase mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        02 // The Opportunity Graph
      </motion.div>

      <motion.h2
        className="text-[4vw] font-display font-bold mb-16 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 1 }}
      >
        Deterministic scoring across<br/>
        <span className="text-gradient">6 career dimensions.</span>
      </motion.h2>

      {/* Hexagon/Radar chart abstract representation */}
      <div className="flex gap-16 items-center w-full justify-center">
        
        {/* The dimensions list */}
        <div className="flex flex-col gap-4">
          {dimensions.map((dim, i) => (
            <motion.div 
              key={dim.name}
              className="flex items-center gap-4 bg-white/5 px-6 py-3 rounded-xl border border-white/10"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.5 + (i * 0.15), type: "spring", stiffness: 100 }}
            >
              <div className="w-12 text-accent-light font-mono font-bold">{dim.weight}</div>
              <div className="w-1 h-6 bg-accent/50 rounded-full" />
              <div className="text-[1.5vw] font-medium min-w-[200px]">{dim.name}</div>
            </motion.div>
          ))}
        </div>

        {/* The formula payoff */}
        <motion.div 
          className="bg-bg-elevated/80 border border-accent/30 p-10 rounded-3xl backdrop-blur-md relative overflow-hidden"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 3.5, duration: 1.2, ease: "easeOut" }}
        >
          <motion.div 
            className="absolute inset-0 bg-gradient-to-br from-accent/20 to-transparent opacity-50"
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <div className="text-text-secondary text-[1.2vw] font-mono mb-4 uppercase">Output</div>
          <div className="text-[3.5vw] font-display font-bold text-white mb-2">
            15-30
          </div>
          <div className="text-[2vw] text-accent-light">
            Ranked Career Moves
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
}
