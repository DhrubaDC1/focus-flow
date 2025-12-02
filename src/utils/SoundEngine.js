// SoundEngine.js
// A simple wrapper around Web Audio API to generate procedural sounds

class SoundEngine {
  constructor() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 1;
    
    // Analyser for visualization
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.activeSounds = {};
    this.isMuted = false;
    this.masterVolume = 1.0;
  }

  getAudioData() {
    if (!this.analyser) return new Uint8Array(0);
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }

  resume() {
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    const targetGain = this.isMuted ? 0 : this.masterVolume;
    this.masterGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.1);
    return this.isMuted;
  }

  setMasterVolume(value) {
    this.masterVolume = value;
    if (!this.isMuted) {
      this.masterGain.gain.setTargetAtTime(value, this.ctx.currentTime, 0.1);
    }
  }

  // White Noise Generator
  createWhiteNoise() {
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;
    whiteNoise.loop = true;
    return whiteNoise;
  }

  // Pink Noise Generator (Approximation)
  createPinkNoise() {
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0, b1, b2, b3, b4, b5, b6;
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.11; // (roughly) compensate for gain
      b6 = white * 0.115926;
    }
    const pinkNoise = this.ctx.createBufferSource();
    pinkNoise.buffer = buffer;
    pinkNoise.loop = true;
    return pinkNoise;
  }

  // Brown Noise Generator
  createBrownNoise() {
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; // (roughly) compensate for gain
    }
    const brownNoise = this.ctx.createBufferSource();
    brownNoise.buffer = buffer;
    brownNoise.loop = true;
    return brownNoise;
  }

  // Simple Beep for Timer
  playBeep() {
    this.resume();
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime); // A5
    osc.frequency.exponentialRampToValueAtTime(440, this.ctx.currentTime + 0.5); // Drop to A4

    gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  // Binaural Beat Generator
  createBinauralBeat(baseFreq, beatFreq) {
    const leftOsc = this.ctx.createOscillator();
    const rightOsc = this.ctx.createOscillator();
    const leftPan = this.ctx.createStereoPanner();
    const rightPan = this.ctx.createStereoPanner();
    const merger = this.ctx.createChannelMerger(2);

    leftOsc.type = 'sine';
    rightOsc.type = 'sine';

    leftOsc.frequency.value = baseFreq;
    rightOsc.frequency.value = baseFreq + beatFreq;

    leftPan.pan.value = -1; // Left ear
    rightPan.pan.value = 1; // Right ear

    leftOsc.connect(leftPan);
    rightOsc.connect(rightPan);

    leftPan.connect(merger, 0, 0);
    rightPan.connect(merger, 0, 1);

    leftOsc.start();
    rightOsc.start();

    return { source: merger, oscillators: [leftOsc, rightOsc] };
  }

  playSound(type, id) {
    this.resume();
    if (this.activeSounds[id]) return; // Already playing

    let sourceNode;
    let outputNode;
    let oscillators = [];
    const gainNode = this.ctx.createGain();
    
    switch (type) {
      case 'rain': // Pink noise is good for rain
        sourceNode = this.createPinkNoise();
        outputNode = sourceNode;
        break;
      case 'heavy_rain': // White noise + Lowpass = Heavy Rain
        sourceNode = this.createWhiteNoise();
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 800;
        sourceNode.connect(filter);
        outputNode = filter;
        break;
      case 'white_noise':
        sourceNode = this.createWhiteNoise();
        outputNode = sourceNode;
        break;
      case 'river': // Brown noise is good for deep rumbling water
        sourceNode = this.createBrownNoise();
        outputNode = sourceNode;
        break;
      case 'binaural_focus': // Beta (14-30Hz) - 400Hz base
        const focusBeat = this.createBinauralBeat(400, 15);
        sourceNode = focusBeat.source;
        outputNode = sourceNode;
        oscillators = focusBeat.oscillators;
        break;
      case 'binaural_relax': // Alpha (8-14Hz) - 200Hz base
        const relaxBeat = this.createBinauralBeat(200, 10);
        sourceNode = relaxBeat.source;
        outputNode = sourceNode;
        oscillators = relaxBeat.oscillators;
        break;
      case 'binaural_sleep': // Theta (4-8Hz) - 150Hz base
        const sleepBeat = this.createBinauralBeat(150, 5);
        sourceNode = sleepBeat.source;
        outputNode = sourceNode;
        oscillators = sleepBeat.oscillators;
        break;
      default:
        console.warn('Unknown sound type:', type);
        return;
    }

    outputNode.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    // Fade In
    gainNode.gain.setValueAtTime(0, this.ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 2);
    
    if (sourceNode.start) sourceNode.start(); // For noise buffers

    this.activeSounds[id] = {
      source: sourceNode,
      oscillators, // Store oscillators to stop them later
      gainNode,
      volume: 0.5 // Default volume
    };
  }

  stopSound(id) {
    if (this.activeSounds[id]) {
      const { source, gainNode } = this.activeSounds[id];
      
      // Cancel any scheduled updates
      gainNode.gain.cancelScheduledValues(this.ctx.currentTime);
      
      // Fade Out
      gainNode.gain.setValueAtTime(gainNode.gain.value, this.ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 2);

      // Stop and disconnect after fade
      setTimeout(() => {
        if (source.stop) source.stop();
        if (this.activeSounds[id] && this.activeSounds[id].oscillators) {
          this.activeSounds[id].oscillators.forEach(osc => {
             try { osc.stop(); osc.disconnect(); } catch(e) {}
          });
        }
        try { source.disconnect(); } catch(e) {}
        gainNode.disconnect();
      }, 2000);

      delete this.activeSounds[id];
    }
  }

  setVolume(id, value) {
    if (this.activeSounds[id]) {
      // Smooth transition for slider
      this.activeSounds[id].gainNode.gain.setTargetAtTime(value, this.ctx.currentTime, 0.1);
      this.activeSounds[id].volume = value;
    }
  }
  
  // Check if a sound is currently active
  isActive(id) {
      return !!this.activeSounds[id];
  }
}

export const soundEngine = new SoundEngine();
