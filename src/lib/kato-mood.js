// How Kato feels, from how the learner is doing. Pure rules (no DOM, no storage), so they are easy to test and tune.
//   goal reached today        -> cheer
//   practised today           -> happy
//   1 day away (or brand new) -> happy
//   2 days away               -> sleepy
//   3 to 6 days away          -> sad
//   7 or more days away       -> cry
import { dayKey } from './storage.js';

export const SLEEPY_AFTER = 2;
export const SAD_AFTER = 3;
export const CRY_AFTER = 7;

export function daysAway(days = [], now = new Date()) {
  if (!days.length) return 0;
  const last = [...days].sort().at(-1);
  const a = new Date(`${dayKey(now)}T00:00:00`);
  const b = new Date(`${last}T00:00:00`);
  return Math.max(0, Math.round((a - b) / 86400000));
}

/** { mood, line } where `line` is the key of Kato's lines to use. */
export function katoMood({ days = [], goalReached = false, started = true, now = new Date() } = {}) {
  if (!started) return { mood: 'happy', line: 'ready' };
  const away = daysAway(days, now);
  if (away === 0) return goalReached ? { mood: 'cheer', line: 'goal' } : { mood: 'happy', line: 'back' };
  if (away >= CRY_AFTER) return { mood: 'cry', line: 'cry' };
  if (away >= SAD_AFTER) return { mood: 'sad', line: 'sad' };
  if (away >= SLEEPY_AFTER) return { mood: 'sleepy', line: 'sleepy' };
  return { mood: 'happy', line: 'back' };
}
