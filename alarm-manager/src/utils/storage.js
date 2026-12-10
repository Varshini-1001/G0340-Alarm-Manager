// Saved progress, settings and local leaderboard. Everything lives in this browser's LocalStorage;
// if storage is unavailable the game keeps working from memory for the session.
import { LEVEL_COUNT } from '../game/levels/index.js';

const KEY = 'alarm-manager:save:v1';
export const DEFAULT_SETTINGS = { master: 0.8, music: 0.6, sfx: 0.8, muted: false, quality: 'high', particles: true, shake: true };

export const ACHIEVEMENTS = [
  { id: 'first-hack', name: 'First Breach', text: 'Hack your first terminal' },
  { id: 'silent-entry', name: 'Silent Entry', text: 'Complete The Silent Entry' },
  { id: 'breach', name: 'Beam Dancer', text: 'Complete Security Breach' },
  { id: 'shadow', name: 'Shadow Broker', text: 'Complete The Shadow Network' },
  { id: 'lockdown', name: 'Lockdown Breaker', text: 'Complete Lockdown Protocol' },
  { id: 'neutralized', name: 'System Neutralized', text: 'Shut down the central alarm' },
  { id: 'ghost', name: 'Ghost', text: 'Finish a level with zero detections' },
  { id: 'cool-head', name: 'Cool Head', text: 'Finish a level without the alarm leaving Safe' },
];
const RANK = { S: 4, A: 3, B: 2, C: 1 };
const blank = () => ({ version: 1, started: false, unlocked: 1, lastLevel: 1, levels: {}, achievements: [], runs: [], agent: 'Agent', settings: { ...DEFAULT_SETTINGS } });
let memory = null;

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      return { ...blank(), ...d, unlocked: Math.max(1, Math.min(LEVEL_COUNT, d.unlocked || 1)), settings: { ...DEFAULT_SETTINGS, ...(d.settings || {}) } };
    }
  } catch { /* fall through to memory */ }
  return memory || blank();
}
export function persist(save) {
  memory = save;
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode or blocked storage */ }
  return save;
}
export const resetProgress = (save) => persist({ ...blank(), settings: save.settings, agent: save.agent });

/** Merge a finished mission into the save. Returns the new save plus what changed. */
export function recordResult(save, r) {
  const prev = save.levels[r.levelId];
  const isBest = !prev || r.score > prev.bestScore;
  const level = {
    completed: true, plays: (prev?.plays || 0) + 1,
    bestScore: Math.max(prev?.bestScore || 0, r.score),
    bestTime: prev ? Math.min(prev.bestTime, r.time) : r.time,
    fewestDetections: prev ? Math.min(prev.fewestDetections, r.detections) : r.detections,
    rank: prev && RANK[prev.rank] > RANK[r.rank] ? prev.rank : r.rank,
  };
  const unlocked = Math.max(save.unlocked, Math.min(LEVEL_COUNT, r.levelId + 1));
  const newAchievements = r.achievements.filter((a) => !save.achievements.includes(a));
  const run = { agent: save.agent, levelId: r.levelId, score: r.score, rank: r.rank, time: r.time, detections: r.detections, at: Date.now() };
  const runs = [...save.runs, run].sort((a, b) => b.score - a.score).slice(0, 20);
  const next = { ...save, started: true, unlocked, lastLevel: Math.min(LEVEL_COUNT, r.levelId + 1), levels: { ...save.levels, [r.levelId]: level },
    achievements: [...save.achievements, ...newAchievements], runs };
  return { save: next, isBest, unlockedNow: unlocked > save.unlocked ? unlocked : null, newAchievements };
}

export function totals(save) {
  const ls = Object.values(save.levels);
  const cleared = ls.filter((l) => l.completed).length;
  const avg = ls.length ? ls.reduce((a, l) => a + RANK[l.rank], 0) / ls.length : 0;
  return { cleared, score: ls.reduce((a, l) => a + l.bestScore, 0), time: ls.reduce((a, l) => a + l.bestTime, 0),
    detections: ls.reduce((a, l) => a + l.fewestDetections, 0), rank: cleared ? ['C', 'C', 'B', 'A', 'S'][Math.round(avg)] : '-' };
}
