import { MATH_HK1_PPCT_LESSONS } from './mathPpctHk1';
import { MATH_HK2_PPCT_LESSONS } from './mathPpctHk2';
import { VIETNAMESE_HK1_LESSONS } from './vietnameseHk1';
import { VIETNAMESE_HK2_LESSONS } from './vietnameseHk2';
import { ENGLISH_HK1_LESSONS } from './englishHk1';
import { ENGLISH_HK2_LESSONS } from './englishHk2';
import { WeekLesson } from '../types';

export const ALL_MATH_LESSONS: WeekLesson[] = [...MATH_HK1_PPCT_LESSONS, ...MATH_HK2_PPCT_LESSONS];
export const ALL_VIETNAMESE_LESSONS: WeekLesson[] = [...VIETNAMESE_HK1_LESSONS, ...VIETNAMESE_HK2_LESSONS];
export const ALL_ENGLISH_LESSONS: WeekLesson[] = [...ENGLISH_HK1_LESSONS, ...ENGLISH_HK2_LESSONS];
export const ALL_CURRICULUM_LESSONS: WeekLesson[] = [
  ...ALL_MATH_LESSONS,
  ...ALL_VIETNAMESE_LESSONS,
  ...ALL_ENGLISH_LESSONS,
];
