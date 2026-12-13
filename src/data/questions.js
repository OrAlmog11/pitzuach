import { LEVEL_1_QUESTIONS } from './questions-level1.js';
import { LEVEL_2_QUESTIONS } from './questions-level2.js';
import { LEVEL_3_QUESTIONS } from './questions-level3.js';
import { LEVEL_4_QUESTIONS } from './questions-level4.js';
import { LEVEL_5_QUESTIONS } from './questions-level5.js';
import { SE_OS_QUESTIONS } from './questions-se-os.js';
import { SE_OOP_QUESTIONS } from './questions-se-oop.js';
import { SE_NETSEC_QUESTIONS } from './questions-se-netsec.js';

export const QUESTIONS = [
  ...LEVEL_1_QUESTIONS,
  ...LEVEL_2_QUESTIONS,
  ...LEVEL_3_QUESTIONS,
  ...LEVEL_4_QUESTIONS,
  ...LEVEL_5_QUESTIONS,
  ...SE_OS_QUESTIONS,
  ...SE_OOP_QUESTIONS,
  ...SE_NETSEC_QUESTIONS,
];

export function getQuestionById(id) {
  return QUESTIONS.find((q) => q.id === id);
}

export function getQuestionsByLevel(levelId) {
  return QUESTIONS.filter((q) => q.level === levelId).sort((a, b) => a.order - b.order);
}

export function getNextQuestionInOrder(currentId) {
  const idx = QUESTIONS.findIndex((q) => q.id === currentId);
  if (idx === -1 || idx + 1 >= QUESTIONS.length) return null;
  return QUESTIONS[idx + 1];
}
