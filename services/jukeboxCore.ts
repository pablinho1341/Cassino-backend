import { Track, JukeboxStats, BetResult, WinType, SlotSymbol } from '../types';
import { TRACK_DATABASE, INITIAL_STATS, SLOT_SYMBOLS } from '../constants';

class JukeboxCore {
  private tracks: Track[] = TRACK_DATABASE;
  private stats: JukeboxStats = { ...INITIAL_STATS };

  public getAllTracks(): Track[] {
    return this.tracks;
  }

  public getTrackById(id: string): Track | undefined {
    return this.tracks.find(t => t.id === id);
  }

  public getNextTrackId(currentId: string | null): string {
    if (!currentId) return this.tracks[0].id;
    const currentIndex = this.tracks.findIndex(t => t.id === currentId);
    const nextIndex = (currentIndex + 1) % this.tracks.length;
    return this.tracks[nextIndex].id;
  }

  public getPreviousTrackId(currentId: string | null): string {
    if (!currentId) return this.tracks[0].id;
    const currentIndex = this.tracks.findIndex(t => t.id === currentId);
    const prevIndex = (currentIndex - 1 + this.tracks.length) % this.tracks.length;
    return this.tracks[prevIndex].id;
  }

  private getRandomSymbol(): SlotSymbol {
    const r = Math.random();
    let accumulatedWeight = 0;
    for (const symbol of SLOT_SYMBOLS) {
      accumulatedWeight += symbol.weight;
      if (r <= accumulatedWeight) {
        return symbol;
      }
    }
    return SLOT_SYMBOLS[0]; // Fallback
  }

  public placeBet(betAmount: number): { result: BetResult, newStats: JukeboxStats } {
    if (this.stats.credits < betAmount) {
        throw new Error("Insufficient Credits");
    }

    this.stats.credits -= betAmount;
    this.stats.totalSpins++;

    // 1. Generate Reels
    const reel1 = this.getRandomSymbol();
    const reel2 = this.getRandomSymbol();
    const reel3 = this.getRandomSymbol();
    const reels: [SlotSymbol, SlotSymbol, SlotSymbol] = [reel1, reel2, reel3];

    // 2. Determine Outcome
    let winType: WinType = 'LOSS';
    let multiplier = 0;

    // Check for 3 of a kind
    if (reel1.id === reel2.id && reel2.id === reel3.id) {
        if (reel1.id === 'seven' || reel1.id === 'diamond') {
            winType = 'JACKPOT';
            multiplier = 5.0; // 5x for rare match
            this.stats.jackpotTracksPlayed++;
            this.stats.vipSpins++;
        } else {
            winType = 'BIG_WIN';
            multiplier = 3.0; // 3x for common match
        }
    } 
    // Check for 2 of a kind (Reel 1 & 2, or 2 & 3, or 1 & 3)
    else if (reel1.id === reel2.id || reel2.id === reel3.id || reel1.id === reel3.id) {
        winType = 'WIN';
        multiplier = 1.5; // 1.5x for partial match
    } 
    else {
        winType = 'LOSS';
        multiplier = 0;
    }

    const payout = Math.floor(betAmount * multiplier);
    this.stats.credits += payout;

    // 3. Track Selection Logic (Flavor)
    let selectedTrack: Track;
    const vipTracks = this.tracks.filter(t => t.isVip);
    const regularTracks = this.tracks.filter(t => !t.isVip);
    const allTracks = this.tracks.length > 0 ? this.tracks : [...vipTracks, ...regularTracks];

    if (winType === 'JACKPOT') {
        selectedTrack = vipTracks[Math.floor(Math.random() * vipTracks.length)] || allTracks[0];
    } else {
        selectedTrack = allTracks[Math.floor(Math.random() * allTracks.length)];
    }

    return {
      result: {
        track: selectedTrack,
        payout,
        winType,
        profit: payout - betAmount,
        reels
      },
      newStats: { ...this.stats }
    };
  }

  public getStats(): JukeboxStats {
    return { ...this.stats };
  }
}

export const jukeboxCore = new JukeboxCore();