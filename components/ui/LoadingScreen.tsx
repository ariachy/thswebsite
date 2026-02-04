'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-brand-primary">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center"
      >
        {/* Y Trademark Logo */}
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [1, 0.8, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative w-24 h-24 md:w-32 md:h-32"
        >
          <Image
            src="/images/brand/icons/loading.png"
            alt="Loading..."
            fill
            className="object-contain"
            priority
          />
        </motion.div>

        {/* Loading dots */}
        <div className="flex items-center gap-2 mt-8">
          {[0, 1, 2].map((index) => (
            <motion.div
              key={index}
              animate={{
                y: [0, -8, 0],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: index * 0.15,
                ease: 'easeInOut',
              }}
              className="w-2 h-2 bg-brand-accent rounded-full"
            />
          ))}
        </div>

        {/* Optional loading text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 text-white/60 text-sm"
        >
          Loading happiness...
        </motion.p>
      </motion.div>
    </div>
  );
}
