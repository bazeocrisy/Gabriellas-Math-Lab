// Picks the day for this page (set on <html data-day="...">) and exposes its skills and problems.
import { DAYS } from './days.js';
export { specFor } from './helpers.js';
export { DAYS, DAY_ORDER } from './days.js';
export const DAY_KEY = (typeof document !== 'undefined' && document.documentElement.dataset.day) || 'monday';
export const DAY = DAYS[DAY_KEY];
export const SKILLS = DAY.skills, PROBLEMS = DAY.problems;
export const skillById = (id) => SKILLS.find((s) => s.id === id);
export const problemById = (id) => PROBLEMS.find((p) => p.id === Number(id));
