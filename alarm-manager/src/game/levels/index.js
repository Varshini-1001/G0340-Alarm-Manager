import level1 from './level1.js';
import level2 from './level2.js';
import level3 from './level3.js';
import level4 from './level4.js';
import level5 from './level5.js';

export const LEVELS = [level1, level2, level3, level4, level5];
export const LEVEL_COUNT = LEVELS.length;
export const getLevel = (id) => JSON.parse(JSON.stringify(LEVELS.find((l) => l.id === id) || LEVELS[0]));
// Light metadata for menus.
export const LEVEL_META = LEVELS.map((l) => ({
  id: l.id, name: l.name, difficulty: l.difficulty, blurb: l.blurb, theme: l.theme, par: l.par, timeLimit: l.timeLimit || 0,
  objectives: l.terminals.filter((t) => t.objective).length,
}));
