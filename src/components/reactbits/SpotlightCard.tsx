import React, { useRef, useState, useEffect } from 'react';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  borderGlowColor?: string;
  as?: 'div' | 'button';
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  title?: string;
  type?: 'button' | 'submit' | 'reset';
  style?: React.CSSProperties;
  'aria-label'?: string;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(245, 158, 11, 0.14)',
  borderGlowColor = 'rgba(255, 255, 255, 0.18)',
  as = 'div',
  onClick,
  title,
  type = 'button',
  style,
  'aria-label': ariaLabel
}) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState<number>(0);
  const [canTrackPointer, setCanTrackPointer] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCanTrackPointer(finePointer && !reducedMotion);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canTrackPointer || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleMouseEnter = () => {
    if (canTrackPointer) setOpacity(1);
  };

  const handleMouseLeave = () => {
    setOpacity(0);
  };

  const commonProps = {
    onMouseMove: handleMouseMove,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onClick,
    title,
    'aria-label': ariaLabel,
    style,
    className: `relative overflow-hidden transition-[border-color,transform,background-color,box-shadow] duration-200 ${className}`
  };

  const overlay = (
    <>
      {/* Soft Radial Surface Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(420px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 65%)`
        }}
      />
      {/* Hairline Luminescent Border Highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: opacity * 0.85,
          padding: '1px',
          background: `radial-gradient(260px circle at ${position.x}px ${position.y}px, ${borderGlowColor}, transparent 60%)`,
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude'
        }}
      />
    </>
  );

  if (as === 'button') {
    return (
      <button
        ref={el => {
          containerRef.current = el;
        }}
        type={type}
        {...commonProps}
      >
        {overlay}
        <div className="relative z-10 w-full h-full">{children}</div>
      </button>
    );
  }

  return (
    <div
      ref={el => {
        containerRef.current = el;
      }}
      {...commonProps}
    >
      {overlay}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
};
