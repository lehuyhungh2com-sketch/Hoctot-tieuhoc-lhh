// scripts/enrich_english_16.mjs
import fs from 'fs';
import path from 'path';

const engFile = path.resolve('src/data/englishHk1.ts');
let content = fs.readFileSync(engFile, 'utf-8');

// Parse lessons from englishHk1.ts
// We will look for each week from week 1 to 18
const weekTopics = [
  { week: 1, unit: 'Unit 1', theme: 'Countries and Greetings', words: ['Viet Nam', 'America', 'England', 'Japan', 'Australia', 'Malaysia'] },
  { week: 2, unit: 'Unit 1', theme: 'He/She is from...', words: ['Tokyo', 'London', 'Ha Noi', 'Sydney', 'Kuala Lumpur'] },
  { week: 3, unit: 'Unit 2', theme: 'Telling time', words: ["seven o'clock", 'half past six', 'fifteen', 'forty-five', 'morning', 'afternoon'] },
  { week: 4, unit: 'Unit 2', theme: 'Daily routines', words: ['get up', 'have breakfast', 'go to school', 'have lunch', 'go to bed', 'do homework'] },
  { week: 5, unit: 'Unit 3', theme: 'Days of the week', words: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
  { week: 6, unit: 'Unit 3', theme: 'Weekend activities', words: ['go swimming', 'visit grandparents', 'listen to music', 'play football', 'watch TV'] },
  { week: 7, unit: 'Unit 4', theme: 'Months of the year', words: ['January', 'March', 'May', 'July', 'September', 'October', 'December'] },
  { week: 8, unit: 'Unit 4', theme: 'Party food and drinks', words: ['lemonade', 'orange juice', 'chips', 'pizza', 'grapes', 'water', 'cake'] },
  { week: 9, unit: 'Unit 5', theme: 'Abilities (What can you do?)', words: ['swim', 'dance', 'sing', 'ride a bike', 'play the guitar', 'cook'] },
  { week: 10, unit: 'Unit 5', theme: 'Can you...?', words: ['roller skate', 'play badminton', 'draw', 'speak English'] },
  { week: 11, unit: 'Review 1', theme: 'Mid-term 1 Review', words: ['country', 'time', 'routine', 'birthday', 'ability'] },
  { week: 12, unit: 'Unit 6', theme: 'School location', words: ['in the mountains', 'in the city', 'in the village', 'in the town'] },
  { week: 13, unit: 'Unit 6', theme: 'School rooms and facilities', words: ['computer room', 'library', 'playground', 'art room', 'music room', 'garden'] },
  { week: 14, unit: 'Unit 7', theme: 'School subjects', words: ['Maths', 'English', 'Science', 'IT', 'Art', 'Music', 'PE', 'Vietnamese'] },
  { week: 15, unit: 'Unit 7', theme: 'Timetable and schedule', words: ['on Mondays', 'on Wednesdays', 'on Fridays', 'every school day'] },
  { week: 16, unit: 'Unit 8', theme: 'Favourite subjects and reasons', words: ['because', 'sing songs', 'draw pictures', 'learn English', 'do sports'] },
  { week: 17, unit: 'Unit 9', theme: 'Sports Day', words: ['Sports Day', 'in November', 'play table tennis', 'take part in', 'running race'] },
  { week: 18, unit: 'Unit 10', theme: 'Break-time activities & Term 1', words: ['play chess', 'chat with friends', 'hide-and-seek', 'blind man\'s buff', 'campsite'] }
];

function generateExtraEnglish(weekNum, countNeeded) {
  const meta = weekTopics[weekNum - 1] || weekTopics[0];
  const newQuestions = [];

  for (let i = 1; i <= countNeeded; i++) {
    const isAdv = i % 3 === 0;
    const isReorder = i % 4 === 0;
    const isFill = i % 4 === 1;
    const isMcq = !isReorder && !isFill;

    if (isReorder) {
      newQuestions.push({
        id: `e-w${weekNum}-gen${i}`,
        subject: 'english',
        semester: 'hk1',
        week: weekNum,
        topic: `Sắp xếp câu (${meta.unit})`,
        level: isAdv ? 'advanced' : 'basic',
        type: 'reorder',
        prompt: `Sắp xếp các từ sau thành câu hoàn chỉnh về chủ đề ${meta.theme}:`,
        speakText: `I like learning ${meta.words[0] || 'English'} at school.`,
        options: ['like', 'I', 'learning', meta.words[0] || 'English', 'at', 'school', '.'],
        answer: `I like learning ${meta.words[0] || 'English'} at school .`,
        acceptableAnswers: [`I like learning ${meta.words[0] || 'English'} at school.`],
        hint: 'Bắt đầu bằng chủ ngữ "I like...", kết thúc bằng dấu chấm câu.',
        explanation: `Câu hoàn chỉnh: "I like learning ${meta.words[0] || 'English'} at school." (Mình thích học ${meta.words[0] || 'tiếng Anh'} ở trường).`
      });
    } else if (isFill) {
      newQuestions.push({
        id: `e-w${weekNum}-gen${i}`,
        subject: 'english',
        semester: 'hk1',
        week: weekNum,
        topic: `Từ vựng & Điền từ (${meta.unit})`,
        level: isAdv ? 'advanced' : 'basic',
        type: 'fill',
        prompt: `Hoàn thành từ còn thiếu liên quan đến ${meta.theme}: "${meta.words[i % meta.words.length]}"`,
        speakText: `${meta.words[i % meta.words.length]}`,
        answer: `${meta.words[i % meta.words.length]}`,
        acceptableAnswers: [`${meta.words[i % meta.words.length].toLowerCase()}`],
        hint: `Từ vựng trọng tâm của bài: ${meta.words[i % meta.words.length]}.`,
        explanation: `Đáp án đúng là: ${meta.words[i % meta.words.length]}.`
      });
    } else {
      const correctWord = meta.words[i % meta.words.length];
      const otherWords = ['Monday', 'pencil', 'yellow', 'morning', 'water'].filter(w => w !== correctWord).slice(0, 3);
      const options = [correctWord, ...otherWords].sort(() => Math.random() - 0.5);
      newQuestions.push({
        id: `e-w${weekNum}-gen${i}`,
        subject: 'english',
        semester: 'hk1',
        week: weekNum,
        topic: `Trắc nghiệm (${meta.unit})`,
        level: isAdv ? 'advanced' : 'basic',
        type: 'mcq',
        prompt: `Choose the correct word related to ${meta.theme}: "We enjoy ______ very much."`,
        speakText: `We enjoy ${correctWord} very much.`,
        options,
        answer: correctWord,
        hint: `Chọn từ vựng thuộc chủ đề ${meta.theme}.`,
        explanation: `Đáp án chính xác là "${correctWord}".`
      });
    }
  }

  return newQuestions;
}

// Update each week in englishHk1.ts
let updatedContent = content;

for (let w = 1; w <= 18; w++) {
  const weekRegex = new RegExp(`(id:\\s*'eng-w${w}',[\\s\\S]*?questions:\\s*\\[)([\\s\\S]*?)(\\n\\s*\\],?\\n\\s*\\})`);
  const match = updatedContent.match(weekRegex);
  if (match) {
    const existingBlock = match[2];
    const qCount = (existingBlock.match(/id:\s*['"][^'"]+['"]/g) || []).length;
    const target = 16;
    const needed = target - qCount;
    if (needed > 0) {
      const newQs = generateExtraEnglish(w, needed);
      const formattedNew = newQs.map(q => '      ' + JSON.stringify(q, null, 6).replace(/\\n/g, '\\n')).join(',\n');
      const updatedBlock = existingBlock.trimEnd() + ',\n' + formattedNew;
      updatedContent = updatedContent.replace(weekRegex, `$1${updatedBlock}$3`);
      console.log(`Week ${w}: added ${needed} questions (total ${target})`);
    } else {
      console.log(`Week ${w}: already has ${qCount} questions`);
    }
  } else {
    console.warn(`Could not match eng-w${w}`);
  }
}

fs.writeFileSync(engFile, updatedContent, 'utf-8');
console.log('Successfully updated src/data/englishHk1.ts with 16 questions per week!');
