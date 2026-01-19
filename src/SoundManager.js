/**
 * SoundManager - Procedural audio synthesis using Web Audio API
 * Creates sound effects without external audio files
 */
export class SoundManager {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
    this.initialized = false;
    
    // Footstep timing
    this.lastFootstepTime = 0;
    this.footstepInterval = 0.25; // seconds between footsteps
    
    // Wing flap timing
    this.lastWingFlapTime = 0;
    this.wingFlapInterval = 0.5; // seconds between flaps
  }
  
  /**
   * Initialize the audio context (must be called from user interaction)
   */
  init() {
    if (this.initialized) return;
    
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.5;
      this.masterGain.connect(this.audioContext.destination);
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }
  
  /**
   * Resume audio context if suspended (required after user interaction)
   */
  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
  
  /**
   * Create white noise buffer for various effects
   */
  createNoiseBuffer(duration = 1) {
    const bufferSize = this.audioContext.sampleRate * duration;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const output = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    
    return buffer;
  }
  
  /**
   * Bullet/gunshot sound - sharp attack with filtered noise
   */
  playBullet() {
    if (!this.initialized) return;
    
    const now = this.audioContext.currentTime;
    
    // Noise burst for the initial crack
    const noiseBuffer = this.createNoiseBuffer(0.15);
    const noise = this.audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    
    // Highpass filter for sharp crack
    const highpass = this.audioContext.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 1000;
    
    // Lowpass for body
    const lowpass = this.audioContext.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(4000, now);
    lowpass.frequency.exponentialRampToValueAtTime(500, now + 0.1);
    
    // Envelope
    const noiseGain = this.audioContext.createGain();
    noiseGain.gain.setValueAtTime(0.8, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    
    noise.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    
    // Low frequency thump
    const osc = this.audioContext.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.05);
    
    const oscGain = this.audioContext.createGain();
    oscGain.gain.setValueAtTime(0.6, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    
    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    
    noise.start(now);
    noise.stop(now + 0.15);
    osc.start(now);
    osc.stop(now + 0.1);
  }
  
  /**
   * Wing flap sound - low frequency whoosh with filtered noise
   */
  playWingFlap() {
    if (!this.initialized) return;
    
    const now = this.audioContext.currentTime;
    
    // Check timing to avoid overlapping flaps
    if (now - this.lastWingFlapTime < this.wingFlapInterval) return;
    this.lastWingFlapTime = now;
    
    // Filtered noise for whoosh
    const noiseBuffer = this.createNoiseBuffer(0.3);
    const noise = this.audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    
    // Bandpass filter that sweeps for whoosh effect
    const bandpass = this.audioContext.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(200, now);
    bandpass.frequency.linearRampToValueAtTime(400, now + 0.1);
    bandpass.frequency.linearRampToValueAtTime(150, now + 0.25);
    bandpass.Q.value = 2;
    
    // Envelope - swell and decay
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.08);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    
    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.masterGain);
    
    // Subtle low tone for weight
    const osc = this.audioContext.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(60, now);
    osc.frequency.linearRampToValueAtTime(80, now + 0.1);
    osc.frequency.linearRampToValueAtTime(50, now + 0.25);
    
    const oscGain = this.audioContext.createGain();
    oscGain.gain.setValueAtTime(0, now);
    oscGain.gain.linearRampToValueAtTime(0.1, now + 0.08);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    
    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    
    noise.start(now);
    noise.stop(now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  }
  
  /**
   * Footstep sound - quick thud with subtle variation
   */
  playFootstep() {
    if (!this.initialized) return;
    
    const now = this.audioContext.currentTime;
    
    // Check timing to avoid too many footsteps
    if (now - this.lastFootstepTime < this.footstepInterval) return;
    this.lastFootstepTime = now;
    
    // Random variation for natural feel
    const pitchVariation = 0.9 + Math.random() * 0.2;
    const volumeVariation = 0.8 + Math.random() * 0.2;
    
    // Short noise burst for impact
    const noiseBuffer = this.createNoiseBuffer(0.08);
    const noise = this.audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    
    // Lowpass to make it sound like footstep on ground
    const lowpass = this.audioContext.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(800 * pitchVariation, now);
    lowpass.frequency.exponentialRampToValueAtTime(200, now + 0.05);
    
    const noiseGain = this.audioContext.createGain();
    noiseGain.gain.setValueAtTime(0.12 * volumeVariation, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
    
    noise.connect(lowpass);
    lowpass.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    
    // Low thump
    const osc = this.audioContext.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(80 * pitchVariation, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.05);
    
    const oscGain = this.audioContext.createGain();
    oscGain.gain.setValueAtTime(0.15 * volumeVariation, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
    
    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    
    noise.start(now);
    noise.stop(now + 0.08);
    osc.start(now);
    osc.stop(now + 0.08);
  }
  
  /**
   * Coin collection sound - bright, cheerful "bling"
   */
  playCoin() {
    if (!this.initialized) return;
    
    const now = this.audioContext.currentTime;
    
    // High-pitched "bling" with two harmonics
    const frequencies = [1318.5, 1568]; // E6 and G6 for a bright major third
    
    frequencies.forEach((freq, i) => {
      const osc = this.audioContext.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      const gain = this.audioContext.createGain();
      const startTime = now + i * 0.03; // Slight stagger
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.25, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(startTime);
      osc.stop(startTime + 0.2);
    });
    
    // Add a subtle high shimmer
    const shimmer = this.audioContext.createOscillator();
    shimmer.type = 'triangle';
    shimmer.frequency.value = 2637; // E7
    
    const shimmerGain = this.audioContext.createGain();
    shimmerGain.gain.setValueAtTime(0, now);
    shimmerGain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    shimmerGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    shimmer.connect(shimmerGain);
    shimmerGain.connect(this.masterGain);
    
    shimmer.start(now);
    shimmer.stop(now + 0.15);
  }
  
  /**
   * Game over sound - descending sad tones
   */
  playGameOver() {
    if (!this.initialized) return;
    
    const now = this.audioContext.currentTime;
    
    // Descending minor chord arpeggio
    const notes = [392, 349.23, 293.66, 261.63]; // G4, F4, D4, C4 (descending)
    const durations = [0.2, 0.2, 0.2, 0.6];
    let timeOffset = 0;
    
    notes.forEach((freq, i) => {
      this.playTone(freq, now + timeOffset, durations[i], 0.25);
      timeOffset += durations[i] * 0.8; // Slight overlap
    });
    
    // Impact noise at the end
    const impactTime = now + 0.5;
    const noiseBuffer = this.createNoiseBuffer(0.4);
    const noise = this.audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    
    const lowpass = this.audioContext.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(300, impactTime);
    lowpass.frequency.exponentialRampToValueAtTime(50, impactTime + 0.3);
    
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0.2, impactTime);
    gain.gain.exponentialRampToValueAtTime(0.01, impactTime + 0.4);
    
    noise.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(this.masterGain);
    
    noise.start(impactTime);
    noise.stop(impactTime + 0.4);
  }
  
  /**
   * Helper: Play a single tone with envelope
   */
  playTone(frequency, startTime, duration, volume = 0.3) {
    const osc = this.audioContext.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = frequency;
    
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.setValueAtTime(volume, startTime + duration - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start(startTime);
    osc.stop(startTime + duration);
  }
  
  /**
   * Update footstep interval based on game speed
   */
  setFootstepSpeed(gameSpeed) {
    // Faster game = faster footsteps
    this.footstepInterval = 0.15 / gameSpeed;
  }
  
  /**
   * Set master volume (0-1)
   */
  setVolume(volume) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }
}

// Singleton instance for easy access
export const soundManager = new SoundManager();
