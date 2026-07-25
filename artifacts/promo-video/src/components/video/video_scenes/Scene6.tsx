import { motion } from 'framer-motion';

export default function Scene6() {
  const steps = [
    { label: "Plan", desc: "Agent formulates strategy" },
    { label: "Search", desc: "You.com fetches live intel" },
    { label: "Refine", desc: "AI grounds the opportunity" }
  ];

  return (
    <motion.div
      className="w-full h-full flex items-center justify-between px-[10vw] relative"
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="w-1/2 space-y-8 z-10">
        <motion.div 
          className="text-accent text-[1.5vw] font-mono tracking-widest uppercase"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          04 // Live Intelligence
        </motion.div>
        
        <motion.h2
          className="text-[4.5vw] font-display font-bold leading-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1 }}
        >
          Powered by<br/>
          <span className="text-gradient">You.com Research.</span>
        </motion.h2>

        <motion.div
          className="w-full h-[1px] bg-gradient-to-r from-accent/50 to-transparent"
          initial={{ scaleX: 0, originX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
        />

        <div className="space-y-6 mt-8">
          {steps.map((step, i) => (
            <motion.div
              key={step.label}
              className="flex items-center gap-6"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 2 + (i * 0.5), duration: 0.8 }}
            >
              <div className="w-16 h-16 rounded-full bg-white/5 border border-accent/30 flex items-center justify-center text-accent-light font-mono text-[1.5vw]">
                {i + 1}
              </div>
              <div>
                <div className="text-[2vw] font-bold text-white">{step.label}</div>
                <div className="text-[1.2vw] text-text-secondary">{step.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="w-1/2 h-full flex items-center justify-center relative">
        <motion.div 
          className="relative w-[30vw] h-[30vw]"
          initial={{ opacity: 0, scale: 0.8, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 1.5, duration: 2, ease: "easeOut" }}
        >
          {/* Web / Search visual abstract */}
          <div className="absolute inset-0 rounded-full border border-accent/20 border-dashed animate-[spin_20s_linear_infinite]" />
          <div className="absolute inset-[10%] rounded-full border border-accent/40 animate-[spin_15s_linear_infinite_reverse]" />
          
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div 
              className="w-32 h-32 bg-accent/20 rounded-full flex items-center justify-center backdrop-blur-xl border border-accent"
              animate={{ 
                boxShadow: ['0 0 0px rgba(139,92,246,0)', '0 0 50px rgba(139,92,246,0.5)', '0 0 0px rgba(139,92,246,0)'] 
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="font-display font-bold text-[2.5vw] text-white">YOU</span>
            </motion.div>
          </div>
          
          {/* Scanning line */}
          <motion.div 
            className="absolute left-0 right-0 h-[2px] bg-accent blur-[1px]"
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}
