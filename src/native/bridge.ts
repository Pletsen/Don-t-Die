// The thin seam between the web game and a native app shell (Capacitor on
// Android and iOS). On the web every call here quietly falls back to a
// browser API or does nothing, so the game never depends on the shell being
// there.
//
// Plugins it looks for (by their Capacitor names), all optional:
//   Haptics             @capacitor/haptics              (iPhones ignore navigator.vibrate)
//   Preferences         @capacitor/preferences          (iOS can wipe a web view's localStorage)
//   Share               @capacitor/share                (web views have no navigator.share)
//   GameCenter          store/ios/game-center-plugin    (submitScore / showLeaderboard)
//   LocalNotifications  @capacitor/local-notifications  (Daily Run and streak reminders)
//   InAppReview         @capacitor-community/in-app-review (the App Store rating prompt)
//   App                 @capacitor/app                  (version, Android back button, app in background)
//   Filesystem          @capacitor/filesystem           (the share card as a file for the share sheet)
//   RewardedAds         (later) a rewarded-video plugin  (isReady / show)
// store/android-plan.md and store/ios-plan.md have the setup per platform.

import { Capacitor, registerPlugin } from '@capacitor/core';

// Capacitor only puts a plugin on `Capacitor.Plugins` once its JS side is
// registered. Registering by name is all the JS side does, so the game needs
// none of the plugin packages: the native app ships their native halves. Only
// plugins the app really has are registered, so a missing one stays undefined.
// (On the web nothing is registered and every call below is a no-op.)
const PLUGIN_NAMES = ['Haptics', 'Preferences', 'Share', 'GameCenter', 'LocalNotifications', 'InAppReview', 'App', 'Filesystem', 'RewardedAds'];
if (Capacitor.isNativePlatform()) {
  for (const name of PLUGIN_NAMES) if (Capacitor.isPluginAvailable(name)) registerPlugin(name);
}

interface PendingNotification {
  id: number;
  title: string;
  body: string;
  schedule: { at: Date; allowWhileIdle?: boolean };
}

interface CapPlugins {
  Haptics?: {
    impact(o: { style: 'LIGHT' | 'MEDIUM' | 'HEAVY' }): Promise<void>;
    notification(o: { type: 'SUCCESS' | 'WARNING' | 'ERROR' }): Promise<void>;
  };
  Preferences?: {
    get(o: { key: string }): Promise<{ value: string | null }>;
    set(o: { key: string; value: string }): Promise<void>;
    keys(): Promise<{ keys: string[] }>;
    remove(o: { key: string }): Promise<void>;
  };
  Share?: { share(o: { title?: string; text?: string; url?: string; files?: string[] }): Promise<unknown> };
  GameCenter?: {
    submitScore(o: { leaderboardId: string; score: number }): Promise<void>;
    showLeaderboard(o: { leaderboardId: string }): Promise<void>;
  };
  LocalNotifications?: {
    checkPermissions(): Promise<{ display: 'granted' | 'denied' | 'prompt' | 'prompt-with-rationale' }>;
    requestPermissions(): Promise<{ display: 'granted' | 'denied' | 'prompt' | 'prompt-with-rationale' }>;
    schedule(o: { notifications: PendingNotification[] }): Promise<unknown>;
    cancel(o: { notifications: { id: number }[] }): Promise<void>;
  };
  InAppReview?: { requestReview(): Promise<void> };
  App?: {
    getInfo(): Promise<{ version: string; build: string }>;
    addListener(event: 'backButton', fn: () => void): Promise<unknown>;
    addListener(event: 'appStateChange', fn: (s: { isActive: boolean }) => void): Promise<unknown>;
    minimizeApp(): Promise<void>;
  };
  Filesystem?: {
    writeFile(o: { path: string; data: string; directory: 'CACHE' }): Promise<{ uri: string }>;
  };
  RewardedAds?: {
    isReady(o: { placement: string }): Promise<{ ready: boolean }>;
    show(o: { placement: string }): Promise<{ rewarded: boolean }>;
  };
}

function plugins(): CapPlugins | null {
  const cap = (globalThis as { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: CapPlugins } }).Capacitor;
  return cap?.isNativePlatform?.() ? (cap.Plugins ?? null) : null;
}

const quiet = (p: Promise<unknown> | undefined) => {
  p?.catch(() => {});
};

// --- Haptics -------------------------------------------------------------------

/** Vibrate: a number (ms) or a pattern, mapped to the closest native feel. */
export function vibrate(pattern: number | number[]) {
  const h = plugins()?.Haptics;
  if (h) {
    if (Array.isArray(pattern)) quiet(h.notification({ type: pattern.length > 3 ? 'SUCCESS' : 'WARNING' }));
    else quiet(h.impact({ style: pattern <= 10 ? 'LIGHT' : pattern <= 30 ? 'MEDIUM' : 'HEAVY' }));
    return;
  }
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Not supported (e.g. iOS Safari).
  }
}

// --- Storage backup --------------------------------------------------------------

const PREFIX = 'dontdie_';

/** Mirror a saved value to native storage, which iOS doesn't clear. */
export function backup(key: string, value: string) {
  if (!key.startsWith(PREFIX)) return;
  quiet(plugins()?.Preferences?.set({ key, value }));
}

/** Forget the native backup of every saved value (RESET PROGRESS). */
export async function clearBackup() {
  const prefs = plugins()?.Preferences;
  if (!prefs) return;
  try {
    const { keys } = await prefs.keys();
    for (const key of keys) if (key.startsWith(PREFIX)) await prefs.remove({ key });
  } catch {
    // Nothing to clear.
  }
}

/**
 * At boot: if the web view lost its storage but the native backup still has
 * the save, put it back and reload once. Returns true if it reloads.
 */
export async function restoreBackup(): Promise<boolean> {
  const prefs = plugins()?.Preferences;
  if (!prefs) return false;
  try {
    const { keys } = await prefs.keys();
    let restored = 0;
    for (const key of keys) {
      if (!key.startsWith(PREFIX) || localStorage.getItem(key) !== null) continue;
      const { value } = await prefs.get({ key });
      if (value === null) continue;
      localStorage.setItem(key, value);
      restored++;
    }
    if (restored > 0) {
      location.reload();
      return true;
    }
  } catch {
    // No backup to restore: carry on with what's there.
  }
  return false;
}

// --- The app shell ------------------------------------------------------------------

/** Running as the Android app. */
export const isAndroid = () => Capacitor.getPlatform() === 'android';

/**
 * Android's back button / back gesture. With a listener the app no longer
 * closes by itself: the game decides (pause, a screen back, leave).
 */
export function onBackButton(fn: () => void) {
  quiet(plugins()?.App?.addListener('backButton', fn));
}

/** The app went to the background (home, app switcher, a call) or came back. */
export function onAppState(fn: (active: boolean) => void) {
  quiet(plugins()?.App?.addListener('appStateChange', (s) => fn(s.isActive)));
}

/** Back on the main menu: send the app to the background, like the home button. */
export function leaveApp() {
  quiet(plugins()?.App?.minimizeApp());
}

// --- Share -----------------------------------------------------------------------

export type ShareResult = 'shared' | 'copied' | 'failed';

/** Share an image (when the platform can) with a line of text. */
export async function share(text: string, image?: Blob): Promise<ShareResult> {
  try {
    // Android's web view has no navigator.share: the native sheet, with the
    // card saved as a file first so it goes along.
    const p = plugins();
    if (p?.Share && isAndroid()) {
      const files = image && p.Filesystem ? [(await p.Filesystem.writeFile({ path: 'duckwise.png', data: await base64(image), directory: 'CACHE' })).uri] : undefined;
      await p.Share.share({ title: 'DUCKWISE', text, files });
      return 'shared';
    }
    if (typeof navigator.share === 'function') {
      const file = image ? new File([image], 'dont-die.png', { type: 'image/png' }) : null;
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ text, files: [file] });
      else await navigator.share({ text });
      return 'shared';
    }
    const native = plugins()?.Share;
    if (native) {
      await native.share({ title: 'DUCKWISE', text });
      return 'shared';
    }
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch (e) {
    // Closing the share sheet is not an error worth showing.
    return (e as Error)?.name === 'AbortError' ? 'shared' : 'failed';
  }
}

function base64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] ?? '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

// --- Leaderboards ----------------------------------------------------------------

export type Board = 'survival' | 'daily' | 'stars';

/** Game Center leaderboard ids (set up in App Store Connect). */
const BOARD_IDS: Record<Board, string> = {
  survival: 'duckwise.survival',
  daily: 'duckwise.daily',
  stars: 'duckwise.stars',
};

/** True when there are real leaderboards to show (the native app). */
export const hasLeaderboards = () => !!plugins()?.GameCenter;

export function submitScore(board: Board, score: number) {
  quiet(plugins()?.GameCenter?.submitScore({ leaderboardId: BOARD_IDS[board], score: Math.floor(score) }));
}

export function showLeaderboard(board: Board) {
  quiet(plugins()?.GameCenter?.showLeaderboard({ leaderboardId: BOARD_IDS[board] }));
}

// --- Native prompts: notification permission and the rating ---------------------
//
// Both are system dialogs, so they only ever come up at a calm moment (the
// menu or the level map, see calmMoment) and never during a run or on a death
// card. At most one per app session. A small record of what was asked is
// kept with the save.
//
// The reminders never go straight to the system dialog: UIScene first shows a
// small card in the game (reminderCardDue / answerReminders), and only YES
// opens the system dialog. NOT NOW asks again after a week at the earliest.

const ASKED_KEY = 'dontdie_native_asked';
const asked: { notifications?: boolean; review?: string; notBefore?: number } = (() => {
  try {
    return JSON.parse(localStorage.getItem(ASKED_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
})();

function rememberAsked() {
  const value = JSON.stringify(asked);
  try {
    localStorage.setItem(ASKED_KEY, value);
  } catch {
    // The worst case is asking again.
  }
  backup(ASKED_KEY, value);
}

const want = { notifications: false, review: false };
let promptedThisSession = false;

/**
 * The player just claimed a streak day or finished a Daily Run: a good time to
 * offer the reminders (the card comes at the next calm moment, never on first
 * launch, and not again until the player has answered).
 */
export function offerReminders() {
  if (!asked.notifications) want.notifications = true;
}

/**
 * A great moment (a 3-star clear, a new Survival record): ask for an App Store
 * rating at the next calm moment, once per app version. iOS itself also caps
 * the prompt at three times a year.
 */
export function offerReview() {
  want.review = true;
}

/** The menu or the level map is showing and nothing is moving: show the pending rating prompt (if the reminders card isn't taking this session's one slot). */
export function calmMoment() {
  const p = plugins();
  if (!p || promptedThisSession) return;
  if (want.review && p.InAppReview) {
    want.review = false;
    void (async () => {
      const version = (await p.App?.getInfo().catch(() => null))?.version ?? '?';
      if (asked.review === version) return;
      promptedThisSession = true;
      asked.review = version;
      rememberAsked();
      quiet(p.InAppReview?.requestReview());
    })();
  }
}

const WEEK_MS = 7 * 86_400_000;

/**
 * Should UIScene show the "remind me?" card now? Only in the native app, when
 * a claim or Daily Run asked for it, the player hasn't answered YES, the
 * reminders switch is on, a NOT NOW is over a week old, the system hasn't
 * decided already, and nothing else was asked this session.
 */
export async function reminderCardDue(): Promise<boolean> {
  const ln = plugins()?.LocalNotifications;
  if (!ln || !want.notifications || promptedThisSession || asked.notifications) return false;
  if (reminderSource && !reminderSource().enabled) return false;
  if (asked.notBefore && Date.now() < asked.notBefore) return false;
  try {
    const { display } = await ln.checkPermissions();
    if (display === 'granted') syncReminders();
    if (display === 'granted' || display === 'denied') {
      // Nothing to ask: already allowed, or the system won't show the dialog again.
      want.notifications = false;
      return false;
    }
  } catch {
    return false;
  }
  return !promptedThisSession;
}

/** The card is on screen: that is this session's one prompt. */
export function reminderCardShown() {
  want.notifications = false;
  promptedThisSession = true;
}

/** The player's answer: YES opens the system dialog, NOT NOW waits a week. */
export function answerReminders(yes: boolean) {
  if (!yes) {
    asked.notBefore = Date.now() + WEEK_MS;
    rememberAsked();
    return;
  }
  asked.notifications = true;
  rememberAsked();
  plugins()
    ?.LocalNotifications?.requestPermissions()
    .then((r) => r.display === 'granted' && syncReminders())
    .catch(() => {});
}

// --- Local notifications: the Daily Run and the streak ---------------------------
//
// The Daily Run changes at midnight UTC (game/daily.ts), so every reminder is
// placed inside the UTC day it is about, at a friendly local time:
//   YOUR DAILY RUN IS READY   ~18:00 local, today (if not played yet) and the
//                             next two days; a player who stops coming back
//                             stops hearing from the game after that.
//   YOUR STREAK IS WAITING    ~20:00 local on the last day the streak can be
//                             saved, only for a streak of 2+ days. Calm
//                             wording on purpose: facts, no guilt or urgency.
// The whole plan is rebuilt (cancel + schedule) whenever something changes:
// at launch, back from the background, after a Daily Run, after a claim, and
// when the player flips the reminders switch (save.setReminders).

/** What progress knows, for planning the reminders. */
export interface ReminderState {
  /** The player's reminders switch (save.reminders): off means nothing is scheduled. */
  enabled: boolean;
  /** Today's UTC day number (game/daily.ts dayNumber). */
  today: number;
  /** Today's Daily Run has been played. */
  playedToday: boolean;
  /** The current streak (consecutive claimed days), 0 if none. */
  streak: number;
  /** The last UTC day the streak can still be claimed on. */
  streakDeadline: number;
  /** The Daily Run's twist on a day, e.g. 'SAW STORM'. */
  twist(day: number): string;
}

const DAY_MS = 86_400_000;
const HOUR = 3_600_000;
const READY_IDS = [7101, 7102, 7103];
const STREAK_ID = 7110;

/** The moment it is hour:min local time inside UTC day `day` (each UTC day holds one). */
function localTimeIn(day: number, hour: number, min = 0): number {
  const start = day * DAY_MS;
  for (const probe of [start, start + DAY_MS - 1]) {
    const d = new Date(probe);
    d.setHours(hour, min, 0, 0);
    if (d.getTime() >= start && d.getTime() < start + DAY_MS) return d.getTime();
  }
  return start + DAY_MS / 2;
}

const clockTime = (ms: number) =>
  new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toUpperCase();

/** The reminders to have scheduled right now (pure: easy to test). */
export function planReminders(s: ReminderState, now = Date.now()) {
  const out: { id: number; title: string; body: string; at: number }[] = [];
  if (!s.enabled) return out;
  READY_IDS.forEach((id, i) => {
    const day = s.today + i;
    if (i === 0 && s.playedToday) return;
    const start = day * DAY_MS;
    // 18:00 local, but never in the day's first hour or its last three.
    const at = Math.max(start + HOUR, Math.min(localTimeIn(day, 18), start + DAY_MS - 3 * HOUR));
    if (at <= now + 60_000) return;
    out.push({ id, title: 'YOUR DAILY RUN IS READY', body: `TODAY: ${s.twist(day)}. SAME TRACK FOR EVERYONE.`, at });
  });

  if (s.streak >= 2 && s.streakDeadline >= s.today) {
    const end = (s.streakDeadline + 1) * DAY_MS;
    // 20:00 local if that is a sensible while before the deadline, else three
    // hours before it; never at night.
    const fits = (t: number) => {
      const h = new Date(t).getHours();
      return t >= end - 14 * HOUR && t <= end - HOUR && h >= 8 && h < 22;
    };
    const at = [localTimeIn(s.streakDeadline, 20), end - 3 * HOUR].find(fits);
    if (at !== undefined && at > now + 60_000) {
      out.push({
        id: STREAK_ID,
        title: 'YOUR STREAK IS WAITING',
        body: `DAY ${s.streak + 1} IS READY IN DAILY UNTIL ${clockTime(end)}. YOUR ${s.streak}-DAY STREAK GOES ON.`,
        at,
      });
    }
  }
  return out;
}

let reminderSource: (() => ReminderState) | null = null;
let reminderQueue: Promise<unknown> = Promise.resolve();

/** progress gives the bridge a way to read its state; plans the reminders right away. */
export function setReminderSource(source: () => ReminderState) {
  const first = !reminderSource;
  reminderSource = source;
  syncReminders();
  // Back from the background: the day may have changed.
  if (first && plugins()) document.addEventListener('visibilitychange', () => !document.hidden && syncReminders());
}

/** Rebuild the scheduled reminders from the current state (native app, permission given). */
export function syncReminders() {
  const ln = plugins()?.LocalNotifications;
  const source = reminderSource;
  if (!ln || !source) return;
  // One rebuild at a time, so an older plan can never land after a newer one.
  reminderQueue = reminderQueue
    .then(async () => {
      const state = source();
      const all = { notifications: [...READY_IDS, STREAK_ID].map((id) => ({ id })) };
      // Switched off: whatever was planned is cancelled (no permission needed for that).
      if (!state.enabled) return ln.cancel(all);
      if ((await ln.checkPermissions()).display !== 'granted') return;
      await ln.cancel(all);
      const plan = planReminders(state);
      if (plan.length === 0) return;
      await ln.schedule({
        // (Android: no exact alarms; Google Play keeps those for alarm clocks.
        // A reminder a few minutes late is fine.)
        notifications: plan.map((n) => ({ id: n.id, title: n.title, body: n.body, schedule: { at: new Date(n.at), allowWhileIdle: !isAndroid() } })),
      });
    })
    .catch(() => {});
}

// --- Rewarded ads (a hook for later) ---------------------------------------------
//
// Nothing shows ads yet. When a rewarded-video plugin is added, the death
// card could offer "WATCH AN AD TO CONTINUE" next to the duck price: call
// showRewardedAd('continue') and, if it resolves true, emit EV.continueRun
// with 'ad' (GameScene then skips the duck price).

export type AdPlacement = 'continue';

/** True when a rewarded ad could be shown right now. Always false on the web. */
export async function rewardedAdReady(placement: AdPlacement): Promise<boolean> {
  try {
    return !!(await plugins()?.RewardedAds?.isReady({ placement }))?.ready;
  } catch {
    return false;
  }
}

/** Show a rewarded ad. Resolves true only if it was watched to the end; on the web, false. */
export async function showRewardedAd(placement: AdPlacement): Promise<boolean> {
  try {
    return !!(await plugins()?.RewardedAds?.show({ placement }))?.rewarded;
  } catch {
    return false;
  }
}
