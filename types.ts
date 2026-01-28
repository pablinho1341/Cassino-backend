export interface Track {
  id: string;
  title: string;
  artist: string;
  genre: string;
  duration: string; // Display string like "3:45"
  isVip: boolean;
  bpm: number;
  plays: number;
}

export interface PlayerState {
  currentTrackId: string | null;
  isPlaying: boolean;
  volume: number;
  isShuffling: boolean;
  lastDjMessage: string;
}

export interface JukeboxStats {
  totalSpins: number;
  vipSpins: number;
  jackpotTracksPlayed: number;
  credits: number;
}

export enum SoundEffect {
  CLICK = 'click',
  SPIN = 'spin',
  JACKPOT = 'jackpot',
  SWOOSH = 'swoosh'
}

export type WinType = 'LOSS' | 'WIN' | 'BIG_WIN' | 'JACKPOT';

export interface SlotSymbol {
  id: string;
  char: string;
  value: number; // weight for payout calculation
  weight: number; // probability weight (0-1)
  color: string;
}

export interface BetResult {
  track: Track;
  payout: number;
  winType: WinType;
  profit: number;
  reels: [SlotSymbol, SlotSymbol, SlotSymbol];
}