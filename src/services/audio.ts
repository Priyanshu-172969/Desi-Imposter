export type SoundEvent =
  | 'card_shuffle'
  | 'card_reveal'
  | 'card_hide'
  | 'handoff'
  | 'timer_start'
  | 'timer_warning'
  | 'heartbeat'
  | 'vote_submit'
  | 'vote_complete'
  | 'tie'
  | 'role_reveal'
  | 'imposter_caught'
  | 'imposter_escape'
  | 'word_steal'
  | 'victory';

class SoundService {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.7;
  private ambienceEnabled = false;
  private ambienceNodes: { osc: OscillatorNode; gain: GainNode } | null = null;

  configure(enabled: boolean, volume: number, ambienceEnabled: boolean) {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    this.ambienceEnabled = ambienceEnabled;
    if (!this.enabled || !this.ambienceEnabled) {
      this.stopAmbience();
    } else {
      this.startAmbience();
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.25,
    delay = 0,
    freqEnd?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }

      const scaled = Math.max(0.0001, gainLevel * this.volume);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(scaled, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Safe no-op if audio blocked
    }
  }

  startAmbience() {
    if (!this.enabled || !this.ambienceEnabled || this.ambienceNodes) return;
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(65, ctx.currentTime);
      gain.gain.setValueAtTime(0.025 * this.volume, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.ambienceNodes = { osc, gain };
    } catch {
      // Ignore
    }
  }

  stopAmbience() {
    if (!this.ambienceNodes) return;
    try {
      this.ambienceNodes.osc.stop();
      this.ambienceNodes.osc.disconnect();
      this.ambienceNodes.gain.disconnect();
    } catch {
      // Ignore
    }
    this.ambienceNodes = null;
  }

  play(event: SoundEvent) {
    if (!this.enabled) return;

    switch (event) {
      case 'card_shuffle':
        this.playTone(240, 0.07, 'triangle', 0.14, 0, 380);
        this.playTone(300, 0.07, 'triangle', 0.14, 0.06, 460);
        this.playTone(360, 0.08, 'triangle', 0.14, 0.12, 520);
        break;
      case 'card_reveal':
        this.playTone(330, 0.14, 'sine', 0.2, 0, 520);
        this.playTone(660, 0.16, 'triangle', 0.14, 0.07);
        break;
      case 'card_hide':
        this.playTone(440, 0.1, 'sine', 0.15, 0, 220);
        break;
      case 'handoff':
        this.playTone(523.25, 0.09, 'sine', 0.16, 0);
        this.playTone(659.25, 0.12, 'sine', 0.16, 0.08);
        break;
      case 'timer_start':
        this.playTone(587.33, 0.12, 'triangle', 0.18, 0);
        break;
      case 'timer_warning':
        this.playTone(880, 0.09, 'square', 0.1, 0);
        break;
      case 'heartbeat':
        this.playTone(85, 0.12, 'sine', 0.28, 0, 55);
        this.playTone(75, 0.14, 'sine', 0.2, 0.16, 48);
        break;
      case 'vote_submit':
        this.playTone(480, 0.1, 'triangle', 0.18, 0, 720);
        break;
      case 'vote_complete':
        this.playTone(440, 0.12, 'sine', 0.18, 0);
        this.playTone(554.37, 0.12, 'sine', 0.18, 0.09);
        this.playTone(659.25, 0.2, 'sine', 0.2, 0.18);
        break;
      case 'tie':
        this.playTone(311.13, 0.18, 'sawtooth', 0.1, 0);
        this.playTone(293.66, 0.24, 'sawtooth', 0.1, 0.18);
        break;
      case 'role_reveal':
        this.playTone(196, 0.35, 'sawtooth', 0.12, 0, 392);
        this.playTone(523.25, 0.3, 'triangle', 0.18, 0.2);
        break;
      case 'imposter_caught':
        this.playTone(523.25, 0.12, 'triangle', 0.2, 0);
        this.playTone(659.25, 0.12, 'triangle', 0.2, 0.1);
        this.playTone(783.99, 0.26, 'triangle', 0.22, 0.2);
        break;
      case 'imposter_escape':
        this.playTone(293.66, 0.18, 'sawtooth', 0.12, 0);
        this.playTone(261.63, 0.18, 'sawtooth', 0.12, 0.16);
        this.playTone(220, 0.35, 'sawtooth', 0.14, 0.32);
        break;
      case 'word_steal':
        this.playTone(440, 0.1, 'triangle', 0.18, 0);
        this.playTone(587.33, 0.1, 'triangle', 0.18, 0.09);
        this.playTone(880, 0.28, 'triangle', 0.22, 0.18);
        break;
      case 'victory':
        this.playTone(523.25, 0.12, 'triangle', 0.2, 0);
        this.playTone(659.25, 0.12, 'triangle', 0.2, 0.11);
        this.playTone(783.99, 0.12, 'triangle', 0.2, 0.22);
        this.playTone(1046.5, 0.36, 'triangle', 0.24, 0.33);
        break;
    }
  }
}

export const soundService = new SoundService();
