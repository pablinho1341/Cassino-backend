import React, { useEffect, useState, useRef } from 'react';

interface SlotCounterProps {
  value: number;
  label: string;
  prefix?: string;
}

const SlotCounter: React.FC<SlotCounterProps> = ({ value, label, prefix = '' }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const [trend, setTrend] = useState<'up' | 'down' | 'neutral'>('neutral');
  const frameRef = useRef<number>(0);

  useEffect(() => {
    // When value prop changes, start animation
    if (value === displayValue) return;

    const startValue = displayValue;
    const diff = value - startValue;
    const isIncrease = diff > 0;
    
    setTrend(isIncrease ? 'up' : 'down');
    
    // Animation Configuration
    const isCurrency = prefix === '$';
    let duration = 500;
    
    if (isCurrency) {
        if (isIncrease) {
            // Payout: Slower, dramatic count up. 
            // Scale duration with win size, capped at 2.5s
            duration = Math.min(2500, Math.max(1000, Math.abs(diff) * 10));
        } else {
            // Bet: Fast count down
            duration = 300;
        }
    } else {
        // Stats: Standard speed
        duration = 800;
    }
    
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing: EaseOutQuart for nice deceleration
      const ease = 1 - Math.pow(1 - progress, 4);
      
      const nextValue = Math.floor(startValue + (diff * ease));
      setDisplayValue(nextValue);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(value);
        // Reset trend after a moment to let the glow fade naturally
        setTimeout(() => setTrend('neutral'), 500);
      }
    };

    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [value, prefix]); // eslint-disable-line react-hooks/exhaustive-deps

  // Determine text style based on trend
  let textClass = "text-luxury-text";
  if (trend === 'up' && prefix === '$') {
      textClass = "text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.8)] scale-110";
  } else if (trend === 'down' && prefix === '$') {
      textClass = "text-luxury-textDim";
  } else if (prefix === '$') {
      textClass = "text-luxury-gold";
  }

  return (
    <div className="flex flex-col items-center p-3 glass-panel rounded-theme-sm border-t border-luxury-gold/30 transition-all duration-300 hover:bg-luxury-gold/5">
      <span className="text-xs uppercase tracking-widest text-luxury-gold mb-1 font-sans font-bold opacity-80">{label}</span>
      <div className="relative overflow-visible h-8 flex items-center justify-center min-w-[100px]">
        <span className={`text-xl font-display font-bold transition-all duration-200 ${textClass}`}>
          {prefix}{displayValue.toLocaleString()}
        </span>
      </div>
    </div>
  );
};

export default SlotCounter;