import { Track, SlotSymbol } from './types';

export const TRACK_DATABASE: Track[] = [
  { id: 't2', title: "Neon Nights", artist: "Velvet Lounge", genre: "Deep House", duration: "3:45", isVip: false, bpm: 120, plays: 850 },
  { id: 't3', title: "Royal Flush", artist: "Casino Royale Orchestra", genre: "Swing", duration: "2:58", isVip: true, bpm: 110, plays: 3200 },
  { id: 't6', title: "Jackpot Groove", artist: "Slot Machine Funk", genre: "Funk", duration: "3:55", isVip: false, bpm: 115, plays: 980 },
  { id: 't7', title: "Penthouse View", artist: "Skyline Trio", genre: "Lo-Fi Luxury", duration: "4:30", isVip: true, bpm: 88, plays: 1500 },
  { id: 't8', title: "Roulette Spin", artist: "The Dealers", genre: "Electronic", duration: "3:15", isVip: false, bpm: 128, plays: 760 },
];

export const INITIAL_STATS = {
  totalSpins: 12450,
  vipSpins: 850,
  jackpotTracksPlayed: 124,
  credits: 10000 // Updated starting balance
};

export const DEFAULT_DJ_MESSAGE = "Welcome to the VIP Lounge. Place your bet to spin.";

export const SLOT_SYMBOLS: SlotSymbol[] = [
  { id: 'cherry', char: '🍒', value: 1, weight: 0.40, color: 'text-red-500' },
  { id: 'lemon', char: '🍋', value: 2, weight: 0.30, color: 'text-yellow-400' },
  { id: 'grape', char: '🍇', value: 3, weight: 0.15, color: 'text-purple-400' },
  { id: 'diamond', char: '💎', value: 5, weight: 0.10, color: 'text-cyan-300' },
  { id: 'seven', char: '7️⃣', value: 10, weight: 0.05, color: 'text-luxury-gold' },
];