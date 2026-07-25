import { motion } from 'framer-motion';

export default function Scene5() {
  const nodes = [
    { label: "Alex (Former VP at Stripe)", x: -150, y: -100 },
    { label: "Acme Corp Series B", x: 150, y: -120 },
    { label: "Sarah (Mutual Connection)", x: 0, y: 120 },
  ];

  return (
    <motion.div
      className="w-full h-full flex flex-col items-center justify-center relative"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: 50 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div 
        className="text-accent text-[1.5vw] font-mono tracking-widest uppercase mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        03 // Chief of Staff Reasoning
      </motion.div>

      <motion.h2
        className="text-[4vw] font-display font-bold text-center z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 1 }}
      >
        Strict specificity mandate.<br/>
        <span className="text-text-secondary">No generic advice.</span>
      </motion.h2>

      <div className="relative mt-20 w-[40vw] h-[30vw] flex items-center justify-center">
        
        {/* Core AI Brain */}
        <motion.div 
          className="absolute w-[12vw] h-[12vw] bg-accent/20 rounded-full border border-accent/50 flex items-center justify-center backdrop-blur-md z-20"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.5, type: "spring", bounce: 0.4 }}
        >
          <div className="w-1/2 h-1/2 bg-accent rounded-full animate-pulse blur-[10px]" />
          <div className="absolute text-white font-mono text-[1.2vw]">GPT-4o</div>
        </motion.div>

        {/* Real Network Nodes */}
        {nodes.map((node, i) => (
          <motion.div
            key={i}
            className="absolute bg-bg-elevated border border-white/20 px-6 py-4 rounded-full z-10 whitespace-nowrap"
            initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
            animate={{ opacity: 1, x: node.x, y: node.y, scale: 1 }}
            transition={{ delay: 2.5 + (i * 0.4), type: "spring", stiffness: 100 }}
          >
            <span className="text-[1.5vw] font-medium text-accent-light">{node.label}</span>
          </motion.div>
        ))}

        {/* Connecting Lines */}
        {nodes.map((node, i) => (
          <motion.svg
            key={`line-${i}`}
            className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3 + (i * 0.4), duration: 0.5 }}
          >
            <line 
              x1="50%" 
              y1="50%" 
              x2={`calc(50% + ${node.x}px)`} 
              y2={`calc(50% + ${node.y}px)`}
              stroke="rgba(139,92,246,0.5)" 
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </motion.svg>
        ))}
      </div>
    </motion.div>
  );
}
