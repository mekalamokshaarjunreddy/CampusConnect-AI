import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  stepDelay?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
}

export const BlurText: React.FC<BlurTextProps> = ({
  text,
  className = '',
  delay = 0,
  stepDelay = 0.04,
  as = 'p'
}) => {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(' ');
  const Component = as;

  if (prefersReducedMotion) {
    return <Component className={className}>{text}</Component>;
  }

  return (
    <Component className={`inline-flex flex-wrap gap-x-[0.28em] ${className}`}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, y: 6, filter: 'blur(7px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{
            duration: 0.34,
            delay: delay + index * stepDelay,
            ease: [0.22, 1, 0.36, 1]
          }}
          className="inline-block will-change-[transform,opacity,filter]"
        >
          {word}
        </motion.span>
      ))}
    </Component>
  );
};
