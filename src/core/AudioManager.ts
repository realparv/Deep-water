import * as THREE from 'three';
import { GameSettings } from '../types';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private underwaterFilter: BiquadFilterNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private isUnderwater = false;
  private isListening = false;
  private settings: GameSettings;
  private muted = false;
  private isFocused = true;
  private droneGain: GainNode | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private bgmLoaded = false;

  constructor(settings: GameSettings) {
    this.settings = settings;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.isFocused = !document.hidden;
        this.applyVolumes();
      });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('blur', () => {
        this.isFocused = false;
        this.applyVolumes();
      });
      window.addEventListener('focus', () => {
        this.isFocused = true;
        this.applyVolumes();
      });
    }
  }

  init(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.underwaterFilter = this.ctx.createBiquadFilter();
    this.underwaterFilter.type = 'lowpass';
    this.underwaterFilter.frequency.value = 18000;

    this.musicGain.connect(this.underwaterFilter);
    this.sfxGain.connect(this.underwaterFilter);
    this.underwaterFilter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.applyVolumes();
    this.startAmbientDrone();
    void this.loadAndPlayBackgroundTrack('./assets/sound/background/waterDeep.mp3');
  }

  private async loadAndPlayBackgroundTrack(url: string): Promise<void> {
    if (!this.ctx || !this.musicGain || this.bgmLoaded) return;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const arrayBuf = await res.arrayBuffer();
      const audioBuf = await this.ctx.decodeAudioData(arrayBuf);
      if (!this.ctx || !this.musicGain) return;

      // Stop procedural drone once real track is ready
      try {
        this.droneOsc1?.stop();
        this.droneOsc2?.stop();
      } catch {}

      const src = this.ctx.createBufferSource();
      src.buffer = audioBuf;
      src.loop = true;
      src.connect(this.musicGain);
      src.start(0);
      this.bgmSource = src;
      this.bgmLoaded = true;
    } catch {
      // Keep procedural drone fallback if track fails to load
    }
  }

  private startAmbientDrone(): void {
    if (!this.ctx || !this.musicGain) return;
    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc2 = this.ctx.createOscillator();
    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0.14;

    this.droneOsc1.type = 'sine';
    this.droneOsc1.frequency.value = 46;
    this.droneOsc2.type = 'triangle';
    this.droneOsc2.frequency.value = 69.3;

    this.droneOsc1.connect(this.droneGain);
    this.droneOsc2.connect(this.droneGain);
    this.droneGain.connect(this.musicGain);

    this.droneOsc1.start();
    this.droneOsc2.start();
  }

  updateSettings(settings: GameSettings): void {
    this.settings = settings;
    this.applyVolumes();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const focusMult = this.isFocused ? 1.0 : 0.0;
    const m = (this.muted ? 0 : this.settings.masterVolume) * focusMult;
    this.masterGain.gain.setTargetAtTime(m, this.ctx.currentTime, 0.05);
    const musicMult = this.isListening ? 0.2 : 1.0;
    this.musicGain.gain.setTargetAtTime(this.settings.musicVolume * musicMult, this.ctx.currentTime, 0.1);
    const sfxMult = this.isListening ? 1.45 : 1.0;
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume * sfxMult, this.ctx.currentTime, 0.05);
  }

  public setMonsterProximity(distance: number): void {
    if (!this.ctx || !this.droneGain) return;
    const tension = Math.max(0, Math.min(1, 1 - distance / 26));
    const targetGain = 0.12 + tension * 0.22;
    this.droneGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.15);
  }

  public playJumpscareSting(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(110, now);
    osc1.frequency.exponentialRampToValueAtTime(420, now + 0.12);
    osc1.frequency.exponentialRampToValueAtTime(65, now + 0.55);
    osc2.frequency.setValueAtTime(155, now);
    osc2.frequency.exponentialRampToValueAtTime(590, now + 0.1);
    osc2.frequency.exponentialRampToValueAtTime(82, now + 0.55);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.62);
    osc2.stop(now + 0.62);
  }

  setUnderwater(underwater: boolean): void {
    if (this.isUnderwater === underwater || !this.ctx || !this.underwaterFilter) return;
    this.isUnderwater = underwater;
    this.underwaterFilter.frequency.setTargetAtTime(
      underwater ? 420 : 18000,
      this.ctx.currentTime,
      0.12
    );
  }

  setListening(listening: boolean): void {
    if (this.isListening === listening) return;
    this.isListening = listening;
    this.applyVolumes();
  }

  playFootstep(sprint = false): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(sprint ? 150 : 115, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.07);
    gain.gain.setValueAtTime(sprint ? 0.18 : 0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playSplash(intensity = 0.7, distance = 0): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const atten = Math.max(0.05, 1 - distance / 45);
    const bufferSize = this.ctx.sampleRate * 0.45;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, now);
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35 * intensity * atten, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  playEchoPulse(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.8);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.86);
  }

  playMonsterGrowl(distance = 10): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const atten = Math.max(0.05, 1 - distance / 40);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(75, now);
    osc.frequency.linearRampToValueAtTime(48, now + 0.55);
    gain.gain.setValueAtTime(0.22 * atten, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  playJump(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playCollect(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.08);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  updateListenerPosition(_pos: THREE.Vector3): void {
    // Reserved for future WebAudio PannerNode expansion
  }
}
