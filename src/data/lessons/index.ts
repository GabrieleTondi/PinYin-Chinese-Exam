import unit00 from './unit-00-phonetics.json';
import lesson01 from './lesson-01.json';
import lesson02 from './lesson-02.json';
import lesson03 from './lesson-03.json';
import lesson04 from './lesson-04.json';
import lesson05 from './lesson-05.json';
import lesson06 from './lesson-06.json';
import lesson07 from './lesson-07.json';
import lesson08 from './lesson-08.json';
import lesson09 from './lesson-09.json';
import lesson10 from './lesson-10.json';
import lesson11 from './lesson-11.json';
import lesson12 from './lesson-12.json';
import lesson13 from './lesson-13.json';
import lesson14 from './lesson-14.json';
import type { Exercise, GrammarPoint, LessonData, VocabItem } from '../types';

export const LESSONS: LessonData[] = [
  unit00,
  lesson01,
  lesson02,
  lesson03,
  lesson04,
  lesson05,
  lesson06,
  lesson07,
  lesson08,
  lesson09,
  lesson10,
  lesson11,
  lesson12,
  lesson13,
  lesson14,
] as LessonData[];

export const ALL_VOCAB: VocabItem[] = LESSONS.flatMap((l) => l.vocab);

export const ALL_GRAMMAR: GrammarPoint[] = LESSONS.flatMap((l) => l.grammar);

export const ALL_EXERCISES: Exercise[] = LESSONS.flatMap((l) => l.exercises);

export function getLessonByNumber(num: number): LessonData | undefined {
  return LESSONS.find((l) => l.number === num);
}

export function getGrammarById(id: string): GrammarPoint | undefined {
  return ALL_GRAMMAR.find((g) => g.id === id);
}
