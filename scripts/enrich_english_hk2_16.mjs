// scripts/enrich_english_hk2_16.mjs
import fs from 'fs';
import path from 'path';

const engHk2Path = path.resolve('src/data/englishHk2.ts');
const rawText = fs.readFileSync(engHk2Path, 'utf-8');

// Strip TypeScript declaration to eval the array safely
const arrayCode = rawText
  .replace(/import[\s\S]*?export const ENGLISH_HK2_LESSONS:[^=]*=\s*/, '')
  .replace(/;\s*$/, '');

const lessons = eval(arrayCode);
console.log(`Loaded ${lessons.length} English HK2 lessons.`);

const weekTopicsHk2 = [
  { week: 19, unit: 'Unit 11', theme: 'Rooms and Address', words: ['living room', 'bedroom', 'kitchen', 'bathroom', 'street', 'village'] },
  { week: 20, unit: 'Unit 11', theme: 'Things in my house & Prepositions', words: ['in', 'on', 'under', 'behind', 'next to', 'table', 'chair'] },
  { week: 21, unit: 'Unit 12', theme: 'Jobs', words: ['teacher', 'doctor', 'nurse', 'farmer', 'driver', 'worker', 'police officer'] },
  { week: 22, unit: 'Unit 12', theme: 'Workplaces', words: ['hospital', 'school', 'farm', 'factory', 'police station', 'office'] },
  { week: 23, unit: 'Unit 13', theme: 'Appearance', words: ['tall', 'short', 'slim', 'strong', 'big', 'young', 'old'] },
  { week: 24, unit: 'Unit 13', theme: 'Comparisons', words: ['taller', 'shorter', 'stronger', 'slimmer', 'bigger', 'older'] },
  { week: 25, unit: 'Unit 14', theme: 'Daily activities (What are you doing?)', words: ['watching TV', 'reading a book', 'cooking dinner', 'drawing a picture'] },
  { week: 26, unit: 'Unit 14', theme: 'Present Continuous (He/She is...)', words: ['playing badminton', 'listening to music', 'cleaning the room', 'washing clothes'] },
  { week: 27, unit: 'Unit 15', theme: 'At the dining table (Food & Drink)', words: ['rice', 'fish', 'chicken', 'bread', 'milk', 'water', 'noodles'] },
  { week: 28, unit: 'Review 3', theme: 'Mid-term 2 Review', words: ['family', 'house', 'job', 'appearance', 'activity', 'food'] },
  { week: 29, unit: 'Unit 16', theme: 'Weather', words: ['sunny', 'rainy', 'cloudy', 'windy', 'snowy', 'stormy', 'hot', 'cold'] },
  { week: 30, unit: 'Unit 17', theme: 'In the city (Prices: How much is it?)', words: ['twenty thousand dong', 'fifty thousand dong', 'T-shirt', 'skirt', 'cap'] },
  { week: 31, unit: 'Unit 17', theme: 'Places in the city', words: ['bakery', 'pharmacy', 'bookshop', 'supermarket', 'cinema', 'swimming pool'] },
  { week: 32, unit: 'Unit 18', theme: 'At the zoo (Animals)', words: ['monkey', 'elephant', 'tiger', 'zebra', 'bear', 'crocodile', 'kangaroo'] },
  { week: 33, unit: 'Unit 18', theme: 'Why do you like animals?', words: ['funny', 'cute', 'friendly', 'fast', 'beautiful', 'scary'] },
  { week: 34, unit: 'Unit 19 & 20', theme: 'Special days & Summer camp', words: ["Children's Day", "Teachers' Day", 'campfire', 'tent', 'swim in the sea'] },
  { week: 35, unit: 'Review 4', theme: 'Comprehensive End-of-Year Test', words: ['summer', 'vacation', 'holiday', 'review', 'English', 'grade 4'] }
];

function enrichEnglishHk2Lesson(lesson) {
  const week = lesson.week;
  const currentCount = lesson.questions.length;
  const target = 16;
  const needed = target - currentCount;
  if (needed <= 0) return;

  const meta = weekTopicsHk2.find(m => m.week === week) || weekTopicsHk2[0];

  for (let i = 1; i <= needed; i++) {
    const isAdv = i % 3 === 0;
    const isReorder = i % 4 === 0;
    const isFill = i % 4 === 1;
    const isMcq = !isReorder && !isFill;

    if (isReorder) {
      const w0 = meta.words[0] || 'English';
      lesson.questions.push({
        id: `e-w${week}-ext${i}`,
        subject: 'english',
        semester: 'hk2',
        week,
        topic: `Sắp xếp câu (${meta.unit})`,
        level: isAdv ? 'advanced' : 'basic',
        type: 'reorder',
        prompt: `Sắp xếp các từ thành câu hoàn chỉnh về chủ đề ${meta.theme}:`,
        speakText: `There is a ${w0} in my house.`,
        options: ['There', 'is', 'a', w0, 'in', 'my', 'house', '.'],
        answer: `There is a ${w0} in my house .`,
        acceptableAnswers: [`There is a ${w0} in my house.`],
        hint: 'Cấu trúc bắt đầu bằng "There is a...", kết thúc bằng dấu chấm.',
        explanation: `"There is a ${w0} in my house." (Có một ${w0} trong nhà mình).`
      });
    } else if (isFill) {
      const correctWord = meta.words[i % meta.words.length];
      lesson.questions.push({
        id: `e-w${week}-ext${i}`,
        subject: 'english',
        semester: 'hk2',
        week,
        topic: `Điền từ (${meta.unit})`,
        level: isAdv ? 'advanced' : 'basic',
        type: 'fill',
        prompt: `Complete the sentence with a word related to ${meta.theme}: "${correctWord}"`,
        speakText: `${correctWord}`,
        answer: correctWord,
        acceptableAnswers: [correctWord.toLowerCase()],
        hint: `Từ vựng chủ điểm: ${correctWord}.`,
        explanation: `Từ vựng chính xác là: "${correctWord}".`
      });
    } else {
      const correctWord = meta.words[i % meta.words.length];
      const distractors = ['pencil', 'Monday', 'breakfast', 'yellow', 'morning'].filter(d => d !== correctWord).slice(0, 3);
      const options = [correctWord, ...distractors].sort(() => Math.random() - 0.5);
      lesson.questions.push({
        id: `e-w${week}-ext${i}`,
        subject: 'english',
        semester: 'hk2',
        week,
        topic: `Trắc nghiệm (${meta.unit})`,
        level: isAdv ? 'advanced' : 'basic',
        type: 'mcq',
        prompt: `Choose the correct word for ${meta.theme}: "I can see a ______."`,
        speakText: `I can see a ${correctWord}.`,
        options,
        answer: correctWord,
        hint: `Chọn từ vựng đúng chủ điểm ${meta.theme}.`,
        explanation: `Đáp án đúng là "${correctWord}".`
      });
    }
  }
}

// Enrich each lesson
for (const lesson of lessons) {
  enrichEnglishHk2Lesson(lesson);
  console.log(`English HK2 Week ${lesson.week}: now has ${lesson.questions.length} questions.`);
}

// Write back englishHk2.ts
const newEngHk2Content = `import { WeekLesson } from '../types';

export const ENGLISH_HK2_LESSONS: WeekLesson[] = [
` + lessons.map(l => {
  return `  {
    id: ${JSON.stringify(l.id)},
    subject: 'english',
    semester: 'hk2',
    week: ${l.week},
    title: ${JSON.stringify(l.title)},
    topic: ${JSON.stringify(l.topic)},
    summary: ${JSON.stringify(l.summary)},
    questions: ${JSON.stringify(l.questions, null, 6).replace(/\\n/g, '\\n')}
  }`;
}).join(',\n') + `
];
`;

fs.writeFileSync(engHk2Path, newEngHk2Content, 'utf-8');
console.log(`Successfully updated src/data/englishHk2.ts: 17 lessons × 16 questions = ${17 * 16} total questions!`);
