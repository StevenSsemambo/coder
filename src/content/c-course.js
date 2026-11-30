// C course: Structured Programming in C (module TTSD113).
// The roadmap, the interpreter limits and the lesson style are in docs/C-TRACK.md.
// NOTE: the lesson order is a standard Structured Programming syllabus. It must be mapped to the official
// module outline before this pack is used for assessed work.
import { level1 } from './c/level1.js';
import { level2 } from './c/level2.js';
import { loopLessons } from './c/loops.js';
import { functionLessons } from './c/functions.js';
import { arrayLessons } from './c/arrays.js';
import { stringLessons } from './c/strings.js';
import { pointerLessons } from './c/pointers.js';
import { proLessons } from './c/pro.js';
import { level7Lessons } from './c/level7.js';

export const cCourse = {
  id: 'c-structured',
  language: 'c',
  title: 'C, Part 1: The Basics',
  subtitle: 'Variables, decisions, loops, functions, arrays and strings. Start here.',
  lessons: [...level1, ...level2, ...loopLessons, ...functionLessons, ...arrayLessons, ...stringLessons, ...pointerLessons, ...proLessons, ...level7Lessons],
};
