import React, { useEffect, useState } from 'react';
import { SlotSymbol } from '../types';
import { SLOT_SYMBOLS } from '../constants';

interface SlotReelProps {
  targetSymbol: SlotSymbol | null;
  isSpinning: boolean;
  stopDelay: number;
}

const SlotReel: React.FC<SlotReelProps> = ({ targetSymbol, isSpinning, stopDelay }) => {
  const [currentSymbol, setCurrentSymbol] = useState<SlotSymbol>(SLOT_SYMBOLS[0]);
  const [internalSpinning, setInternalSpinning] = useState(false);

  useEffect(() => {
    if (isSpinning) {
      setInternalSpinning(true);
      const interval = setInterval(() => {
        const randomSym = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
        setCurrentSymbol(randomSym);
      }, 50);

      const timeout = setTimeout(() => {
        clearInterval(interval);
        if (targetSymbol) {
          setCurrentSymbol(targetSymbol);
        }
        setInternalSpinning(false);
      }, stopDelay);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
  }, [isSpinning, stopDelay, targetSymbol]);

  // Adjust symbol colors for Sapphire theme if needed, though emojis are standard.
  // The container background uses a slight tint.
  
  return (
    <div className="w-full h-32 md:h-40 bg-black overflow-hidden flex items-center justify-center relative">
      {/* Top/Bottom Vignette for depth */}
      <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-black to-transparent z-10 pointer-events-none"></div>
      <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none"></div>

      <div className={`transform transition-transform duration-100 ${internalSpinning ? 'blur-[1px] translate-y-1' : ''}`}>
        <span className={`text-4xl md:text-5xl font-bold ${currentSymbol.color} opacity-90 drop-shadow-md`}>
          {currentSymbol.char}
        </span>
      </div>
      
      {/* Scanline Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.1)_50%,transparent_50%)] bg-[length:100%_4px] pointer-events-none z-20"></div>
    </div>
  );
};

export default SlotReel;