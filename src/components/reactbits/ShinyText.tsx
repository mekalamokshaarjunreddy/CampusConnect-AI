import React from 'react';

interface ShinyTextProps {
  text: string;
  className?: string;
  variant?: 'platinum' | 'gold';
}

export const ShinyText: React.FC<ShinyTextProps> = ({
  text,
  className = '',
  variant = 'platinum'
}) => {
  return (
    <span
      className={`${variant === 'gold' ? 'rb-shiny-text-gold' : 'rb-shiny-text'} ${className}`}
    >
      {text}
    </span>
  );
};
