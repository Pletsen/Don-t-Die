import Phaser from 'phaser';
import { save } from '../game/storage';
import { read, write } from '../game/persist';
import { progress } from '../game/progress';
import { palette } from '../game/palette';
import { haptic, sfx } from '../audio/Sfx';
import { clearBackup } from '../native/bridge';
import { makeText } from './widgets';
import { BODY, CAPTION, TopBar, drawPlate } from './DailyScreen';

const ROW_H = 58;
const ROW_GAP = 6;
const PAD = 16;
const PILL_W = 96;
const PILL_H = 36;
const HOLD_MS = 2000;
const CRIMSON_CSS = '#ff2d55';

export interface SettingsHandlers {
  back: () => void;
  /** These three go through the menu's own switches (they save, apply and toast). */
  toggleMusic: () => void;
  toggleSound: () => void;
  toggleFx: () => void;
  /** The reset was held long enough: ask "are you sure?" (the card calls `resetAllProgress`). */
  confirmReset: () => void;
}

// --- Reminders: another part of the code owns the real switch ----------------------------

/**
 * `save.reminders` / `save.setReminders(on)` are added by the notifications
 * work (src/game/storage.ts). Until they exist this falls back to a plain
 * stored flag, so the screen works either way. (To be reconciled when merged.)
 */
type RemindersApi = { reminders?: boolean; setReminders?: (on: boolean) => void };
const REMINDERS_KEY = 'dontdie_reminders';

function remindersOn(): boolean {
  const s = save as unknown as RemindersApi;
  if (typeof s.reminders === 'boolean') return s.reminders;
  return read(REMINDERS_KEY) !== '0';
}

function setReminders(on: boolean) {
  const s = save as unknown as RemindersApi;
  if (typeof s.setReminders === 'function') s.setReminders(on);
  else write(REMINDERS_KEY, on ? '1' : '0');
}

/** Wipe every saved value (all `dontdie_*` keys, and the native backup in the app), then reload. */
export async function resetAllProgress() {
  // The progress store writes itself out when the page goes away: stop it,
  // or the old save would come straight back.
  (progress as { flush(): void }).flush = () => {};
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('dontdie_')) keys.push(k);
    }
    for (const k of keys) localStorage.removeItem(k);
  } catch {
    // Storage blocked: nothing was saved anyway.
  }
  await clearBackup();
  location.reload();
}

interface Row {
  plate: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  sub: Phaser.GameObjects.Text;
  pill: Phaser.GameObjects.Graphics;
  pillText: Phaser.GameObjects.Text;
  hit: Phaser.GameObjects.Zone;
}

/**
 * SETTINGS: one row per switch with a label and a clear ON/OFF pill (the
 * state is written out, never only a colour), a note about flashing effects,
 * and RESET PROGRESS, which needs a 2 second hold (with a visible ring) and
 * then a confirmation.
 */
export class SettingsScreen {
  readonly root: Phaser.GameObjects.Container;
  private content: Phaser.GameObjects.Container;
  private bar: TopBar;
  private width = 358;
  private rows: Row[] = [];
  private note: Phaser.GameObjects.Text;
  // RESET PROGRESS
  private reset: Row;
  private ring: Phaser.GameObjects.Graphics;
  private holdSince = -1;
  private noteY = 0;
  private resetY = 0;

  constructor(
    private scene: Phaser.Scene,
    private handlers: SettingsHandlers,
  ) {
    this.bar = new TopBar(scene, 'SETTINGS', handlers.back);

    const toggles: { label: string; press: () => void }[] = [
      { label: 'MUSIC', press: () => handlers.toggleMusic() },
      { label: 'SOUND', press: () => handlers.toggleSound() },
      { label: 'EFFECTS', press: () => handlers.toggleFx() },
      {
        label: 'HAPTICS',
        press: () => {
          save.setHaptics(!save.haptics);
          if (save.haptics) haptic(20);
        },
      },
      { label: 'REMINDERS', press: () => setReminders(!remindersOn()) },
    ];
    for (const t of toggles) {
      const row = this.makeRow(t.label);
      row.hit.on('pointerdown', () => {
        if (!this.root.visible) return;
        sfx.unlock();
        t.press();
        this.refresh();
      });
      this.rows.push(row);
    }

    this.note = makeText(scene, 0, 0, 'CONTAINS FLASHING EFFECTS. TURN EFFECTS DOWN TO REDUCE THEM.', {
      font: 'mono',
      size: 12,
      color: BODY,
      spacing: 0.6,
    }).setOrigin(0, 0);

    this.reset = this.makeRow('RESET PROGRESS');
    this.reset.label.setColor(CRIMSON_CSS);
    this.ring = scene.add.graphics();
    this.reset.hit.on('pointerdown', () => {
      if (!this.root.visible) return;
      this.holdSince = scene.time.now;
    });
    const cancel = () => {
      this.holdSince = -1;
    };
    this.reset.hit.on('pointerup', cancel);
    this.reset.hit.on('pointerout', cancel);

    this.content = scene.add.container(0, 0, [
      this.bar.root,
      ...this.rows.flatMap(rowParts),
      this.note,
      ...rowParts(this.reset),
      this.ring,
    ]);
    this.root = scene.add.container(0, 0, [this.content]).setVisible(false);
  }

  private makeRow(label: string): Row {
    const s = this.scene;
    const plate = s.add.graphics();
    const text = makeText(s, 0, 0, label, { size: 16, spacing: 2 }).setOrigin(0, 0.5);
    const sub = makeText(s, 0, 0, '', { font: 'mono', size: 12, color: CAPTION, spacing: 0.6 }).setOrigin(0, 0.5);
    const pill = s.add.graphics();
    const pillText = makeText(s, 0, 0, '', { size: 14, spacing: 1.5 }).setOrigin(0.5);
    // The whole row is the touch target (58 px high).
    const hit = s.add.zone(0, 0, 10, ROW_H).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });
    return { plate, label: text, sub, pill, pillText, hit };
  }

  layout(w: number, h: number, top: number) {
    const W = Math.min(w - 32, 380);
    this.width = W;
    const left = -W / 2;
    this.bar.layout(W);

    let y = 64;
    for (const r of this.rows) {
      this.placeRow(r, left, y, W);
      y += ROW_H + ROW_GAP;
    }
    this.noteY = y + 4;
    this.note.setPosition(left + 4, this.noteY).setWordWrapWidth(W - 8);
    y = this.noteY + this.note.height + 14;
    this.resetY = y;
    this.placeRow(this.reset, left, y, W);
    const contentH = y + ROW_H + 8;

    const avail = h - top - 12;
    this.content.setScale(Math.min(1, avail / contentH));
    this.content.setPosition(w / 2, top);
    this.refresh();
  }

  private placeRow(r: Row, left: number, y: number, W: number) {
    const cy = y + ROW_H / 2;
    r.plate.setPosition(0, 0);
    r.label.setPosition(left + PAD, cy - (r.sub.text ? 10 : 0));
    r.sub.setPosition(left + PAD, cy + 12);
    r.pill.setPosition(left + W - PAD - PILL_W / 2, cy);
    r.pillText.setPosition(left + W - PAD - PILL_W / 2, cy);
    r.hit.setPosition(left, cy).setSize(W, ROW_H);
    r.plate.setData('rect', { x: left, y, w: W });
  }

  private plate(r: Row, edge: number) {
    const d = r.plate.getData('rect') as { x: number; y: number; w: number } | undefined;
    if (!d) return;
    r.plate.clear();
    drawPlate(r.plate, d.x, d.y, d.w, ROW_H, edge, 1, 16);
  }

  /** The ON/OFF pill: filled for ON, an outline for OFF, and always the word itself. */
  private setPill(r: Row, text: string, on: boolean, color = palette.cyan) {
    r.pill.clear();
    if (on) {
      r.pill.fillStyle(color, 1).fillRoundedRect(-PILL_W / 2, -PILL_H / 2, PILL_W, PILL_H, PILL_H / 2);
    } else {
      r.pill.fillStyle(0x0a0f18, 1).fillRoundedRect(-PILL_W / 2, -PILL_H / 2, PILL_W, PILL_H, PILL_H / 2);
      r.pill.lineStyle(2, 0x5d7083, 1).strokeRoundedRect(-PILL_W / 2, -PILL_H / 2, PILL_W, PILL_H, PILL_H / 2);
    }
    r.pillText.setText(text).setColor(on ? '#041016' : '#c9d6e2');
  }

  refresh() {
    const [music, sound, fx, haptics, reminders] = this.rows;
    const set = (r: Row, sub: string, text: string, on: boolean) => {
      r.sub.setText(sub);
      this.setPill(r, text, on);
      this.plate(r, on ? 0x1f6e80 : 0x1c2a3a);
    };
    set(music, '', save.music ? 'ON' : 'OFF', save.music);
    set(sound, '', save.sound ? 'ON' : 'OFF', save.sound);
    set(fx, save.fxReduced ? 'NO SHAKES, FEWER FLASHES' : 'FLASHES AND SHAKES', save.fxReduced ? 'REDUCED' : 'FULL', !save.fxReduced);
    set(haptics, 'VIBRATION', save.haptics ? 'ON' : 'OFF', save.haptics);
    set(reminders, 'DAILY RUN NOTIFICATIONS', remindersOn() ? 'ON' : 'OFF', remindersOn());
    // Re-place the labels: rows with a second line sit higher.
    if (this.width) {
      const left = -this.width / 2;
      this.rows.forEach((r, i) => this.placeRow(r, left, 64 + i * (ROW_H + ROW_GAP), this.width));
    }
    this.reset.sub.setText(this.holdSince >= 0 ? 'KEEP HOLDING...' : 'HOLD 2 SECONDS');
    this.plate(this.reset, 0x6b1d30);
    this.reset.pill.clear();
    this.reset.pillText.setText('');
    this.placeRow(this.reset, -this.width / 2, this.resetY, this.width);
    this.drawRing(0);
  }

  /** The hold-to-reset ring (an outline when idle, filling while pressed). */
  private drawRing(frac: number) {
    const x = this.width / 2 - PAD - 20;
    const y = this.resetY + ROW_H / 2;
    const g = this.ring;
    g.clear();
    g.lineStyle(4, 0x6b1d30, 1).strokeCircle(x, y, 17);
    if (frac > 0) {
      g.lineStyle(4, palette.crimson, 1);
      g.beginPath();
      g.arc(x, y, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, frac), false);
      g.strokePath();
    }
  }

  update(time: number) {
    if (this.holdSince < 0) {
      if (this.reset.sub.text !== 'HOLD 2 SECONDS') this.reset.sub.setText('HOLD 2 SECONDS');
      return;
    }
    const frac = (this.scene.time.now - this.holdSince) / HOLD_MS;
    if (this.reset.sub.text !== 'KEEP HOLDING...') this.reset.sub.setText('KEEP HOLDING...');
    this.drawRing(frac);
    if (frac >= 1) {
      this.holdSince = -1;
      this.drawRing(0);
      haptic(40);
      this.handlers.confirmReset();
    }
    void time;
  }
}

function rowParts(r: Row): Phaser.GameObjects.GameObject[] {
  return [r.plate, r.label, r.sub, r.pill, r.pillText, r.hit];
}
