// scripts/append_curriculum_40.mjs
import fs from 'fs';
import path from 'path';

// 1. Math questions to add (20 questions):
// - Góc và đơn vị đo góc (5 câu): Bài 7 (2 câu), Bài 8 (2 câu), Bài 9 (1 câu)
// - Phép cộng trừ số có nhiều chữ số (5 câu): Bài 22 (2 câu), Bài 23 (2 câu), Bài 24 (1 câu)
// - Tìm hai số khi biết tổng và hiệu (5 câu): Bài 25 (3 câu), Bài 26 (2 câu)
// - Đổi đơn vị đo khối lượng và thời gian (5 câu): Bài 17 (2 câu), Bài 19 (2 câu), Bài 21 (1 câu)

const mathAdditions = {
  7: [ // Bài 7: Đo góc
    {
      id: 'm-b7-5',
      subject: 'math',
      semester: 'hk1',
      week: 4,
      topic: 'Đo góc',
      level: 'basic',
      type: 'mcq',
      prompt: 'Thước đo góc thông dụng trong bộ đồ dùng học tập của học sinh có dạng hình gì?',
      options: ['Nửa hình tròn (hình bán nguyệt)', 'Hình tam giác vuông', 'Hình chữ nhật', 'Hình thoi'],
      answer: 'Nửa hình tròn (hình bán nguyệt)',
      hint: 'Thước đo góc có dạng nửa hình tròn với tâm thước và các vạch chia đều từ 0° đến 180°.',
      explanation: 'Thước đo góc (thước đo độ) có dạng nửa hình tròn (hình bán nguyệt) dùng để đo và vẽ góc.'
    },
    {
      id: 'm-b7-6',
      subject: 'math',
      semester: 'hk1',
      week: 4,
      topic: 'Đo góc',
      level: 'basic',
      type: 'fill',
      prompt: 'Góc đỉnh O, cạnh OA và OB có số đo 45°. Số đo góc này bằng một nửa số đo của góc ...... (Điền: góc vuông, góc tù hoặc góc bẹt)',
      answer: 'góc vuông',
      acceptableAnswers: ['Góc vuông', 'vuông', 'Vuông'],
      hint: 'Góc vuông có số đo là 90°. Một nửa của 90° là 45°.',
      explanation: 'Vì 90° : 2 = 45° nên góc 45° bằng đúng một nửa góc vuông.'
    }
  ],
  8: [ // Bài 8: Góc nhọn, góc tù, góc bẹt
    {
      id: 'm-b8-5',
      subject: 'math',
      semester: 'hk1',
      week: 4,
      topic: 'Góc nhọn, góc tù, góc bẹt',
      level: 'basic',
      type: 'mcq',
      prompt: 'Trong các góc có số đo dưới đây, góc nào là góc nhọn?',
      options: ['35°', '90°', '110°', '180°'],
      answer: '35°',
      hint: 'Góc nhọn là góc có số đo bé hơn góc vuông (bé hơn 90°).',
      explanation: 'Vì 35° < 90° nên góc có số đo 35° là góc nhọn.'
    },
    {
      id: 'm-b8-6',
      subject: 'math',
      semester: 'hk1',
      week: 4,
      topic: 'Góc nhọn, góc tù, góc bẹt',
      level: 'advanced',
      type: 'fill',
      prompt: 'Lúc 9 giờ đúng, góc tạo bởi kim giờ và kim phút của đồng hồ là loại góc gì? (Điền: góc vuông, góc nhọn, góc tù hoặc góc bẹt)',
      answer: 'góc vuông',
      acceptableAnswers: ['Góc vuông', 'vuông', 'Vuông'],
      hint: 'Lúc 9 giờ, kim ngắn chỉ số 9 và kim dài chỉ số 12, cách nhau đúng 3 khoảng số (3 × 30° = 90°).',
      explanation: 'Lúc 9 giờ đúng, hai kim vuông góc với nhau và tạo thành góc vuông 90°.',
      visual: { kind: 'angle_clock', hour: 9, minute: 0, label: 'Lúc 9 giờ đúng' }
    }
  ],
  9: [ // Bài 9: Luyện tập chung góc
    {
      id: 'm-b9-4',
      subject: 'math',
      semester: 'hk1',
      week: 4,
      topic: 'Luyện tập góc và hình học',
      level: 'advanced',
      type: 'fill',
      prompt: 'Một góc bẹt có số đo bằng bao nhiêu góc vuông cộng lại? (Chỉ ghi số)',
      answer: '2',
      hint: 'Góc bẹt có số đo 180°, góc vuông có số đo 90°. Lấy 180 : 90.',
      explanation: 'Góc bẹt (180°) = 90° + 90° = 2 góc vuông.'
    }
  ],
  17: [ // Bài 17: Yến, tạ, tấn
    {
      id: 'm-b17-5',
      subject: 'math',
      semester: 'hk1',
      week: 8,
      topic: 'Yến, tạ, tấn',
      level: 'basic',
      type: 'fill',
      prompt: 'Điền số thích hợp: 6 tấn 4 tạ = ...... tạ.',
      answer: '64',
      hint: '1 tấn = 10 tạ, vậy 6 tấn = 60 tạ. Lấy 60 + 4.',
      explanation: '6 tấn 4 tạ = 60 tạ + 4 tạ = 64 tạ.'
    },
    {
      id: 'm-b17-6',
      subject: 'math',
      semester: 'hk1',
      week: 8,
      topic: 'Yến, tạ, tấn',
      level: 'basic',
      type: 'mcq',
      prompt: 'Điền số thích hợp vào chỗ chấm: 2 tạ 50 kg = ...... kg.',
      options: ['250 kg', '205 kg', '2 500 kg', '25 kg'],
      answer: '250 kg',
      hint: '1 tạ = 100 kg, 2 tạ = 200 kg. Cộng thêm 50 kg.',
      explanation: '2 tạ = 200 kg; 200 + 50 = 250 kg.'
    }
  ],
  19: [ // Bài 19: Giây, thế kỉ
    {
      id: 'm-b19-5',
      subject: 'math',
      semester: 'hk1',
      week: 9,
      topic: 'Giây, thế kỉ',
      level: 'basic',
      type: 'fill',
      prompt: 'Điền số thích hợp: 4 phút 20 giây = ...... giây.',
      answer: '260',
      hint: '1 phút = 60 giây, 4 phút = 240 giây. Lấy 240 + 20.',
      explanation: '4 phút = 4 × 60 = 240 giây; 240 + 20 = 260 giây.'
    },
    {
      id: 'm-b19-6',
      subject: 'math',
      semester: 'hk1',
      week: 9,
      topic: 'Giây, thế kỉ',
      level: 'basic',
      type: 'mcq',
      prompt: 'Vua Quang Trung đại phá 29 vạn quân Thanh vào mùa xuân năm Kỷ Dậu 1789. Năm 1789 thuộc thế kỉ nào?',
      options: ['Thế kỉ XVIII (18)', 'Thế kỉ XVII (17)', 'Thế kỉ XIX (19)', 'Thế kỉ XVI (16)'],
      answer: 'Thế kỉ XVIII (18)',
      hint: 'Các năm từ 1701 đến 1800 thuộc thế kỉ XVIII (thế kỉ mười tám).',
      explanation: 'Năm 1789 thuộc thế kỉ thứ 18 (thế kỉ XVIII).'
    }
  ],
  21: [ // Bài 21: Luyện tập chung đo lường
    {
      id: 'm-b21-4',
      subject: 'math',
      semester: 'hk1',
      week: 9,
      topic: 'Luyện tập tổng hợp đo lường',
      level: 'advanced',
      type: 'fill',
      prompt: 'Một xe ô tô chở 3 tấn 5 tạ gạo. Xe thứ hai chở ít hơn xe thứ nhất 8 tạ gạo. Hỏi cả hai xe chở được tất cả bao nhiêu tạ gạo?',
      answer: '62',
      hint: 'Đổi 3 tấn 5 tạ = 35 tạ. Xe hai chở: 35 - 8 = 27 tạ. Cả hai xe: 35 + 27.',
      explanation: 'Đổi 3 tấn 5 tạ = 35 tạ. Xe thứ hai chở: 35 - 8 = 27 tạ. Cả hai xe chở: 35 + 27 = 62 tạ gạo.'
    }
  ],
  22: [ // Bài 22: Phép cộng nhiều chữ số
    {
      id: 'm-b22-4',
      subject: 'math',
      semester: 'hk1',
      week: 10,
      topic: 'Phép cộng các số có nhiều chữ số',
      level: 'basic',
      type: 'fill',
      prompt: 'Đặt tính rồi tính: 456 789 + 234 567 = ?',
      answer: '691356',
      acceptableAnswers: ['691 356'],
      hint: 'Con đặt tính thẳng cột từ phải sang trái, nhớ cộng phần nhớ sang hàng tiếp theo.',
      explanation: '456 789 + 234 567 = 691 356.'
    },
    {
      id: 'm-b22-5',
      subject: 'math',
      semester: 'hk1',
      week: 10,
      topic: 'Phép cộng các số có nhiều chữ số',
      level: 'basic',
      type: 'mcq',
      prompt: 'Kết quả của phép cộng 120 000 + 380 000 là số tròn trăm nghìn nào dưới đây?',
      options: ['500 000', '400 000', '600 000', '550 000'],
      answer: '500 000',
      hint: '12 chục nghìn + 38 chục nghìn = 50 chục nghìn = 500 nghìn.',
      explanation: '120 000 + 380 000 = 500 000 (Năm trăm nghìn).'
    }
  ],
  23: [ // Bài 23: Phép trừ nhiều chữ số
    {
      id: 'm-b23-4',
      subject: 'math',
      semester: 'hk1',
      week: 10,
      topic: 'Phép trừ các số có nhiều chữ số',
      level: 'basic',
      type: 'fill',
      prompt: 'Đặt tính rồi tính: 800 000 - 325 410 = ?',
      answer: '474590',
      acceptableAnswers: ['474 590'],
      hint: 'Trừ thẳng cột từ phải qua trái, chú ý các hàng có mượn 1.',
      explanation: '800 000 - 325 410 = 474 590.'
    },
    {
      id: 'm-b23-5',
      subject: 'math',
      semester: 'hk1',
      week: 10,
      topic: 'Phép trừ các số có nhiều chữ số',
      level: 'advanced',
      type: 'mcq',
      prompt: 'Tìm hiệu giữa số lớn nhất có 6 chữ số khác nhau và số bé nhất có 6 chữ số khác nhau:',
      options: ['885 309', '885 319', '899 999', '875 309'],
      answer: '885 309',
      hint: 'Số lớn nhất có 6 chữ số khác nhau là 987 654. Số bé nhất có 6 chữ số khác nhau là 102 345.',
      explanation: '987 654 - 102 345 = 885 309.'
    }
  ],
  24: [ // Bài 24: Giao hoán kết hợp
    {
      id: 'm-b24-4',
      subject: 'math',
      semester: 'hk1',
      week: 11,
      topic: 'Tính chất giao hoán và kết hợp',
      level: 'advanced',
      type: 'fill',
      prompt: 'Tính bằng cách thuận tiện nhất: 345 + 567 + 655 + 433 = ?',
      answer: '2000',
      acceptableAnswers: ['2 000'],
      hint: 'Nhóm các cặp số tròn nghìn: (345 + 655) + (567 + 433).',
      explanation: '(345 + 655) + (567 + 433) = 1 000 + 1 000 = 2 000.'
    }
  ],
  25: [ // Bài 25: Tổng hiệu
    {
      id: 'm-b25-5',
      subject: 'math',
      semester: 'hk1',
      week: 11,
      topic: 'Tìm hai số khi biết tổng và hiệu',
      level: 'basic',
      type: 'fill',
      prompt: 'Tổng của hai số là 84, hiệu của hai số là 16. Tìm số bé.',
      answer: '34',
      hint: 'Công thức tìm số bé: (Tổng - Hiệu) : 2 = (84 - 16) : 2.',
      explanation: 'Số bé là: (84 - 16) : 2 = 68 : 2 = 34.'
    },
    {
      id: 'm-b25-6',
      subject: 'math',
      semester: 'hk1',
      week: 11,
      topic: 'Tìm hai số khi biết tổng và hiệu',
      level: 'basic',
      type: 'mcq',
      prompt: 'Lớp 4A và lớp 4B trồng được tất cả 150 cây xanh. Lớp 4A trồng nhiều hơn lớp 4B 20 cây. Hỏi lớp 4A trồng được bao nhiêu cây xanh?',
      options: ['85 cây', '65 cây', '75 cây', '90 cây'],
      answer: '85 cây',
      hint: 'Lớp 4A trồng nhiều hơn nên là số lớn: (Tổng + Hiệu) : 2 = (150 + 20) : 2.',
      explanation: 'Lớp 4A trồng được số cây là: (150 + 20) : 2 = 170 : 2 = 85 cây.'
    },
    {
      id: 'm-b25-7',
      subject: 'math',
      semester: 'hk1',
      week: 11,
      topic: 'Tìm hai số khi biết tổng và hiệu',
      level: 'basic',
      type: 'fill',
      prompt: 'Tìm hai số có tổng bằng 100 và hiệu bằng 28. Số lớn là:',
      answer: '64',
      hint: 'Số lớn = (Tổng + Hiệu) : 2 = (100 + 28) : 2.',
      explanation: 'Số lớn là: (100 + 28) : 2 = 128 : 2 = 64 (số bé là 36).'
    }
  ],
  26: [ // Bài 26: Luyện tập chung tổng hiệu
    {
      id: 'm-b26-4',
      subject: 'math',
      semester: 'hk1',
      week: 11,
      topic: 'Luyện tập tổng hiệu và phép tính',
      level: 'advanced',
      type: 'fill',
      prompt: 'Một khu vườn hình chữ nhật có nửa chu vi là 75 m. Chiều dài hơn chiều rộng 15 m. Tính diện tích của khu vườn đó theo mét vuông (m²).',
      answer: '1350',
      acceptableAnswers: ['1 350'],
      hint: 'Dài = (75 + 15) : 2 = 45 m. Rộng = 75 - 45 = 30 m. Diện tích = 45 × 30.',
      explanation: 'Chiều dài khu vườn: (75 + 15) : 2 = 45 m. Chiều rộng khu vườn: 75 - 45 = 30 m. Diện tích khu vườn: 45 × 30 = 1 350 m².'
    },
    {
      id: 'm-b26-5',
      subject: 'math',
      semester: 'hk1',
      week: 11,
      topic: 'Luyện tập tổng hiệu và phép tính',
      level: 'advanced',
      type: 'fill',
      prompt: 'Hai anh em có tất cả 40 viên bi. Nếu anh cho em 4 viên bi thì số bi của hai anh em bằng nhau. Hỏi ban đầu anh có bao nhiêu viên bi?',
      answer: '24',
      hint: 'Nếu anh cho em 4 viên thì bằng nhau, tức ban đầu anh hơn em 4 × 2 = 8 viên. Số bi của anh là số lớn: (40 + 8) : 2.',
      explanation: 'Ban đầu anh nhiều hơn em: 4 × 2 = 8 viên bi. Số bi của anh lúc đầu là: (40 + 8) : 2 = 24 viên bi (em có 16 viên bi).'
    }
  ]
};

// Update build_math_hk1.mjs lessons array
let buildScript = fs.readFileSync('scripts/build_math_hk1.mjs', 'utf-8');

// We can append to each lesson in build_math_hk1.mjs or load and regenerate
// Let's modify build_math_hk1.mjs so it permanently includes all these questions
for (const [lessonNum, newQs] of Object.entries(mathAdditions)) {
  const num = Number(lessonNum);
  const regex = new RegExp(`(num:\\s*${num},[\\s\\S]*?questions:\\s*\\[)([\\s\\S]*?)(\\n\\s*\\]\\n\\s*\\})`);
  const match = buildScript.match(regex);
  if (match) {
    const existingQs = match[2];
    const formattedNewQs = newQs.map(q => '      ' + JSON.stringify(q, null, 6).replace(/\\n/g, '\\n')).join(',\n');
    const updatedQs = existingQs.trimEnd() + ',\n' + formattedNewQs;
    buildScript = buildScript.replace(regex, `$1${updatedQs}$3`);
  }
}

fs.writeFileSync('scripts/build_math_hk1.mjs', buildScript, 'utf-8');
console.log('Updated scripts/build_math_hk1.mjs with 20 new Math questions');

// 2. English additions (20 questions for Units 6 to 10 - 4 questions each)
const englishAdditions = {
  'eng-w12': [ // Unit 6: Facilities (4 questions)
    {
      id: 'e-u6-new1',
      subject: 'english',
      semester: 'hk1',
      week: 12,
      topic: 'Từ vựng (Unit 6)',
      level: 'basic',
      type: 'mcq',
      prompt: 'Choose the correct answer: "Where is your school?" — "It is in the ______."',
      speakText: 'Where is your school? It is in the mountains.',
      options: ['mountains', 'Tuesday', 'pencil', 'breakfast'],
      answer: 'mountains',
      hint: 'Vùng đồi núi trong tiếng Anh là "mountains".',
      explanation: '"It is in the mountains." (Trường mình ở vùng đồi núi).'
    },
    {
      id: 'e-u6-new2',
      subject: 'english',
      semester: 'hk1',
      week: 12,
      topic: 'Ngữ pháp (Unit 6)',
      level: 'basic',
      type: 'fill',
      prompt: 'Complete the question: "How many computer rooms ______ there at your school?" (is / are)',
      speakText: 'How many computer rooms are there at your school?',
      answer: 'are',
      hint: '"computer rooms" là danh từ số nhiều nên ta dùng to be "are".',
      explanation: 'Hỏi số lượng danh từ số nhiều dùng: How many + danh từ số nhiều + are there?'
    },
    {
      id: 'e-u6-new3',
      subject: 'english',
      semester: 'hk1',
      week: 12,
      topic: 'Sắp xếp câu (Unit 6)',
      level: 'basic',
      type: 'reorder',
      prompt: 'Sắp xếp các từ sau thành câu giới thiệu trường học:',
      speakText: 'My school is big and beautiful.',
      options: ['school', 'My', 'is', 'big', 'and', 'beautiful', '.'],
      answer: 'My school is big and beautiful .',
      acceptableAnswers: ['My school is big and beautiful.'],
      hint: 'Chủ ngữ "My school" đứng đầu câu.',
      explanation: '"My school is big and beautiful." (Trường của mình to và đẹp).'
    },
    {
      id: 'e-u6-new4',
      subject: 'english',
      semester: 'hk1',
      week: 12,
      topic: 'Đọc hiểu (Unit 6)',
      level: 'advanced',
      type: 'mcq',
      passage: 'Hi, I am Nam. My primary school is in a peaceful village. It has two big buildings and twenty classrooms. There is also a computer room and a large school garden with many beautiful flowers.',
      prompt: 'Where is Nam\'s school located?',
      speakText: 'My primary school is in a peaceful village.',
      options: ['In a peaceful village', 'In a noisy city', 'On a high mountain', 'Near the beach'],
      answer: 'In a peaceful village',
      hint: 'Tìm câu: "My primary school is in a peaceful village."',
      explanation: 'Trường tiểu học của Nam ở một ngôi làng yên bình (peaceful village).'
    }
  ],
  'eng-w14': [ // Unit 7: Timetables (4 questions)
    {
      id: 'e-u7-new1',
      subject: 'english',
      semester: 'hk1',
      week: 14,
      topic: 'Từ vựng (Unit 7)',
      level: 'basic',
      type: 'mcq',
      prompt: 'Look and choose: "What subjects do you have on Monday?" — "I have Maths, English and ______."',
      speakText: 'I have Maths, English and Art.',
      options: ['Art', 'August', 'afternoon', 'doctor'],
      answer: 'Art',
      hint: 'Môn Mỹ thuật trong tiếng Anh là "Art".',
      explanation: 'Art = môn Mỹ thuật.'
    },
    {
      id: 'e-u7-new2',
      subject: 'english',
      semester: 'hk1',
      week: 14,
      topic: 'Ngữ pháp (Unit 7)',
      level: 'basic',
      type: 'fill',
      prompt: 'Fill in the question word: "______ do you have Science?" — "I have it on Tuesdays and Thursdays."',
      speakText: 'When do you have Science? I have it on Tuesdays and Thursdays.',
      answer: 'When',
      acceptableAnswers: ['when'],
      hint: 'Hỏi về thời gian (khi nào, vào thứ mấy) dùng từ để hỏi "When".',
      explanation: 'Câu trả lời nói về các thứ trong tuần nên câu hỏi dùng "When" (Khi nào).'
    },
    {
      id: 'e-u7-new3',
      subject: 'english',
      semester: 'hk1',
      week: 14,
      topic: 'Sắp xếp câu (Unit 7)',
      level: 'basic',
      type: 'reorder',
      prompt: 'Sắp xếp câu nói về môn học hôm nay của bạn:',
      speakText: 'I have Vietnamese and English today.',
      options: ['have', 'I', 'Vietnamese', 'and', 'English', 'today', '.'],
      answer: 'I have Vietnamese and English today .',
      acceptableAnswers: ['I have Vietnamese and English today.'],
      hint: 'Mẫu câu: I have + tên các môn học + today.',
      explanation: '"I have Vietnamese and English today." (Hôm nay mình có môn Tiếng Việt và Tiếng Anh).'
    },
    {
      id: 'e-u7-new4',
      subject: 'english',
      semester: 'hk1',
      week: 14,
      topic: 'Ngữ pháp (Unit 7)',
      level: 'advanced',
      type: 'mcq',
      prompt: 'Choose the correct answer: "Does she have Music on Friday?" — "Yes, ______."',
      speakText: 'Does she have Music on Friday? Yes, she does.',
      options: ['she does', 'she is', 'she has', 'she can'],
      answer: 'she does',
      hint: 'Câu hỏi bắt đầu bằng trợ động từ "Does she...", trả lời khẳng định: "Yes, she does."',
      explanation: 'Với câu hỏi "Does she...?", câu trả lời đúng là "Yes, she does."'
    }
  ],
  'eng-w16': [ // Unit 8: My favourite subjects (4 questions)
    {
      id: 'e-u8-new1',
      subject: 'english',
      semester: 'hk1',
      week: 16,
      topic: 'Từ vựng (Unit 8)',
      level: 'basic',
      type: 'fill',
      prompt: 'Complete the subject name: "What is your favourite subject?" — "It\'s E______." (Môn Tiếng Anh)',
      speakText: 'What is your favourite subject? It is English.',
      answer: 'English',
      acceptableAnswers: ['english'],
      hint: 'Môn Tiếng Anh viết là "English".',
      explanation: 'English = môn Tiếng Anh.'
    },
    {
      id: 'e-u8-new2',
      subject: 'english',
      semester: 'hk1',
      week: 16,
      topic: 'Ngữ pháp (Unit 8)',
      level: 'basic',
      type: 'mcq',
      prompt: '"Why do you like English?" — "______ I want to speak with foreign friends."',
      speakText: 'Why do you like English? Because I want to speak with foreign friends.',
      options: ['Because', 'And', 'So', 'Although'],
      answer: 'Because',
      hint: 'Câu hỏi nguyên nhân "Why...?" được trả lời bắt đầu bằng từ "Because" (Bởi vì).',
      explanation: 'Hỏi "Why" thì trả lời bằng "Because" (Bởi vì).'
    },
    {
      id: 'e-u8-new3',
      subject: 'english',
      semester: 'hk1',
      week: 16,
      topic: 'Sắp xếp câu (Unit 8)',
      level: 'basic',
      type: 'reorder',
      prompt: 'Sắp xếp các từ thành câu hoàn chỉnh:',
      speakText: 'My favourite subject is Maths.',
      options: ['favourite', 'My', 'subject', 'is', 'Maths', '.'],
      answer: 'My favourite subject is Maths .',
      acceptableAnswers: ['My favourite subject is Maths.'],
      hint: 'Mẫu câu: My favourite subject is + môn học.',
      explanation: '"My favourite subject is Maths." (Môn học yêu thích của mình là môn Toán).'
    },
    {
      id: 'e-u8-new4',
      subject: 'english',
      semester: 'hk1',
      week: 16,
      topic: 'Đọc hiểu (Unit 8)',
      level: 'advanced',
      type: 'mcq',
      passage: 'Mai is a student in Class 4C. Her favourite subject is Art because she loves drawing animals and colouring pictures. She also likes IT because she wants to learn computer skills.',
      prompt: 'Why does Mai like Art?',
      speakText: 'Her favourite subject is Art because she loves drawing animals and colouring pictures.',
      options: [
        'Because she loves drawing animals and colouring pictures',
        'Because she likes singing English songs',
        'Because she wants to be an athlete',
        'Because she loves doing science experiments'
      ],
      answer: 'Because she loves drawing animals and colouring pictures',
      hint: 'Tìm câu: "...because she loves drawing animals and colouring pictures."',
      explanation: 'Mai thích môn Mỹ thuật vì bạn ấy thích vẽ động vật và tô màu tranh.'
    }
  ],
  'eng-w17': [ // Unit 9: Our sports day (4 questions)
    {
      id: 'e-u9-new1',
      subject: 'english',
      semester: 'hk1',
      week: 17,
      topic: 'Từ vựng (Unit 9)',
      level: 'basic',
      type: 'mcq',
      prompt: '"When will Sports Day be?" — "It will be in ______."',
      speakText: 'When will Sports Day be? It will be in November.',
      options: ['November', 'Monday', 'morning', 'gym'],
      answer: 'November',
      hint: 'Trước tháng trong năm ta dùng giới từ "in", chọn một tháng trong các phương án.',
      explanation: 'November (tháng Mười Một) là tên tháng. Mẫu câu: It will be in November.'
    },
    {
      id: 'e-u9-new2',
      subject: 'english',
      semester: 'hk1',
      week: 17,
      topic: 'Ngữ pháp (Unit 9)',
      level: 'basic',
      type: 'fill',
      prompt: 'Complete the sentence: "What are you going to do on Sports Day?" — "I am going to ______ table tennis." (chơi bóng bàn: play / plays)',
      speakText: 'I am going to play table tennis.',
      answer: 'play',
      hint: 'Sau cụm "be going to" là động từ nguyên mẫu không chia.',
      explanation: 'Sau "am going to" dùng động từ nguyên thể "play".'
    },
    {
      id: 'e-u9-new3',
      subject: 'english',
      semester: 'hk1',
      week: 17,
      topic: 'Sắp xếp câu (Unit 9)',
      level: 'basic',
      type: 'reorder',
      prompt: 'Sắp xếp các từ thành câu hoàn chỉnh:',
      speakText: 'Our sports day is in December.',
      options: ['sports', 'Our', 'day', 'is', 'in', 'December', '.'],
      answer: 'Our sports day is in December .',
      acceptableAnswers: ['Our sports day is in December.'],
      hint: 'Chủ ngữ "Our sports day" đứng đầu câu.',
      explanation: '"Our sports day is in December." (Ngày hội thể thao của trường mình vào tháng Mười Hai).'
    },
    {
      id: 'e-u9-new4',
      subject: 'english',
      semester: 'hk1',
      week: 17,
      topic: 'Ngữ pháp (Unit 9)',
      level: 'advanced',
      type: 'mcq',
      prompt: 'Choose the correct answer: "Will you take part in the running race on Sports Day?" — "Yes, ______."',
      speakText: 'Will you take part in the running race on Sports Day? Yes, I will.',
      options: ['I will', 'I do', 'I am', 'I can'],
      answer: 'I will',
      hint: 'Câu hỏi bắt đầu bằng "Will you...?", câu trả lời khẳng định là "Yes, I will."',
      explanation: 'Với câu hỏi tương lai "Will you...?", trả lời: "Yes, I will." hoặc "No, I won\'t."'
    }
  ],
  'eng-w18': [ // Unit 10: Where were you yesterday? / Break-time (4 questions)
    {
      id: 'e-u10-new1',
      subject: 'english',
      semester: 'hk1',
      week: 18,
      topic: 'Từ vựng (Unit 10)',
      level: 'basic',
      type: 'mcq',
      prompt: '"Where were you yesterday?" — "I was at the ______ with my parents to see lions and tigers."',
      speakText: 'Where were you yesterday? I was at the zoo with my parents.',
      options: ['zoo', 'classroom', 'cinema', 'gym'],
      answer: 'zoo',
      hint: 'Nơi có thể ngắm sư tử và hổ là vườn bách thú (zoo).',
      explanation: 'zoo = vườn bách thú / sở thú.'
    },
    {
      id: 'e-u10-new2',
      subject: 'english',
      semester: 'hk1',
      week: 18,
      topic: 'Ngữ pháp (Unit 10)',
      level: 'basic',
      type: 'fill',
      prompt: 'Complete the sentence with was or were: "Where ______ you yesterday afternoon?" — "I was at home."',
      speakText: 'Where were you yesterday afternoon? I was at home.',
      answer: 'were',
      hint: 'Với chủ ngữ "you" ở thì quá khứ đơn, động từ to be là "were".',
      explanation: 'Chủ ngữ "you" đi với "were" trong câu hỏi quá khứ: Where were you...?'
    },
    {
      id: 'e-u10-new3',
      subject: 'english',
      semester: 'hk1',
      week: 18,
      topic: 'Sắp xếp câu (Unit 10)',
      level: 'basic',
      type: 'reorder',
      prompt: 'Sắp xếp các từ thành câu hoàn chỉnh:',
      speakText: 'She was at the campsite yesterday.',
      options: ['She', 'was', 'at', 'the', 'campsite', 'yesterday', '.'],
      answer: 'She was at the campsite yesterday .',
      acceptableAnswers: ['She was at the campsite yesterday.'],
      hint: 'Cấu trúc: Chủ ngữ (She) + was + at the campsite + yesterday.',
      explanation: '"She was at the campsite yesterday." (Hôm qua cô ấy ở khu cắm trại).'
    },
    {
      id: 'e-u10-new4',
      subject: 'english',
      semester: 'hk1',
      week: 18,
      topic: 'Đọc hiểu (Unit 10)',
      level: 'advanced',
      type: 'mcq',
      passage: 'Yesterday was Sunday. Tony and Linda were at the school campsite. In the morning, they set up tents and played games. In the evening, they sat around the campfire and sang English songs happily.',
      prompt: 'Where were Tony and Linda yesterday?',
      speakText: 'Tony and Linda were at the school campsite.',
      options: [
        'At the school campsite',
        'At the cinema',
        'At home doing homework',
        'At the supermarket'
      ],
      answer: 'At the school campsite',
      hint: 'Tìm câu: "Tony and Linda were at the school campsite."',
      explanation: 'Tony và Linda ở khu cắm trại của trường (at the school campsite).'
    }
  ]
};

// Update englishHk1.ts
let engFileContent = fs.readFileSync('src/data/englishHk1.ts', 'utf-8');

for (const [weekId, newQs] of Object.entries(englishAdditions)) {
  const regex = new RegExp(`(id:\\s*'${weekId}',[\\s\\S]*?questions:\\s*\\[)([\\s\\S]*?)(\\n\\s*\\]\\n\\s*\\})`);
  const match = engFileContent.match(regex);
  if (match) {
    const existingQs = match[2];
    const formattedNewQs = newQs.map(q => '      ' + JSON.stringify(q, null, 6).replace(/\\n/g, '\\n')).join(',\n');
    const updatedQs = existingQs.trimEnd() + ',\n' + formattedNewQs;
    engFileContent = engFileContent.replace(regex, `$1${updatedQs}$3`);
  }
}

fs.writeFileSync('src/data/englishHk1.ts', engFileContent, 'utf-8');
console.log('Updated src/data/englishHk1.ts with 20 new English questions for Units 6-10');
