import React from 'react';
import { Track, WinType, SlotSymbol } from '../types';
import SlotReel from './SlotReel';
import { SLOT_SYMBOLS } from '../constants';

interface JukeboxVisualProps {
  isPlaying: boolean;
  track: Track | null;
  isSpinning: boolean;
  lastWinType: WinType | null;
  reels: [SlotSymbol, SlotSymbol, SlotSymbol] | null;
  message: string;
  onSpin?: () => void;
}

const JukeboxVisual: React.FC<JukeboxVisualProps> = ({ isPlaying, track, isSpinning, lastWinType, reels, message, onSpin }) => {
  const currentReels = reels || [SLOT_SYMBOLS[0], SLOT_SYMBOLS[1], SLOT_SYMBOLS[2]];
  const [isPulling, setIsPulling] = React.useState(false);

  React.useEffect(() => {
    if (isSpinning) {
      setIsPulling(true);
      const timer = setTimeout(() => setIsPulling(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [isSpinning]);

  // VFD Text Color Logic - using classes that might be variable controlled if needed, but standard tailwind colors for status are fine
  let textColor = "text-luxury-gold";
  if (lastWinType === 'LOSS' && !isSpinning) textColor = "text-red-500";
  if (lastWinType === 'JACKPOT') textColor = "text-purple-400";
  if (lastWinType === 'BIG_WIN') textColor = "text-green-400";

  return (
    <div className="w-full max-w-xl mx-auto my-4 flex flex-col items-center">
      
      {/* Dynamic Housing */}
      <div className="bg-luxury-black border-2 border-luxury-gold/20 w-full shadow-theme relative transition-all duration-500">
         
         {/* Lever - Mobile Hidden for layout, but visible on MD+ */}
         <div 
           className="absolute -right-8 md:-right-12 top-20 h-40 w-12 cursor-pointer group z-30"
           onClick={() => !isSpinning && onSpin?.()}
         >
            {/* Base Socket */}
            <div className="absolute bottom-0 right-0 w-8 h-10 bg-gradient-to-r from-luxury-panel to-black border border-luxury-gold/30 rounded-l-full shadow-lg"></div>
            
            {/* The Arm */}
            <div 
              className={`absolute bottom-4 right-2 w-3 bg-gradient-to-b from-luxury-gold/80 to-luxury-goldDim border-x border-luxury-gold/20 origin-bottom transition-all duration-500 ease-in-out ${isPulling ? 'rotate-[160deg]' : 'rotate-0'}`}
              style={{ 
                height: '120px',
                borderRadius: '4px 4px 0 0',
                boxShadow: isPulling ? '0 0 15px rgba(var(--color-accent-rgb), 0.4)' : 'none'
              }}
            >
               {/* The Ball */}
               <div className={`absolute -top-8 -left-2.5 w-8 h-8 rounded-full bg-gradient-to-tr from-luxury-red to-luxury-redDark border-2 border-luxury-gold/40 shadow-xl group-hover:scale-110 transition-transform ${isPulling ? 'scale-90' : 'scale-100'}`}>
                  <div className="absolute top-1 left-1.5 w-2 h-2 bg-white/20 rounded-full"></div>
               </div>
            </div>
         </div>

         {/* Top Bezel / Header */}
         <div className="bg-luxury-panel border-b border-luxury-gold/10 p-2 flex justify-between items-center">
             <div className="flex gap-1">
                 <div className="w-1.5 h-1.5 rounded-full bg-luxury-textDim/30"></div>
                 <div className="w-1.5 h-1.5 rounded-full bg-luxury-textDim/30"></div>
             </div>
         </div>

         {/* Main Panel Content */}
         <div className="p-6 md:p-8 bg-black/40 relative">
            
            {/* Reel Bezel (Inset) */}
            <div className="bg-black border-2 border-luxury-gold/30 shadow-[inset_0_2px_8px_rgba(0,0,0,1)] p-1 mb-6 transition-colors duration-500">
                <div className="flex justify-center gap-[2px] bg-[#050505]">
                    <SlotReel 
                      targetSymbol={currentReels[0]} 
                      isSpinning={isSpinning} 
                      stopDelay={1000}
                    />
                    <div className="w-[1px] bg-luxury-gold/20"></div>
                    <SlotReel 
                      targetSymbol={currentReels[1]} 
                      isSpinning={isSpinning} 
                      stopDelay={1500} 
                    />
                    <div className="w-[1px] bg-luxury-gold/20"></div>
                    <SlotReel 
                      targetSymbol={currentReels[2]} 
                      isSpinning={isSpinning} 
                      stopDelay={2000} 
                    />
                </div>
            </div>

            {/* VFD Display Area */}
            <div className="bg-black border border-luxury-gold/20 h-16 flex items-center justify-center px-4 relative overflow-hidden shadow-[inset_0_0_10px_rgba(0,0,0,0.8)]">
                {/* Mesh/Grid Pattern Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] z-10 pointer-events-none bg-[length:100%_2px,2px_100%]"></div>
                
                {/* The Message */}
                <div className={`relative z-20 font-mono text-sm md:text-lg text-center tracking-widest uppercase leading-tight ${textColor} ${isSpinning ? 'animate-pulse' : ''} drop-shadow-glow`}>
                    {message}
                </div>
            </div>

            {/* Bottom Tech Details */}
            <div className="mt-4 border-t border-luxury-gold/10 pt-2 flex justify-between text-[9px] font-mono text-luxury-textDim uppercase">
                <span>{track?.title || "NO_MEDIA"}</span>
                <span>{track?.duration || "--:--"}</span>
            </div>
         </div>

         {/* Decorative Industrial Screws */}
         <div className="absolute top-2 left-2 w-2 h-2 rounded-full border border-luxury-gold/30 bg-black flex items-center justify-center">
             <div className="w-1 h-[1px] bg-luxury-textDim/50 rotate-45"></div>
         </div>
         <div className="absolute top-2 right-2 w-2 h-2 rounded-full border border-luxury-gold/30 bg-black flex items-center justify-center">
             <div className="w-1 h-[1px] bg-luxury-textDim/50 rotate-45"></div>
         </div>
         <div className="absolute bottom-2 left-2 w-2 h-2 rounded-full border border-luxury-gold/30 bg-black flex items-center justify-center">
             <div className="w-1 h-[1px] bg-luxury-textDim/50 rotate-45"></div>
         </div>
         <div className="absolute bottom-2 right-2 w-2 h-2 rounded-full border border-luxury-gold/30 bg-black flex items-center justify-center">
             <div className="w-1 h-[1px] bg-luxury-textDim/50 rotate-45"></div>
         </div>
      </div>
    </div>
  );
};

export default JukeboxVisual;