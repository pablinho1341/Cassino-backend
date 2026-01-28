import { Track } from '../types';

class AudioService {
  private ctx: AudioContext | null = null;
  private spinInterval: any = null;
  
  // Music Engine State
  private musicGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private isMusicPlaying: boolean = false;
  private currentTrack: Track | null = null;
  private nextNoteTime: number = 0;
  private timerID: any = null;
  private rhythmIndex: number = 0;
  private lookahead: number = 25.0; // ms
  private scheduleAheadTime: number = 0.1; // s

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Setup Master Bus
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.8;
      this.masterGain.connect(this.ctx.destination);

      // Setup Music Bus (Sidechain-able)
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.3; // Lower volume for background music
      this.musicGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(e => console.error("Audio resume failed", e));
    }
  }

  public resume() {
    this.init();
  }

  // --- MUSIC CONTROL ---

  public playMusic(track: Track) {
    this.init();
    if (!this.ctx) return;

    // If same track is already playing, do nothing
    if (this.isMusicPlaying && this.currentTrack?.id === track.id) return;

    this.currentTrack = track;
    this.isMusicPlaying = true;
    this.rhythmIndex = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.1;

    // Fade in music gain
    if (this.musicGain) {
        this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.musicGain.gain.setValueAtTime(0, this.ctx.currentTime);
        this.musicGain.gain.linearRampToValueAtTime(0.25, this.ctx.currentTime + 1.5);
    }

    if (this.timerID) clearTimeout(this.timerID);
    this.scheduler();
  }

  public pauseMusic() {
    this.isMusicPlaying = false;
    if (this.timerID) clearTimeout(this.timerID);
    
    // Quick fade out to avoid clicks
    if (this.ctx && this.musicGain) {
        this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.musicGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.1);
    }
  }

  public stopMusic() {
      this.pauseMusic();
      this.currentTrack = null;
  }

  // --- SCHEDULER (Procedural Beat Generator) ---

  private scheduler() {
    if (!this.isMusicPlaying || !this.ctx) return;

    // While there are notes that will need to play before the next interval, schedule them
    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.rhythmIndex, this.nextNoteTime);
      this.advanceNote();
    }

    this.timerID = setTimeout(() => this.scheduler(), this.lookahead);
  }

  private advanceNote() {
    if (!this.currentTrack) return;
    
    // Convert BPM to seconds per 16th note
    const secondsPerBeat = 60.0 / this.currentTrack.bpm;
    this.nextNoteTime += 0.25 * secondsPerBeat; // Advance by 1/4 beat (16th note)

    this.rhythmIndex++;
    if (this.rhythmIndex === 16) {
      this.rhythmIndex = 0;
    }
  }

  private scheduleNote(beatNumber: number, time: number) {
     if (!this.ctx || !this.musicGain) return;

     // 1. KICK (On beats 0, 4, 8, 12 - 4/4 time)
     if (beatNumber % 4 === 0) {
         this.playSynthKick(time);
     }

     // 2. HI-HAT (On odd 16ths: 2, 6, 10, 14, plus syncopation)
     if (beatNumber % 2 !== 0) {
         // Vary volume for groove
         const vol = (beatNumber === 2 || beatNumber === 10) ? 0.05 : 0.02;
         this.playSynthHat(time, vol);
     }

     // 3. SNARE/CLAP (On beats 4, 12)
     if (beatNumber === 4 || beatNumber === 12) {
         this.playSynthSnare(time);
     }

     // 4. CHORDS/PAD (Every 1st beat of bar)
     if (beatNumber === 0) {
         this.playSynthPad(time, this.currentTrack?.genre || 'Lounge');
     }
  }

  // --- SYNTHESIZERS ---

  private playSynthKick(time: number) {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.connect(gain);
      gain.connect(this.musicGain!);

      osc.frequency.setValueAtTime(150, time);
      osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);
      
      gain.gain.setValueAtTime(0.8, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);

      osc.start(time);
      osc.stop(time + 0.5);
  }

  private playSynthHat(time: number, vol: number) {
      // Create noise buffer for Hi-Hat
      const bufferSize = this.ctx!.sampleRate * 0.1; // 0.1 seconds
      const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx!.createBufferSource();
      noise.buffer = buffer;
      
      // Filter the noise (Bandpass for crispness)
      const filter = this.ctx!.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 5000;

      const gain = this.ctx!.createGain();
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain!);

      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
      
      noise.start(time);
  }

  private playSynthSnare(time: number) {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.connect(gain);
      gain.connect(this.musicGain!);
      
      // Tone part
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200, time);
      gain.gain.setValueAtTime(0.2, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
      
      osc.start(time);
      osc.stop(time + 0.2);
      
      // Add noise part for snare snap
      this.playSynthHat(time, 0.05); 
  }

  private playSynthPad(time: number, genre: string) {
      // Simple chord triad based on genre/mood (Procedural)
      const baseFreq = genre === 'Deep House' ? 55 : (genre === 'Jazz' ? 65.41 : 49); // Different root notes
      const chordOffsets = [0, 3, 7]; // Minor triad
      
      chordOffsets.forEach(offset => {
          const osc = this.ctx!.createOscillator();
          const gain = this.ctx!.createGain();
          const filter = this.ctx!.createBiquadFilter();

          osc.type = 'sawtooth';
          // Calculate note frequency
          const freq = baseFreq * Math.pow(2, offset / 12);
          osc.frequency.setValueAtTime(freq, time);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(400, time);
          filter.frequency.linearRampToValueAtTime(600, time + 2); // Filter sweep

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.musicGain!);

          gain.gain.setValueAtTime(0, time);
          gain.gain.linearRampToValueAtTime(0.05, time + 0.1); // Attack
          gain.gain.exponentialRampToValueAtTime(0.001, time + 3.5); // Long release

          osc.start(time);
          osc.stop(time + 4);
      });
  }

  // --- SFX (Existing, routed to Master) ---

  public playClick() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  public startSpinSound() {
    this.init();
    if (this.spinInterval) clearInterval(this.spinInterval);
    
    // Dim music slightly during spin
    if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(0.1, this.ctx.currentTime, 0.1);
    }

    this.spinInterval = setInterval(() => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.masterGain!);
        
        osc.frequency.setValueAtTime(150 + Math.random() * 50, this.ctx.currentTime);
        osc.type = 'square';
        
        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
        
        osc.start();
        osc.stop(this.ctx.currentTime + 0.05);
    }, 80); 
  }

  public stopSpinSound() {
    if (this.spinInterval) {
        clearInterval(this.spinInterval);
        this.spinInterval = null;
    }
    // Restore music volume
    if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(0.3, this.ctx.currentTime, 0.5);
    }
  }

  public playReelStop() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    osc.frequency.setValueAtTime(100, this.ctx.currentTime);
    osc.type = 'sawtooth';
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  public playWin(amount: 'SMALL' | 'BIG' | 'JACKPOT') {
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    if (amount === 'SMALL') {
        const notes = [523.25, 659.25, 783.99]; 
        notes.forEach((freq, i) => {
            this.playTone(freq, now + i * 0.1, 0.2, 'sine');
        });
    } else if (amount === 'BIG') {
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; 
        notes.forEach((freq, i) => {
            this.playTone(freq, now + i * 0.08, 0.3, 'square', 0.1);
        });
    } else if (amount === 'JACKPOT') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.masterGain!);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(1200, now + 0.5);
        osc.frequency.linearRampToValueAtTime(600, now + 1.0);
        
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0, now + 2.5);
        
        osc.start(now);
        osc.stop(now + 2.5);
        
        for(let i=0; i<10; i++) {
             this.playTone(1000 + Math.random()*1000, now + i*0.2, 0.1, 'sine');
        }
    }
  }

  public playLoss() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.playTone(400, now, 0.3, 'triangle');
    this.playTone(380, now + 0.3, 0.3, 'triangle');
    this.playTone(350, now + 0.6, 0.6, 'triangle');
  }

  private playTone(freq: number, time: number, duration: number, type: OscillatorType = 'sine', vol: number = 0.1) {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
      osc.start(time);
      osc.stop(time + duration);
  }
}

export const audioService = new AudioService();