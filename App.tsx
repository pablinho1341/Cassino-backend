import React, { useState, useEffect, useCallback } from 'react';
import { Track, JukeboxStats, WinType, SlotSymbol } from './types';
import { INITIAL_STATS, DEFAULT_DJ_MESSAGE, SLOT_SYMBOLS } from './constants';
import { jukeboxCore } from './services/jukeboxCore';
import { generateDJIntro } from './services/geminiService';
import { audioService } from './services/audioService';
import JukeboxVisual from './components/JukeboxVisual';
import Controls from './components/Controls';
import SlotCounter from './components/SlotCounter';
import StackedCards from './components/StackedCards';
import { Sparkles, Crown, Music2, Palette } from 'lucide-react';

const BackgroundDecoration = () => {
  const symbols = ['♠️', '🃏', '♟️', '🎴', '🀄'];
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const generatedItems = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      symbol: symbols[i % symbols.length],
      left: `${Math.random() * 90}%`,
      top: `${Math.random() * 90}%`,
      animationDuration: `${10 + Math.random() * 20}s`,
      animationDelay: `${Math.random() * 5}s`,
      fontSize: `${2 + Math.random() * 4}rem`,
      opacity: 0.1 + Math.random() * 0.15,
    }));
    setItems(generatedItems);
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden perspective-container">
      {items.map((item) => (
        <div
          key={item.id}
          className="absolute animate-float-3d transition-opacity duration-1000"
          style={{
            left: item.left,
            top: item.top,
            fontSize: item.fontSize,
            opacity: item.opacity, // Allow CSS var override if needed
            animationDuration: item.animationDuration,
            animationDelay: item.animationDelay,
            textShadow: '0 10px 20px rgba(0,0,0,0.8)',
            filter: 'var(--backdrop-blur) === "0px" ? "grayscale(100%)" : "none"' // Desaturate in tech mode
          }}
        >
          {item.symbol}
        </div>
      ))}
    </div>
  );
};

const App: React.FC = () => {
  // State
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [stats, setStats] = useState<JukeboxStats>(INITIAL_STATS);
  const [djMessage, setDjMessage] = useState<string>(DEFAULT_DJ_MESSAGE);
  const [currentBet, setCurrentBet] = useState<number>(100);
  const [lastWinType, setLastWinType] = useState<WinType | null>(null);
  const [lastProfit, setLastProfit] = useState<number | null>(null);
  const [currentReels, setCurrentReels] = useState<[SlotSymbol, SlotSymbol, SlotSymbol] | null>(null);
  const [isSapphireTheme, setIsSapphireTheme] = useState(false);

  // Initialize
  useEffect(() => {
    const initialTrack = jukeboxCore.getAllTracks()[0];
    setCurrentTrack(initialTrack);
    setCurrentReels([SLOT_SYMBOLS[0], SLOT_SYMBOLS[1], SLOT_SYMBOLS[2]]);
    // Note: We do not auto-play music on load due to browser autoplay policies
  }, []);

  // Handlers
  const handlePlayPause = () => {
    if (isSpinning) return;
    
    // Ensure Audio Context is resumed on user gesture
    audioService.resume();
    audioService.playClick();
    
    if (isPlaying) {
        setIsPlaying(false);
        audioService.pauseMusic();
    } else {
        setIsPlaying(true);
        if (currentTrack) {
            audioService.playMusic(currentTrack);
        }
    }
  };

  const handleNext = useCallback(async () => {
    if (isSpinning) return;
    audioService.playClick();
    const nextId = jukeboxCore.getNextTrackId(currentTrack?.id || null);
    const nextTrack = jukeboxCore.getTrackById(nextId);
    if (nextTrack) await changeTrack(nextTrack);
  }, [currentTrack, isSpinning]);

  const handlePrev = useCallback(async () => {
    if (isSpinning) return;
    audioService.playClick();
    const prevId = jukeboxCore.getPreviousTrackId(currentTrack?.id || null);
    const prevTrack = jukeboxCore.getTrackById(prevId);
    if (prevTrack) await changeTrack(prevTrack);
  }, [currentTrack, isSpinning]);

  const changeTrack = async (track: Track) => {
    // Stop playback state briefly for visual effect
    const wasPlaying = isPlaying;
    setIsPlaying(false);
    audioService.pauseMusic(); // Stop previous track
    
    setCurrentTrack(track);
    
    if (!lastWinType) {
        setDjMessage("Tuning in...");
    }
    
    setTimeout(async () => {
       // Only auto-resume if it was playing, or if this is a triggered change
       setIsPlaying(true);
       audioService.playMusic(track); // Start new track
       
       const intro = await generateDJIntro(track);
       if (!lastWinType) {
            setDjMessage(intro);
       }
    }, 800);
  };

  const handleBet = () => {
    audioService.resume();
    if (isSpinning) return;
    if (stats.credits < currentBet) {
        audioService.playClick();
        setDjMessage("Insufficient funds! Please add credits.");
        return;
    }

    audioService.playClick();
    
    // We do NOT stop music during spin anymore, we just duck it in the audioService
    // But we visualy set playing to false to indicate "Spinning mode" overrides "Music Control mode"
    // Actually, keeping isPlaying=true is better so the music continues visually? 
    // The prompt requested disabling controls. Let's keep music running in background.
    
    setIsSpinning(true);
    setLastWinType(null);
    setLastProfit(null);
    setDjMessage(`Spinning...`);
    
    // Start mechanical spin sound (AudioService handles sidechain ducking of music)
    audioService.startSpinSound();
    
    setStats(prev => ({
        ...prev,
        credits: prev.credits - currentBet,
        totalSpins: prev.totalSpins + 1
    }));
    
    const { result, newStats } = jukeboxCore.placeBet(currentBet);
    setCurrentReels(result.reels);

    setTimeout(() => audioService.playReelStop(), 1000);
    setTimeout(() => audioService.playReelStop(), 1500);
    setTimeout(() => {
        audioService.stopSpinSound();
        audioService.playReelStop();
    }, 2000);
    
    setTimeout(async () => {
      setStats(newStats); 
      setLastWinType(result.winType);
      setLastProfit(result.profit);
      
      let feedbackDuration = 1000;
      if (result.winType === 'WIN') feedbackDuration = 2000;
      if (result.winType === 'BIG_WIN') feedbackDuration = 3500;
      if (result.winType === 'JACKPOT') feedbackDuration = 6000;
      
      if (result.winType === 'LOSS') {
          audioService.playLoss();
          setDjMessage(`Try Again!`);
          feedbackDuration = 800;
      } else if (result.winType === 'WIN') {
          audioService.playWin('SMALL');
          setDjMessage(`WINNER! +$${result.payout}`);
      } else if (result.winType === 'BIG_WIN') {
          audioService.playWin('BIG');
          setDjMessage(`BIG WIN! +$${result.payout}`);
      } else if (result.winType === 'JACKPOT') {
          audioService.playWin('JACKPOT');
          setDjMessage(`JACKPOT!!! +$${result.payout}`);
      }

      // Automatically switch track on win/spin completion as per original design
      await changeTrack(result.track);
      
      setTimeout(() => setIsSpinning(false), feedbackDuration);
    }, 2500);
  };

  const handleBetChange = (amount: number) => {
      if (isSpinning) return;
      audioService.playClick();
      setCurrentBet(amount);
  };

  const toggleTheme = () => {
    audioService.playClick();
    setIsSapphireTheme(prev => !prev);
  };

  return (
    <div className={`min-h-screen flex flex-col overflow-hidden relative ${isSapphireTheme ? 'theme-sapphire' : ''} bg-luxury-black text-luxury-text transition-colors duration-500`}>
      
      {/* Monte Carlo Tech Grid (Only visible in sapphire theme via CSS) */}
      <div className="bg-grid-overlay"></div>

      {/* Floating Background Decoration */}
      <BackgroundDecoration />
      
      {/* Stacked Cards Decoration (Top Right) */}
      <StackedCards />

      {/* Static Background Decor (Subtle Glows) - Adapted to variables */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-luxury-gold/10 blur-[120px] rounded-full transition-colors duration-500"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-luxury-goldDim/10 blur-[120px] rounded-full transition-colors duration-500"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 w-full p-6 text-center border-b border-luxury-gold/20 bg-luxury-black/50 backdrop-blur-md">
        <h1 className="text-3xl md:text-5xl font-display font-bold gold-text-gradient tracking-widest drop-shadow-lg transition-all duration-500">
          VIP SLOTS LOUNGE
        </h1>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex flex-col md:flex-row items-stretch justify-center p-4 md:p-8 gap-8 max-w-7xl mx-auto w-full">
        
        {/* Left Stats Column */}
        <div className="hidden lg:flex flex-col w-64 gap-4 animate-slide-in-left">
          <div className="glass-panel p-4 rounded-theme border-theme">
             <div className="flex items-center gap-2 mb-4 text-luxury-gold transition-colors duration-500">
                <Crown className="w-5 h-5" />
                <h3 className="font-display font-bold uppercase">Player Stats</h3>
             </div>
             <div className="space-y-4">
               <SlotCounter label="Total Spins" value={stats.totalSpins} />
               <SlotCounter label="VIP Access" value={stats.vipSpins} />
               <SlotCounter label="Credits" value={stats.credits} prefix="$" />
             </div>
          </div>

           {/* Track List Mini-View */}
           <div className="glass-panel p-4 rounded-theme border-theme flex-1 overflow-hidden flex flex-col">
              <h3 className="text-xs uppercase tracking-widest text-luxury-textDim mb-3 font-bold">Up Next</h3>
              <div className="space-y-2 overflow-y-auto scrollbar-hide">
                 {jukeboxCore.getAllTracks().slice(0, 5).map((t) => (
                    <div key={t.id} className={`flex items-center gap-3 p-2 rounded-theme-sm transition-all duration-300 ${currentTrack?.id === t.id ? 'bg-luxury-gold/20 border border-luxury-gold/30 translate-x-1' : 'hover:bg-luxury-gold/5 border border-transparent'}`}>
                        {t.isVip ? <Sparkles className="w-3 h-3 text-luxury-gold transition-colors duration-500" /> : <Music2 className="w-3 h-3 text-luxury-textDim" />}
                        <div className="flex-1 min-w-0">
                           <p className={`text-xs font-bold truncate font-sans uppercase ${currentTrack?.id === t.id ? 'text-luxury-gold' : 'text-luxury-textDim'}`}>{t.title}</p>
                           <p className="text-[10px] text-luxury-textDim/70 truncate">{t.artist}</p>
                        </div>
                    </div>
                 ))}
              </div>
           </div>
        </div>

        {/* Center Jukebox/Slots */}
        <div className="flex-1 flex flex-col items-center justify-center min-h-[500px]">
          
          <JukeboxVisual 
            isPlaying={isPlaying} 
            track={currentTrack} 
            isSpinning={isSpinning}
            lastWinType={lastWinType}
            reels={currentReels}
            message={djMessage}
            onSpin={handleBet}
          />

          {/* Result Feedback Overlay */}
          {lastProfit !== null && !isSpinning && (
             <div className="mb-4 animate-bounce">
                <span className={`text-3xl font-bold font-display tracking-wider ${lastProfit >= 0 ? 'text-green-400 drop-shadow-md' : 'text-luxury-red'}`}>
                    {lastProfit >= 0 ? `+ $${lastProfit}` : `- $${Math.abs(lastProfit)}`}
                </span>
             </div>
          )}
          
          <div className="w-full mt-auto">
             <Controls 
               isPlaying={isPlaying} 
               onPlayPause={handlePlayPause}
               onNext={handleNext}
               onPrev={handlePrev}
               onBet={handleBet}
               disabled={isSpinning}
               currentBet={currentBet}
               onBetChange={handleBetChange}
               balance={stats.credits}
             />
          </div>
        </div>

        {/* Right Stats Column (Mobile) */}
        <div className="lg:hidden flex justify-between gap-2 w-full glass-panel p-4 rounded-theme border-theme">
             <SlotCounter label="Spins" value={stats.totalSpins} />
             <SlotCounter label="VIP" value={stats.vipSpins} />
             <SlotCounter label="Credits" value={stats.credits} prefix="$" />
        </div>

      </main>

      {/* Theme Toggle Button */}
      <button 
        onClick={toggleTheme}
        className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-luxury-panel border border-luxury-gold text-luxury-gold shadow-theme hover:bg-luxury-gold/20 hover:scale-105 transition-all duration-300 backdrop-blur-md group"
        title="Switch Luxury Theme"
      >
        <Palette className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
      </button>

      {/* Footer */}
      <footer className="relative z-10 p-4 text-center text-luxury-textDim text-xs font-sans tracking-widest">
        <p>SIMULATION MODE ONLY // NO REAL MONEY WAGERED</p>
      </footer>
    </div>
  );
};

export default App;