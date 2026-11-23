import { sfx, midiToFreq } from './Sfx';

// Background music, generated live. An A-minor synthwave groove
// (Am, F, C, G, two bars each):
//
//   menus    soft pads, long bass notes and a sparse echoing pluck
//   playing  + four-on-the-floor kick, claps, hi-hats, a pumping 8th-note
//            bass and a running 16th-note arpeggio
//   warp     the "other universe": faster, a key change up and extra sparkle
//
// Everything is scheduled on a 16th-note grid slightly ahead of time, which
// keeps the timing tight even if the game stutters.

const BPM = 108;
const PARTY_BPM = 124;
const STEPS_PER_CHORD = 32; // two bars of 16th notes
const VOLUME = 0.36;

interface Chord {
  pad: number[];
  bass: number;
  arp: number[];
}

const CHORDS: Chord[] = [
  { pad: [57, 60, 64], bass: 45, arp: [69, 72, 76, 81] }, // Am
  { pad: [57, 60, 65], bass: 41, arp: [69, 72, 77, 81] }, // F
  { pad: [55, 60, 64], bass: 48, arp: [67, 72, 76, 79] }, // C
  { pad: [55, 59, 62], bass: 43, arp: [67, 71, 74, 79] }, // G
];

/** Order the arpeggio walks through the chord tones. */
const ARP_PATTERN = [0, 1, 2, 3, 2, 1, 2, 3];

class MusicEngine {
  private ctx: AudioContext | null = null;
  private bus: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private echo: GainNode | null = null;
  private nextTime = 0;
  private step = 0;
  private energy = 0;
  private party = false;

  constructor() {
    sfx.onUnlock = () => this.start();
  }

  private get stepLength() {
    return 60 / (this.party ? PARTY_BPM : BPM) / 4;
  }

  private start() {
    const ctx = sfx.ctx;
    if (!ctx || !sfx.master || this.ctx) return;
    this.ctx = ctx;

    this.bus = ctx.createGain();
    this.bus.gain.setValueAtTime(0, ctx.currentTime);
    this.bus.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + 3); // fade in
    this.bus.connect(sfx.master);

    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 800;
    this.padFilter.Q.value = 0.5;
    this.padFilter.connect(this.bus);

    // Echo: a delay that feeds back into itself, fading each repeat.
    const delay = ctx.createDelay(2);
    delay.delayTime.value = (60 / BPM) * 0.75; // dotted eighth
    const feedback = ctx.createGain();
    feedback.gain.value = 0.35;
    const wet = ctx.createGain();
    wet.gain.value = 0.3;
    delay.connect(feedback).connect(delay);
    delay.connect(wet).connect(this.bus);
    this.echo = ctx.createGain();
    this.echo.connect(delay);

    this.nextTime = ctx.currentTime + 0.1;
    setInterval(() => this.schedule(), 50);
  }

  /** 0 in menus, 1 while playing. */
  /** Music on/off from Settings (sound effects are muted separately). */
  setEnabled(_on: boolean) {
    // TODO(gameplay): fade the music bus to 0 / VOLUME.
  }

  setEnergy(e: number) {
    this.energy = e;
    if (this.ctx && this.padFilter) {
      this.padFilter.frequency.setTargetAtTime(800 + e * 900, this.ctx.currentTime, 1);
    }
  }

  /** Party mode for the warp universe. */
  setParty(on: boolean) {
    this.party = on;
  }

  /** Dip the volume briefly (on death). */
  duck() {
    if (!this.ctx || !this.bus) return;
    const t = this.ctx.currentTime;
    this.bus.gain.cancelScheduledValues(t);
    this.bus.gain.setValueAtTime(this.bus.gain.value, t);
    this.bus.gain.linearRampToValueAtTime(VOLUME * 0.25, t + 0.15);
    this.bus.gain.linearRampToValueAtTime(VOLUME, t + 2.5);
  }

  private schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    // Catch up after the tab was hidden instead of playing a burst of notes.
    if (this.nextTime < this.ctx.currentTime - 0.5) this.nextTime = this.ctx.currentTime + 0.05;
    while (this.nextTime < this.ctx.currentTime + 0.25) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += this.stepLength;
      this.step++;
    }
  }

  private playStep(i: number, t: number) {
    const chord = CHORDS[Math.floor(i / STEPS_PER_CHORD) % CHORDS.length];
    const within = i % STEPS_PER_CHORD;
    const beatStep = i % 16; // position in the bar
    const shift = this.party ? 3 : 0; // key change up in the warp universe
    const note = (m: number) => midiToFreq(m + shift);
    const playing = this.energy > 0.5;
    const len = this.stepLength;

    if (within === 0) chord.pad.forEach((m) => this.pad(note(m), t, STEPS_PER_CHORD * len));

    if (playing) {
      // Drums.
      if (beatStep % 4 === 0) this.kick(t);
      if (beatStep === 4 || beatStep === 12) this.clap(t);
      if (beatStep % 2 === 1) this.hat(t, 0.02);
      else if (this.party) this.hat(t, 0.012);
      // Pumping eighth-note bass, jumping an octave on the off-beats.
      if (i % 2 === 0) this.bass(note(chord.bass - 12 + (beatStep % 4 === 2 ? 12 : 0)), t, len * 1.6, 0.1);
      // Running arpeggio.
      const arp = chord.arp[ARP_PATTERN[i % ARP_PATTERN.length]] + (this.party && i % 4 === 3 ? 12 : 0);
      if (i % 2 === 0 || this.party) this.pluck(note(arp), t, 0.03);
    } else {
      // Menus: calm.
      if (within === 0 || within === 16) this.bass(note(chord.bass - 12), t, len * 14, 0.08);
      if (i % 4 === 0 && Math.random() < 0.55) {
        this.pluck(note(chord.arp[Math.floor(Math.random() * chord.arp.length)]), t, 0.035);
      }
    }
  }

  private pad(f: number, t: number, dur: number) {
    const ctx = this.ctx!;
    for (const detune of [-7, 7]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      osc.detune.value = detune;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.02, t + 1);
      g.gain.setValueAtTime(0.02, t + dur - 0.8);
      g.gain.linearRampToValueAtTime(0, t + dur + 0.4);
      osc.connect(g).connect(this.padFilter!);
      osc.start(t);
      osc.stop(t + dur + 0.5);
    }
  }

  private bass(f: number, t: number, dur: number, gain: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    sub.type = 'sine';
    sub.frequency.value = f / 2;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.exponentialRampToValueAtTime(200, t + Math.min(dur, 0.3));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(gain * 0.3, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0, t + dur);
    osc.connect(filter);
    sub.connect(filter);
    filter.connect(g).connect(this.bus!);
    osc.start(t);
    sub.start(t);
    osc.stop(t + dur + 0.05);
    sub.stop(t + dur + 0.05);
  }

  private pluck(f: number, t: number, gain: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.35);
    osc.connect(g);
    g.connect(this.bus!);
    g.connect(this.echo!);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  private kick(t: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(g).connect(this.bus!);
    osc.start(t);
    osc.stop(t + 0.32);
  }

  private noiseHit(t: number, type: BiquadFilterType, freq: number, gain: number, dur: number) {
    const ctx = this.ctx!;
    if (!sfx.noise) return;
    const src = ctx.createBufferSource();
    src.buffer = sfx.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.bus!);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  private clap(t: number) {
    this.noiseHit(t, 'bandpass', 1500, 0.09, 0.14);
    this.noiseHit(t + 0.012, 'bandpass', 1800, 0.06, 0.1);
  }

  private hat(t: number, gain: number) {
    this.noiseHit(t, 'highpass', 7500, gain, 0.035);
  }
}

export const music = new MusicEngine();
