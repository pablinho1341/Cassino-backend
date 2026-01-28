import React from 'react';
import { Play, Pause, SkipForward, SkipBack, Zap } from 'lucide-react';

interface ControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onBet: () => void;
  disabled: boolean;
  currentBet: number;
  onBetChange: (amount: number) => void;
  balance: number;
}

const BET_AMOUNTS = [50, 100, 250, 500, 1000];

const Controls: React.FC<ControlsProps> = ({ 
  isPlaying, 
  onPlayPause, 
  onNext, 
  onPrev, 
  onBet, 
  disabled,
  currentBet,
  onBetChange,
  balance
}) => {
  return (
    <div className="w-full max-w-2xl mx-auto glass-panel p-6 rounded-theme flex flex-col items-center space-y-6 relative overflow-hidden border-t border-luxury-gold/20 shadow-theme">
      
      {/* Shine overlay */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-luxury-gold to-transparent opacity-50"></div>
      
      {/* Bet Selectors */}
      <div className="w-full flex flex-col items-center space-y-3">
        <span className="text-xs uppercase tracking-[0.2em] text-luxury-gold/70 font-sans font-bold">Select Wager</span>
        <div className="flex flex-wrap justify-center gap-2 md:gap-4 w-full">
            {BET_AMOUNTS.map((amount) => (
                <button
                    key={amount}
                    onClick={() => onBetChange(amount)}
                    disabled={disabled || balance < amount}
                    className={`
                        relative px-3 py-2 md:px-4 md:py-2 rounded-theme-btn font-display font-bold text-sm md:text-base transition-all duration-200
                        ${currentBet === amount 
                            ? 'bg-luxury-gold text-luxury-black shadow-[0_0_15px_var(--color-accent)]' 
                            : 'bg-black/40 text-luxury-gold border border-luxury-gold/30 hover:bg-luxury-gold/10'
                        }
                        disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none
                    `}
                >
                    ${amount}
                </button>
            ))}
        </div>
      </div>

      <div className="w-full h-[1px] bg-luxury-textDim/10"></div>

      <div className="flex items-center justify-between w-full px-4 md:px-12 gap-8">
        
        {/* Previous */}
        <button 
          onClick={onPrev}
          disabled={disabled}
          className="group p-4 rounded-theme-btn border border-luxury-textDim/20 hover:border-luxury-gold/50 transition-all duration-300 hover:bg-white/5 active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
        >
          <SkipBack className="w-6 h-6 text-luxury-textDim group-hover:text-luxury-gold" />
        </button>

        {/* Play / Pause - Center Stage */}
        <button 
          onClick={onPlayPause}
          disabled={disabled}
          className="relative group p-6 md:p-8 rounded-theme-btn bg-gradient-to-b from-luxury-black to-neutral-900 border-2 border-luxury-gold shadow-[0_0_15px_rgba(var(--color-accent-rgb),0.3)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_25px_rgba(var(--color-accent-rgb),0.6)] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
        >
          <div className="absolute inset-0 rounded-theme-btn bg-luxury-gold/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          {isPlaying ? (
            <Pause className="w-8 h-8 text-luxury-gold fill-luxury-gold" />
          ) : (
            <Play className="w-8 h-8 text-luxury-gold fill-luxury-gold ml-1" />
          )}
        </button>

        {/* Next */}
        <button 
          onClick={onNext}
          disabled={disabled}
          className="group p-4 rounded-theme-btn border border-luxury-textDim/20 hover:border-luxury-gold/50 transition-all duration-300 hover:bg-white/5 active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
        >
          <SkipForward className="w-6 h-6 text-luxury-textDim group-hover:text-luxury-gold" />
        </button>
      </div>

      <div className="w-full flex items-center justify-center pt-2">
         {/* VIP Spin Button - The "Call to Action" */}
         <button
            onClick={onBet}
            disabled={disabled || balance < currentBet}
            className={`
                relative px-12 py-4 w-full md:w-auto rounded-theme-btn overflow-hidden group shadow-lg transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:grayscale
                bg-gradient-to-r from-luxury-red to-luxury-redDark hover:shadow-[0_0_30px_rgba(var(--color-action),0.6)]
                border-b-4 border-black/30 disabled:cursor-not-allowed disabled:pointer-events-none
            `}
         >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:animate-shimmer"></div>
            
            <div className="relative flex items-center justify-center gap-3">
               <Zap className="w-6 h-6 text-luxury-goldLight animate-pulse" />
               <div className="flex flex-col items-start leading-none">
                  <span className="font-display font-bold text-xl text-white tracking-widest uppercase shadow-black drop-shadow-md">PLACE BET</span>
                  <span className="text-[10px] text-luxury-goldLight tracking-wider uppercase opacity-80">Win up to 10x</span>
               </div>
            </div>
         </button>
      </div>
    </div>
  );
};

export default Controls;