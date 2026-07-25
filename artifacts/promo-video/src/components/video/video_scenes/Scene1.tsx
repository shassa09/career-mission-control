import { motion } from 'framer-motion';

export default function Scene1() {
  return (
    <motion.div
      className="w-full h-full flex flex-col items-center justify-center relative"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="max-w-4xl text-center space-y-12">
        <motion.p
          className="text-[3vw] text-text-secondary font-display font-medium tracking-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 1 }}
        >
          Most career decisions are made based on gut feeling.
        </motion.p>
        
        <motion.h1
          className="text-[5vw] leading-[1.1] font-display font-bold text-gradient"
          initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 3.5, duration: 1.5, ease: "easeOut" }}
        >
          Operating with<br />insufficient intelligence.
        </motion.h1>
      </div>

      <motion.div 
        className="absolute bottom-[10vh] w-[1px] h-[10vh] bg-accent/50"
        initial={{ scaleY: 0, originY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ delay: 6, duration: 1 }}
      />
    </motion.div>
  );
}
