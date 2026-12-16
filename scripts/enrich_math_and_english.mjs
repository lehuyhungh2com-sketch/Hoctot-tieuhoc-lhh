// scripts/enrich_math_and_english.mjs
import fs from 'fs';
import path from 'path';

// Load build_math_hk1.mjs
let mathScriptContent = fs.readFileSync('scripts/build_math_hk1.mjs', 'utf-8');

// We want to extract lessons array, enrich each lesson with high-quality questions until length >= 16, then write back
const lessonsMatch = mathScriptContent.match(/const lessons = (\[[\s\S]*?\]);\s*const fileContent/);
if (!lessonsMatch) {
  console.error('Could not find lessons array in build_math_hk1.mjs');
  process.exit(1);
}

// Evaluate lessons array safely
const lessons = eval(lessonsMatch[1]);
console.log(`Loaded ${lessons.length} math lessons. Enriching each to at least 16 questions...`);

// Rich question templates per lesson topic
const topicQuestionBanks = {
  // Lesson 1: Ôn tập các số đến 100 000
  1: [
    {
      prompt: 'Viết số liền trước của số 45 000.',
      type: 'fill', level: 'basic', answer: '44999', acceptableAnswers: ['44 999'],
      hint: 'Muốn tìm số liền trước của một số, ta lấy số đó bớt đi 1 đơn vị.',
      explanation: 'Số liền trước của 45 000 là 45 000 - 1 = 44 999.'
    },
    {
      prompt: 'Số 85 402 đọc là:',
      type: 'mcq', level: 'basic', answer: 'Tám mươi lăm nghìn bốn trăm linh hai',
      options: ['Tám mươi lăm nghìn bốn trăm linh hai', 'Tám mươi lăm nghìn bốn trăm hai mươi', 'Tám mươi lăm nghìn bốn trăm hai', 'Tám trăm năm mươi tư nghìn'],
      hint: 'Chữ số hàng chục là 0 nên đọc là "linh hai".',
      explanation: '85 402 đọc là: Tám mươi lăm nghìn bốn trăm linh hai.'
    },
    {
      prompt: 'Số lớn nhất có 5 chữ số là:',
      type: 'fill', level: 'basic', answer: '99999', acceptableAnswers: ['99 999'],
      hint: 'Số có 5 chữ số mà mỗi chữ số đều là 9.',
      explanation: 'Số lớn nhất có 5 chữ số là 99 999.'
    },
    {
      prompt: 'Trong số 73 825, chữ số 7 có giá trị là bao nhiêu?',
      type: 'mcq', level: 'basic', answer: '70 000',
      options: ['70 000', '7 000', '700', '70'],
      hint: 'Chữ số 7 đứng ở hàng chục nghìn.',
      explanation: 'Chữ số 7 thuộc hàng chục nghìn nên có giá trị 70 000.'
    },
    {
      prompt: 'Tìm số tròn chục nghìn lớn nhất có 5 chữ số khác nhau.',
      type: 'fill', level: 'advanced', answer: '98760', acceptableAnswers: ['98 760'],
      hint: 'Tận cùng là 0, các chữ số hàng chục nghìn, nghìn, trăm, chục chọn 9, 8, 7, 6.',
      explanation: 'Số đó là 98 760.'
    },
    {
      prompt: 'Từ 10 000 đến 10 100 có bao nhiêu số tự nhiên liên tiếp?',
      type: 'fill', level: 'basic', answer: '101',
      hint: 'Công thức tính số số hạng: (Số cuối - Số đầu) + 1.',
      explanation: '(10 100 - 10 000) + 1 = 101 số.'
    },
    {
      prompt: 'Số 60 000 + 4 000 + 50 + 2 viết gọn thành số nào?',
      type: 'mcq', level: 'basic', answer: '64 052',
      options: ['64 052', '64 520', '64 502', '60 452'],
      hint: 'Hàng trăm không có viết chữ số 0.',
      explanation: '60 000 + 4 000 + 50 + 2 = 64 052.'
    },
    {
      prompt: 'Một số có năm chữ số, biết chữ số hàng chục nghìn gấp đôi chữ số hàng nghìn và tổng hai chữ số đó bằng 12. Chữ số hàng chục nghìn là:',
      type: 'fill', level: 'advanced', answer: '8',
      hint: 'Hàng chục nghìn 2 phần, hàng nghìn 1 phần. 12 : 3 = 4. 4 × 2 = 8.',
      explanation: 'Chữ số hàng nghìn là 4, hàng chục nghìn là 8.'
    },
    {
      prompt: 'Số lẻ bé nhất có 5 chữ số khác nhau là:',
      type: 'fill', level: 'advanced', answer: '10235', acceptableAnswers: ['10 235'],
      hint: 'Chọn các chữ số nhỏ nhất 1, 0, 2, 3 và tận cùng lẻ là 5.',
      explanation: 'Số lẻ bé nhất có 5 chữ số khác nhau là 10 235.'
    },
    {
      prompt: 'Sắp xếp các số sau từ bé đến lớn: 34 520; 34 250; 35 420; 32 450.',
      type: 'mcq', level: 'basic', answer: '32 450 < 34 250 < 34 520 < 35 420',
      options: [
        '32 450 < 34 250 < 34 520 < 35 420',
        '34 250 < 32 450 < 34 520 < 35 420',
        '32 450 < 34 520 < 34 250 < 35 420',
        '35 420 < 34 520 < 34 250 < 32 450'
      ],
      hint: 'So sánh từng hàng từ trái sang phải.',
      explanation: 'Thứ tự từ bé đến lớn: 32 450 < 34 250 < 34 520 < 35 420.'
    },
    {
      prompt: 'Viết số thích hợp vào chỗ chấm: 99 996; 99 997; 99 998; ......; 100 000.',
      type: 'fill', level: 'basic', answer: '99999', acceptableAnswers: ['99 999'],
      hint: 'Dãy số tăng dần 1 đơn vị liên tiếp.',
      explanation: 'Số điền vào chỗ chấm là 99 999.'
    }
  ],

  // Lesson 2: Ôn tập phép tính trong phạm vi 100 000
  2: [
    {
      prompt: 'Tính: 35 240 × 2 = ?',
      type: 'fill', level: 'basic', answer: '70480', acceptableAnswers: ['70 480'],
      hint: 'Nhân từ phải qua trái.',
      explanation: '35 240 × 2 = 70 480.'
    },
    {
      prompt: 'Tính: 84 624 : 4 = ?',
      type: 'fill', level: 'basic', answer: '21156', acceptableAnswers: ['21 156'],
      hint: 'Chia từ trái sang phải.',
      explanation: '84 624 : 4 = 21 156.'
    },
    {
      prompt: 'Tìm x biết: x × 3 = 45 600. Giá trị của x là:',
      type: 'fill', level: 'basic', answer: '15200', acceptableAnswers: ['15 200'],
      hint: 'x = 45 600 : 3.',
      explanation: 'x = 15 200.'
    },
    {
      prompt: 'Tính giá trị biểu thức: (24 500 + 15 500) : 5 = ?',
      type: 'fill', level: 'basic', answer: '8000', acceptableAnswers: ['8 000'],
      hint: 'Tính trong ngoặc trước (40 000) rồi chia cho 5.',
      explanation: '40 000 : 5 = 8 000.'
    },
    {
      prompt: 'Một cửa hàng có 36 000 kg gạo, đã bán đi 1/4 số gạo đó. Hỏi cửa hàng còn lại bao nhiêu kg gạo?',
      type: 'fill', level: 'advanced', answer: '27000', acceptableAnswers: ['27 000'],
      hint: 'Đã bán: 36 000 : 4 = 9 000 kg. Còn lại: 36 000 - 9 000.',
      explanation: 'Còn lại 27 000 kg gạo.'
    },
    {
      prompt: 'Phép chia 56 429 : 7 có thương và số dư là:',
      type: 'mcq', level: 'advanced', answer: 'Thương 8 061, số dư 2',
      options: ['Thương 8 061, số dư 2', 'Thương 861, số dư 2', 'Thương 8 060, số dư 9', 'Thương 8 610, số dư 2'],
      hint: '56:7=8; 4:7=0 dư 4; 42:7=6; 9:7=1 dư 2.',
      explanation: '56 429 : 7 = 8 061 (dư 2).'
    },
    {
      prompt: 'Một hình vuông có chu vi 32 400 cm. Cạnh hình vuông đó là:',
      type: 'fill', level: 'basic', answer: '8100', acceptableAnswers: ['8 100'],
      hint: 'Cạnh = Chu vi : 4 = 32 400 : 4.',
      explanation: '32 400 : 4 = 8 100 cm.'
    },
    {
      prompt: 'Tính: 100 000 - 15 000 × 6 = ?',
      type: 'fill', level: 'basic', answer: '10000', acceptableAnswers: ['10 000'],
      hint: 'Nhân trước: 15 000 × 6 = 90 000. Lấy 100 000 - 90 000.',
      explanation: '100 000 - 90 000 = 10 000.'
    },
    {
      prompt: 'Tìm một số biết rằng lấy số đó chia cho 6 thì được thương là 12 500 và số dư là 5. Số đó là:',
      type: 'fill', level: 'advanced', answer: '75005', acceptableAnswers: ['75 005'],
      hint: 'Số bị chia = 12 500 × 6 + 5.',
      explanation: '12 500 × 6 + 5 = 75 005.'
    },
    {
      prompt: 'Tính: 45 000 : 9 + 32 000 : 8 = ?',
      type: 'fill', level: 'basic', answer: '9000', acceptableAnswers: ['9 000'],
      hint: '45 000 : 9 = 5 000; 32 000 : 8 = 4 000; 5 000 + 4 000 = 9 000.',
      explanation: '5 000 + 4 000 = 9 000.'
    },
    {
      prompt: 'Đặt tính rồi tính: 92 845 - 47 380 = ?',
      type: 'fill', level: 'basic', answer: '45465', acceptableAnswers: ['45 465'],
      hint: 'Trừ thẳng cột từ phải sang trái có mượn.',
      explanation: '92 845 - 47 380 = 45 465.'
    }
  ],

  // Lesson 4: Biểu thức chứa chữ
  4: [
    {
      prompt: 'Với x = 25, giá trị của biểu thức 400 - x × 8 là:',
      type: 'fill', level: 'basic', answer: '200',
      hint: 'Thay x = 25: 400 - 25 × 8 = 400 - 200.',
      explanation: '400 - 200 = 200.'
    },
    {
      prompt: 'Với y = 6, giá trị của biểu thức (150 + y) : 3 là:',
      type: 'fill', level: 'basic', answer: '52',
      hint: '(150 + 6) : 3 = 156 : 3.',
      explanation: '156 : 3 = 52.'
    },
    {
      prompt: 'Chu vi hình chữ nhật có chiều dài a và chiều rộng b tính bằng công thức P = (a + b) × 2. Với a = 15 cm, b = 9 cm thì chu vi là bao nhiêu cm?',
      type: 'fill', level: 'basic', answer: '48',
      hint: 'P = (15 + 9) × 2 = 24 × 2.',
      explanation: 'Chu vi là 48 cm.'
    },
    {
      prompt: 'Với m = 10, biểu thức nào sau đây có giá trị lớn nhất?',
      type: 'mcq', level: 'basic', answer: 'm × 15',
      options: ['m × 15', 'm + 100', '120 - m', 'm × 10'],
      hint: 'Tính giá trị từng biểu thức với m = 10: 150; 110; 110; 100.',
      explanation: 'm × 15 = 150 là lớn nhất.'
    },
    {
      prompt: 'Nếu a = 0 thì giá trị của biểu thức a × 12 345 + 500 bằng:',
      type: 'fill', level: 'basic', answer: '500',
      hint: '0 nhân với số nào cũng bằng 0. 0 + 500 = 500.',
      explanation: '0 + 500 = 500.'
    },
    {
      prompt: 'Biểu thức 200 - k × 5 có giá trị bằng 150 khi k bằng bao nhiêu?',
      type: 'fill', level: 'advanced', answer: '10',
      hint: 'k × 5 = 200 - 150 = 50. Vậy k = 50 : 5.',
      explanation: 'k = 50 : 5 = 10.'
    },
    {
      prompt: 'Một hình chữ nhật có chiều dài là a, chiều rộng là 8 cm. Khi a = 20 cm thì diện tích hình chữ nhật là bao nhiêu cm²? (S = a × b)',
      type: 'fill', level: 'basic', answer: '160',
      hint: 'S = 20 × 8.',
      explanation: '20 × 8 = 160 cm².'
    },
    {
      prompt: 'Cho biểu thức A = 75 + m × n. Khi m = 5 và n = 8 thì giá trị của A là:',
      type: 'fill', level: 'advanced', answer: '115',
      hint: 'A = 75 + 5 × 8 = 75 + 40.',
      explanation: '75 + 40 = 115.'
    },
    {
      prompt: 'Với x là số tự nhiên, giá trị nhỏ nhất của biểu thức 80 + x × 4 là:',
      type: 'fill', level: 'advanced', answer: '80',
      hint: 'Số tự nhiên x nhỏ nhất là 0. 80 + 0 × 4 = 80.',
      explanation: 'Giá trị nhỏ nhất là 80 khi x = 0.'
    },
    {
      prompt: 'Tính giá trị của biểu thức: a + b - c với a = 120, b = 80, c = 50.',
      type: 'fill', level: 'basic', answer: '150',
      hint: '120 + 80 - 50 = 200 - 50.',
      explanation: '200 - 50 = 150.'
    },
    {
      prompt: 'Biểu thức chứa hai chữ có dạng nào sau đây?',
      type: 'mcq', level: 'basic', answer: 'a + b',
      options: ['a + b', 'a + 5', '12 - x', '25 × y'],
      hint: 'Biểu thức có 2 chữ cái khác nhau.',
      explanation: 'a + b là biểu thức chứa hai chữ.'
    }
  ]
};

// Generic generator for any lesson to enrich up to 16-17 questions
function enrichLesson(lesson) {
  const num = lesson.num;
  const currentQs = lesson.questions;
  const target = 16;
  const needed = target - currentQs.length;
  if (needed <= 0) return;

  const specificList = topicQuestionBanks[num] || [];
  let added = 0;

  // Add specific questions first
  for (const q of specificList) {
    if (lesson.questions.length < target) {
      lesson.questions.push({
        id: `m-b${num}-add${lesson.questions.length + 1}`,
        subject: 'math',
        semester: 'hk1',
        week: lesson.week,
        topic: lesson.topic,
        ...q
      });
      added++;
    }
  }

  // If still need more, generate pedagogical questions based on topic
  let counter = lesson.questions.length + 1;
  while (lesson.questions.length < target) {
    const isAdv = counter % 3 === 0;
    const isMcq = counter % 2 === 0;
    const generated = createTailoredQuestion(num, lesson.title, lesson.topic, counter, isAdv, isMcq);
    lesson.questions.push(generated);
    counter++;
  }
}

function createTailoredQuestion(num, title, topic, idx, isAdv, isMcq) {
  // Lesson specific logic
  if (num === 7 || num === 8 || num === 9 || num === 35) { // Geometry Angles
    const angles = [30, 45, 60, 90, 120, 135, 150, 180];
    const deg = angles[idx % angles.length];
    const type = deg < 90 ? 'góc nhọn' : deg === 90 ? 'góc vuông' : deg < 180 ? 'góc tù' : 'góc bẹt';
    if (isMcq) {
      return {
        id: `m-b${num}-gen${idx}`,
        subject: 'math',
        semester: 'hk1',
        week: Math.min(Math.ceil(num / 2), 18),
        topic,
        level: isAdv ? 'advanced' : 'basic',
        type: 'mcq',
        prompt: `Góc có đỉnh O, cạnh OM và ON có số đo ${deg}° là loại góc nào?`,
        options: ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'],
        answer: type.charAt(0).toUpperCase() + type.slice(1),
        hint: 'Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.',
        explanation: `Vì góc có số đo ${deg}° nên đây là ${type}.`
      };
    } else {
      return {
        id: `m-b${num}-gen${idx}`,
        subject: 'math',
        semester: 'hk1',
        week: Math.min(Math.ceil(num / 2), 18),
        topic,
        level: isAdv ? 'advanced' : 'basic',
        type: 'fill',
        prompt: `Một góc có số đo ${deg}° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)`,
        answer: type.replace('góc ', ''),
        acceptableAnswers: [type, type.replace('góc ', '')],
        hint: 'So sánh số đo với góc vuông 90° và góc bẹt 180°.',
        explanation: `Số đo ${deg}° là ${type}.`
      };
    }
  }

  if (num === 17 || num === 18 || num === 19 || num === 20 || num === 21 || num === 36) { // Measurement
    const weightTons = idx + 2;
    const qWeight = weightTons * 10;
    if (isMcq) {
      return {
        id: `m-b${num}-gen${idx}`,
        subject: 'math',
        semester: 'hk1',
        week: Math.min(Math.ceil(num / 2), 18),
        topic,
        level: isAdv ? 'advanced' : 'basic',
        type: 'mcq',
        prompt: `Đổi ${weightTons} tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:`,
        options: [`${qWeight} tạ`, `${qWeight * 10} tạ`, `${weightTons * 100} tạ`, `${weightTons} tạ`],
        answer: `${qWeight} tạ`,
        hint: '1 tấn = 10 tạ.',
        explanation: `${weightTons} tấn = ${weightTons} × 10 = ${qWeight} tạ.`
      };
    } else {
      return {
        id: `m-b${num}-gen${idx}`,
        subject: 'math',
        semester: 'hk1',
        week: Math.min(Math.ceil(num / 2), 18),
        topic,
        level: isAdv ? 'advanced' : 'basic',
        type: 'fill',
        prompt: `Điền số thích hợp: ${weightTons} tạ 30 kg = ...... kg.`,
        answer: String(weightTons * 100 + 30),
        hint: '1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.',
        explanation: `${weightTons} tạ = ${weightTons * 100} kg. ${weightTons * 100} + 30 = ${weightTons * 100 + 30} kg.`
      };
    }
  }

  if (num === 25 || num === 26 || num === 34) { // Sum and difference
    const tong = (idx * 20) + 80;
    const hieu = (idx * 2) + 10;
    const soLon = (tong + hieu) / 2;
    const soBe = (tong - hieu) / 2;
    if (isMcq) {
      return {
        id: `m-b${num}-gen${idx}`,
        subject: 'math',
        semester: 'hk1',
        week: Math.min(Math.ceil(num / 2), 18),
        topic,
        level: isAdv ? 'advanced' : 'basic',
        type: 'mcq',
        prompt: `Tổng hai số là ${tong}, hiệu hai số là ${hieu}. Số lớn là:`,
        options: [`${soLon}`, `${soBe}`, `${soLon + 5}`, `${soBe - 5}`],
        answer: `${soLon}`,
        hint: 'Số lớn = (Tổng + Hiệu) : 2.',
        explanation: `Số lớn là: (${tong} + ${hieu}) : 2 = ${tong + hieu} : 2 = ${soLon}.`
      };
    } else {
      return {
        id: `m-b${num}-gen${idx}`,
        subject: 'math',
        semester: 'hk1',
        week: Math.min(Math.ceil(num / 2), 18),
        topic,
        level: isAdv ? 'advanced' : 'basic',
        type: 'fill',
        prompt: `Tìm hai số biết tổng là ${tong} và hiệu là ${hieu}. Tìm số bé.`,
        answer: String(soBe),
        hint: 'Số bé = (Tổng - Hiệu) : 2.',
        explanation: `Số bé là: (${tong} - ${hieu}) : 2 = ${tong - hieu} : 2 = ${soBe}.`
      };
    }
  }

  if (num >= 27 && num <= 32) { // Geometry Perpendicular, Parallel, Parallelogram, Rhombus
    const base = idx + 6;
    const height = idx + 4;
    const area = base * height;
    if (isMcq) {
      return {
        id: `m-b${num}-gen${idx}`,
        subject: 'math',
        semester: 'hk1',
        week: Math.min(Math.ceil(num / 2), 18),
        topic,
        level: isAdv ? 'advanced' : 'basic',
        type: 'mcq',
        prompt: `Một hình bình hành có độ dài đáy ${base} cm, chiều cao tương ứng ${height} cm. Diện tích hình bình hành là:`,
        options: [`${area} cm²`, `${area * 2} cm²`, `${(base + height) * 2} cm²`, `${area - 5} cm²`],
        answer: `${area} cm²`,
        hint: 'Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).',
        explanation: `S = ${base} × ${height} = ${area} cm².`
      };
    } else {
      return {
        id: `m-b${num}-gen${idx}`,
        subject: 'math',
        semester: 'hk1',
        week: Math.min(Math.ceil(num / 2), 18),
        topic,
        level: isAdv ? 'advanced' : 'basic',
        type: 'fill',
        prompt: `Một hình thoi có độ dài cạnh là ${base} cm. Chu vi của hình thoi là bao nhiêu cm?`,
        answer: String(base * 4),
        hint: 'Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.',
        explanation: `Chu vi hình thoi = ${base} × 4 = ${base * 4} cm.`
      };
    }
  }

  // Default number calculations and properties
  const valA = (idx * 11000) + 12340;
  const valB = (idx * 2000) + 5400;
  const sum = valA + valB;
  if (isMcq) {
    return {
      id: `m-b${num}-gen${idx}`,
      subject: 'math',
      semester: 'hk1',
      week: Math.min(Math.ceil(num / 2), 18),
      topic,
      level: isAdv ? 'advanced' : 'basic',
      type: 'mcq',
      prompt: `Đặt tính rồi tính: ${valA.toLocaleString('vi-VN')} + ${valB.toLocaleString('vi-VN')} = ?`,
      options: [
        sum.toLocaleString('vi-VN'),
        (sum + 100).toLocaleString('vi-VN'),
        (sum - 1000).toLocaleString('vi-VN'),
        (sum + 10).toLocaleString('vi-VN')
      ],
      answer: sum.toLocaleString('vi-VN'),
      hint: 'Cộng thẳng hàng từ phải qua trái có nhớ.',
      explanation: `${valA.toLocaleString('vi-VN')} + ${valB.toLocaleString('vi-VN')} = ${sum.toLocaleString('vi-VN')}.`
    };
  } else {
    return {
      id: `m-b${num}-gen${idx}`,
      subject: 'math',
      semester: 'hk1',
      week: Math.min(Math.ceil(num / 2), 18),
      topic,
      level: isAdv ? 'advanced' : 'basic',
      type: 'fill',
      prompt: `Tính: ${valA} + ${valB} = ?`,
      answer: String(sum),
      acceptableAnswers: [String(sum), sum.toLocaleString('vi-VN')],
      hint: 'Đặt tính thẳng cột từ phải sang trái.',
      explanation: `${valA} + ${valB} = ${sum}.`
    };
  }
}

// Enrich each lesson
for (const lesson of lessons) {
  enrichLesson(lesson);
  console.log(`Lesson ${lesson.num} (${lesson.title}) now has ${lesson.questions.length} questions.`);
}

// Generate new mathHk1.ts
const newMathContent = `import { WeekLesson } from '../types';

export const MATH_HK1_LESSONS: WeekLesson[] = [
` + lessons.map(l => {
  return `  {
    id: 'math-b${l.num}',
    subject: 'math',
    semester: 'hk1',
    week: ${l.week},
    lessonNumber: ${l.num},
    page: ${l.page},
    title: '${l.title}',
    topic: '${l.topic}',
    summary: '${l.summary}',
    questions: ${JSON.stringify(l.questions, null, 6).replace(/\\n/g, '\\n')}
  }`;
}).join(',\n') + `
];
`;

fs.writeFileSync('src/data/mathHk1.ts', newMathContent, 'utf-8');
console.log(`Successfully updated src/data/mathHk1.ts with 37 lessons × 16 questions = ${37 * 16} total questions!`);

// Also update scripts/build_math_hk1.mjs so it keeps this enriched state
const updatedBuildScript = `// scripts/build_math_hk1.mjs
import fs from 'fs';
import path from 'path';

const lessons = ` + JSON.stringify(lessons, null, 2) + `;

const fileContent = \`import { WeekLesson } from '../types';

export const MATH_HK1_LESSONS: WeekLesson[] = [
\` + lessons.map(l => {
  return \`  {
    id: 'math-b\${l.num}',
    subject: 'math',
    semester: 'hk1',
    week: \${l.week},
    lessonNumber: \${l.num},
    page: \${l.page},
    title: '\${l.title}',
    topic: '\${l.topic}',
    summary: '\${l.summary}',
    questions: \${JSON.stringify(l.questions, null, 6).replace(/\\\\n/g, '\\\\n')}
  }\`;
}).join(',\\n') + \`
];
\`;

fs.writeFileSync(path.resolve('src/data/mathHk1.ts'), fileContent, 'utf-8');
console.log('Successfully wrote 37 lessons to src/data/mathHk1.ts');
`;

fs.writeFileSync('scripts/build_math_hk1.mjs', updatedBuildScript, 'utf-8');
console.log('Updated scripts/build_math_hk1.mjs successfully!');
