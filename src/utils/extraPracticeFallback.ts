import { Difficulty, Question, WeekLesson } from '../types';

export function generateLocalCurriculumPractice(
  lesson: WeekLesson,
  difficultyTarget: 'basic' | 'advanced' | 'all' = 'all'
): Question[] {
  const timestamp = Date.now();

  if (lesson.subject === 'english') {
    return generateEnglishFallback(lesson, timestamp, difficultyTarget);
  }
  if (lesson.subject === 'vietnamese') {
    return generateVietnameseFallback(lesson, timestamp, difficultyTarget);
  }
  return generateMathFallback(lesson, timestamp, difficultyTarget);
}

function generateMathFallback(
  lesson: WeekLesson,
  timestamp: number,
  difficultyTarget: 'basic' | 'advanced' | 'all'
): Question[] {
  const week = lesson.week;
  const isHk2 = lesson.semester === 'hk2';

  // Specific variations based on week/topic
  if (isHk2) {
    if (week >= 21 && week <= 28) {
      // Fractions
      const num1 = Math.floor(Math.random() * 4) + 1;
      const den1 = num1 + Math.floor(Math.random() * 4) + 2;
      const mult = Math.floor(Math.random() * 3) + 2;
      return [
        {
          id: `extra-math-${week}-${timestamp}-1`,
          subject: 'math',
          semester: 'hk2',
          week,
          topic: lesson.topic,
          level: 'basic',
          type: 'mcq',
          prompt: `Tìm phân số bằng phân số ${num1}/${den1} khi nhân cả tử số và mẫu số với ${mult}:`,
          options: [
            `${num1 * mult}/${den1 * mult}`,
            `${num1 * mult}/${den1}`,
            `${num1}/${den1 * mult}`,
            `${(num1 + mult)}/${(den1 + mult)}`,
          ],
          answer: `${num1 * mult}/${den1 * mult}`,
          hint: `Con lấy cả tử số và mẫu số của phân số nhân với ${mult} nhé!`,
          explanation: `${num1}/${den1} = (${num1} × ${mult})/(${den1} × ${mult}) = ${num1 * mult}/${den1 * mult}.`,
          isAiGenerated: true,
        },
        {
          id: `extra-math-${week}-${timestamp}-2`,
          subject: 'math',
          semester: 'hk2',
          week,
          topic: lesson.topic,
          level: 'basic',
          type: 'fill',
          prompt: `Một lớp học có 36 học sinh. Biết 2/3 số học sinh trong lớp là học sinh nam. Hỏi lớp học đó có bao nhiêu học sinh nam? (Chỉ ghi số)`,
          answer: '24',
          hint: 'Muốn tìm phân số của một số, con lấy số đó nhân với phân số: 36 × 2/3 = (36 : 3) × 2.',
          explanation: 'Số học sinh nam là: 36 × 2/3 = 24 (học sinh).',
          isAiGenerated: true,
        },
        {
          id: `extra-math-${week}-${timestamp}-3`,
          subject: 'math',
          semester: 'hk2',
          week,
          topic: lesson.topic,
          level: 'advanced',
          type: 'fill',
          prompt: `Tính giá trị biểu thức sau bằng cách thuận tiện: 3/7 × 5/9 + 3/7 × 4/9 = ? (Viết dạng a/b)`,
          answer: '3/7',
          hint: 'Đưa thừa số chung 3/7 ra ngoài: 3/7 × (5/9 + 4/9) = 3/7 × 9/9.',
          explanation: '3/7 × (5/9 + 4/9) = 3/7 × 1 = 3/7.',
          isAiGenerated: true,
        },
      ];
    }

    if (week >= 29 && week <= 32) {
      // Geometry (parallelogram, rhombus, areas)
      return [
        {
          id: `extra-math-${week}-${timestamp}-1`,
          subject: 'math',
          semester: 'hk2',
          week,
          topic: lesson.topic,
          level: 'basic',
          type: 'fill',
          prompt: 'Một hình bình hành có độ dài đáy là 16 cm, chiều cao tương ứng là 9 cm. Diện tích của hình bình hành là bao nhiêu cm²? (Chỉ ghi số)',
          answer: '144',
          hint: 'Công thức diện tích hình bình hành: S = a × h (đáy nhân chiều cao).',
          explanation: 'Diện tích hình bình hành là: 16 × 9 = 144 (cm²).',
          isAiGenerated: true,
        },
        {
          id: `extra-math-${week}-${timestamp}-2`,
          subject: 'math',
          semester: 'hk2',
          week,
          topic: lesson.topic,
          level: 'basic',
          type: 'fill',
          prompt: 'Một miếng bìa hình thoi có hai đường chéo dài 12 cm và 18 cm. Diện tích miếng bìa đó là bao nhiêu cm²? (Chỉ ghi số)',
          answer: '108',
          hint: 'Công thức diện tích hình thoi: S = (m × n) : 2 (tích 2 đường chéo chia cho 2).',
          explanation: 'Diện tích hình thoi là: (12 × 18) : 2 = 108 (cm²).',
          isAiGenerated: true,
        },
        {
          id: `extra-math-${week}-${timestamp}-3`,
          subject: 'math',
          semester: 'hk2',
          week,
          topic: lesson.topic,
          level: 'advanced',
          type: 'fill',
          prompt: 'Một khu đất hình chữ nhật có chiều dài 2 km, chiều rộng 1 500 m. Diện tích khu đất đó là bao nhiêu ki-lô-mét vuông (km²)? (Chỉ ghi số hoặc thập phân)',
          answer: '3',
          acceptableAnswers: ['3.0', '3,0'],
          hint: 'Đổi 1 500 m = 1,5 km. Diện tích = 2 × 1,5 = 3 km².',
          explanation: 'Đổi 1 500 m = 1,5 km. Diện tích là: 2 × 1,5 = 3 (km²).',
          isAiGenerated: true,
        },
      ];
    }
  }

  // General Math HK1 or review with Circular 27 formats
  return [
    {
      id: `extra-math-${week}-${timestamp}-1`,
      subject: 'math',
      semester: lesson.semester,
      week,
      topic: lesson.topic,
      level: 'basic',
      cognitiveLevel: 1,
      part: 'trac_nghiem',
      type: 'fill',
      prompt: `Tính giá trị của biểu thức: 1 500 + 250 × 4 = ?`,
      answer: '2500',
      acceptableAnswers: ['2 500'],
      hint: 'Con thực hiện phép nhân 250 × 4 = 1 000 trước, rồi cộng 1 500.',
      explanation: '1 500 + (250 × 4) = 1 500 + 1 000 = 2 500.',
      isAiGenerated: true,
    },
    {
      id: `extra-math-${week}-${timestamp}-2`,
      subject: 'math',
      semester: lesson.semester,
      week,
      topic: lesson.topic,
      level: 'basic',
      cognitiveLevel: 2,
      part: 'trac_nghiem',
      type: 'true_false',
      prompt: 'Đúng ghi Đ, sai ghi S vào ô trống:',
      trueFalseItems: [
        { id: 'tf-ex1', statement: 'Số liền trước của số 800 000 là 799 999.', answer: 'Đ' },
        { id: 'tf-ex2', statement: 'Số lớn nhất có năm chữ số là 99 990.', answer: 'S' }
      ],
      answer: 'a: Đ; b: S',
      hint: 'Số liền trước bớt 1, số lớn nhất có 5 chữ số là 99 999.',
      explanation: 'a) Đúng; b) Sai vì số lớn nhất có năm chữ số là 99 999.',
      isAiGenerated: true,
    },
    {
      id: `extra-math-${week}-${timestamp}-3`,
      subject: 'math',
      semester: lesson.semester,
      week,
      topic: lesson.topic,
      level: 'advanced',
      cognitiveLevel: 3,
      part: 'tu_luan',
      type: 'essay_problem',
      prompt: 'Giải bài toán sau: Hai bạn Mai và Lan có tổng cộng 56 quyển vở. Biết Mai có nhiều hơn Lan 14 quyển vở. Hỏi Mai có bao nhiêu quyển vở?',
      answer: '35 quyển vở',
      acceptableAnswers: ['35', '35 quyển', '35 quyển vở'],
      hint: 'Mai là số lớn: (Tổng + Hiệu) : 2 = (56 + 14) : 2.',
      explanation: 'Bài giải:\nSố vở của Mai là:\n  (56 + 14) : 2 = 35 (quyển vở)\nĐáp số: 35 quyển vở.',
      isAiGenerated: true,
    },
  ];
}

function generateEnglishFallback(
  lesson: WeekLesson,
  timestamp: number,
  difficultyTarget: 'basic' | 'advanced' | 'all'
): Question[] {
  const week = lesson.week;

  if (week <= 5) {
    return [
      {
        id: `extra-eng-${week}-${timestamp}-1`,
        subject: 'english',
        semester: 'hk1',
        week,
        topic: lesson.topic,
        level: 'basic',
        type: 'mcq',
        prompt: 'Choose the correct word: "Where is Akiko from?" — "She is from ______."',
        speakText: 'Where is Akiko from? She is from Japan.',
        options: ['Japan', 'Japanese', 'English', 'Sunday'],
        answer: 'Japan',
        hint: 'Sau "from" là tên quốc gia (Japan).',
        explanation: 'Akiko đến từ nước Nhật (Japan).',
        isAiGenerated: true,
      },
      {
        id: `extra-eng-${week}-${timestamp}-2`,
        subject: 'english',
        semester: 'hk1',
        week,
        topic: lesson.topic,
        level: 'basic',
        type: 'reorder',
        prompt: 'Sắp xếp các từ thành câu hoàn chỉnh:',
        speakText: 'What time do you go to bed?',
        options: ['bed', 'do', 'go', 'to', 'time', 'What', 'you', '?'],
        answer: 'What time do you go to bed ?',
        acceptableAnswers: ['What time do you go to bed?'],
        hint: 'Mẫu câu hỏi giờ đi ngủ: What time do you go to bed?',
        explanation: '"What time do you go to bed?" (Bạn đi ngủ lúc mấy giờ?).',
        isAiGenerated: true,
      },
      {
        id: `extra-eng-${week}-${timestamp}-3`,
        subject: 'english',
        semester: 'hk1',
        week,
        topic: lesson.topic,
        level: 'advanced',
        type: 'fill',
        prompt: 'Fill in the blank with one preposition: "I often visit my grandparents ______ the weekend." (in / on / at)',
        speakText: 'I often visit my grandparents at the weekend.',
        answer: 'at',
        acceptableAnswers: ['on'],
        hint: 'Cụm từ chỉ thời gian: at the weekend (hoặc on the weekend trong tiếng Anh Mỹ).',
        explanation: 'Dùng "at the weekend" (hoặc "on the weekend").',
        isAiGenerated: true,
      },
    ];
  }

  return [
    {
      id: `extra-eng-${week}-${timestamp}-1`,
      subject: 'english',
      semester: lesson.semester,
      week,
      topic: lesson.topic,
      level: 'basic',
      type: 'mcq',
      prompt: 'Choose the correct answer: "What are you doing?" — "I am ______ TV in the living room."',
      speakText: 'I am watching TV in the living room.',
      options: ['watching', 'watch', 'watched', 'watches'],
      answer: 'watching',
      hint: 'Thì hiện tại tiếp diễn: am + V-ing -> watching.',
      explanation: 'I am watching TV = Tôi đang xem TV.',
      isAiGenerated: true,
    },
    {
      id: `extra-eng-${week}-${timestamp}-2`,
      subject: 'english',
      semester: lesson.semester,
      week,
      topic: lesson.topic,
      level: 'basic',
      type: 'reorder',
      prompt: 'Sắp xếp các từ thành câu hoàn chỉnh:',
      speakText: 'What does your father look like?',
      options: ['father', 'look', 'your', 'like', 'What', 'does', '?'],
      answer: 'What does your father look like ?',
      acceptableAnswers: ['What does your father look like?'],
      hint: 'Mẫu câu hỏi ngoại hình: What does your father look like?',
      explanation: '"What does your father look like?" (Bố của bạn trông như thế nào?).',
      isAiGenerated: true,
    },
    {
      id: `extra-eng-${week}-${timestamp}-3`,
      subject: 'english',
      semester: lesson.semester,
      week,
      topic: lesson.topic,
      level: 'advanced',
      type: 'fill',
      prompt: 'Complete the comparison: "Linda is t______ than Mary." (cao hơn)',
      speakText: 'Linda is taller than Mary.',
      answer: 'taller',
      hint: 'Tính từ ngắn "tall" thêm đuôi -er thành taller (cao hơn).',
      explanation: 'taller than = cao hơn.',
      isAiGenerated: true,
    },
  ];
}

function generateVietnameseFallback(
  lesson: WeekLesson,
  timestamp: number,
  _difficultyTarget: 'basic' | 'advanced' | 'all'
): Question[] {
  const week = lesson.week;
  const isHk2 = lesson.semester === 'hk2';

  if (isHk2) {
    return [
      {
        id: `extra-vn-${week}-${timestamp}-1`,
        subject: 'vietnamese',
        semester: 'hk2',
        week,
        topic: lesson.topic,
        level: 'basic',
        cognitiveLevel: 1,
        part: 'trac_nghiem',
        type: 'mcq',
        prompt: 'Trong câu "Mùa xuân, những chồi non xanh biếc khẽ đung đưa trước gió.", bộ phận nào là trạng ngữ?',
        options: [
          'Mùa xuân',
          'những chồi non xanh biếc',
          'khẽ đung đưa trước gió',
          'trước gió',
        ],
        answer: 'Mùa xuân',
        hint: 'Trạng ngữ chỉ thời gian thường đứng đầu câu và ngăn cách với nòng cốt câu bằng dấu phẩy.',
        explanation: '"Mùa xuân" là trạng ngữ chỉ thời gian, trả lời cho câu hỏi "Khi nào?".',
        isAiGenerated: true,
      },
      {
        id: `extra-vn-${week}-${timestamp}-2`,
        subject: 'vietnamese',
        semester: 'hk2',
        week,
        topic: lesson.topic,
        level: 'basic',
        cognitiveLevel: 2,
        part: 'trac_nghiem',
        type: 'true_false',
        prompt: 'Đúng ghi Đ, sai ghi S cho các nhận xét về thành phần câu sau:',
        trueFalseItems: [
          { id: 'tf-vn-1', statement: 'Chủ ngữ là thành phần chính nêu sự vật được nói đến trong câu.', answer: 'Đ' },
          { id: 'tf-vn-2', statement: 'Trạng ngữ là thành phần chính bắt buộc phải có trong mọi câu.', answer: 'S' },
          { id: 'tf-vn-3', statement: 'Dấu ngoặc đơn dùng để đánh dấu phần chú thích trong câu.', answer: 'Đ' },
        ],
        answer: 'a: Đ; b: S; c: Đ',
        hint: 'Câu có hai thành phần chính là chủ ngữ và vị ngữ; trạng ngữ là thành phần phụ.',
        explanation: 'a) Đúng; b) Sai vì trạng ngữ là thành phần phụ; c) Đúng.',
        isAiGenerated: true,
      },
      {
        id: `extra-vn-${week}-${timestamp}-3`,
        subject: 'vietnamese',
        semester: 'hk2',
        week,
        topic: lesson.topic,
        level: 'advanced',
        cognitiveLevel: 3,
        part: 'tu_luan',
        type: 'essay_writing',
        prompt: 'Đặt một câu có trạng ngữ chỉ nơi chốn để miêu tả một loài cây hoặc con vật mà em yêu thích.',
        answer: 'Ngoài sân trường, cây phượng vĩ đang xòe tán lá xanh mát.',
        acceptableAnswers: ['Trong vườn nhà, chú mèo mướp đang nằm phơi nắng.'],
        hint: 'Con bắt đầu câu bằng cụm từ chỉ nơi chốn (Ngoài sân trường, Trong khu vườn,...) rồi thêm dấu phẩy, tiếp đến là chủ ngữ và vị ngữ nhé!',
        explanation: 'Ví dụ đạt chuẩn: "Ngoài sân trường, cây phượng vĩ đang xòe tán lá xanh mát." (Trạng ngữ nơi chốn: Ngoài sân trường).',
        isAiGenerated: true,
      },
    ];
  }

  return [
    {
      id: `extra-vn-${week}-${timestamp}-1`,
      subject: 'vietnamese',
      semester: 'hk1',
      week,
      topic: lesson.topic,
      level: 'basic',
      cognitiveLevel: 1,
      part: 'trac_nghiem',
      type: 'mcq',
      prompt: 'Dòng nào dưới đây gồm toàn các động từ chỉ hoạt động học tập?',
      options: [
        'đọc, viết, tính toán, suy nghĩ',
        'sách vở, bút chì, bảng đen, thước kẻ',
        'chăm chỉ, thông minh, cẩn thận, nhanh nhẹn',
        'thầy giáo, học sinh, lớp học, trường học',
      ],
      answer: 'đọc, viết, tính toán, suy nghĩ',
      hint: 'Động từ là những từ chỉ hoạt động, trạng thái của sự vật.',
      explanation: 'Các từ "đọc, viết, tính toán, suy nghĩ" đều là động từ chỉ hoạt động học tập.',
      isAiGenerated: true,
    },
    {
      id: `extra-vn-${week}-${timestamp}-2`,
      subject: 'vietnamese',
      semester: 'hk1',
      week,
      topic: lesson.topic,
      level: 'basic',
      cognitiveLevel: 2,
      part: 'trac_nghiem',
      type: 'matching',
      prompt: 'Nối mỗi từ ở Cột A với từ loại đúng ở Cột B:',
      matchingPairs: [
        { id: 'mv1', left: 'mặt trời', right: 'Danh từ' },
        { id: 'mv2', left: 'tỏa sáng', right: 'Động từ' },
        { id: 'mv3', left: 'rực rỡ', right: 'Tính từ' },
      ],
      answer: 'mặt trời ↔ Danh từ; tỏa sáng ↔ Động từ; rực rỡ ↔ Tính từ',
      hint: 'Danh từ chỉ sự vật, động từ chỉ hoạt động, tính từ chỉ đặc điểm.',
      explanation: '"mặt trời" là danh từ, "tỏa sáng" là động từ, "rực rỡ" là tính từ.',
      isAiGenerated: true,
    },
    {
      id: `extra-vn-${week}-${timestamp}-3`,
      subject: 'vietnamese',
      semester: 'hk1',
      week,
      topic: lesson.topic,
      level: 'advanced',
      cognitiveLevel: 3,
      part: 'tu_luan',
      type: 'essay_writing',
      prompt: 'Viết 1 câu có sử dụng biện pháp nhân hóa để tả một sự vật quen thuộc xung quanh em (mây, gió, cây cối hoặc dòng sông).',
      answer: 'Chị gió nhẹ nhàng hát ru cho hàng tre xanh ngủ ngon.',
      acceptableAnswers: ['Ông mặt trời thức dậy từ rất sớm để sưởi ấm cho muôn loài.'],
      hint: 'Con gọi sự vật bằng từ gọi người (ông, chị, bác, bé...) hoặc tả sự vật bằng hành động của con người (mỉm cười, trò chuyện, hát ru...).',
      explanation: 'Ví dụ chuẩn: "Chị gió nhẹ nhàng hát ru cho hàng tre xanh ngủ ngon." (Nhân hóa gió bằng từ "chị" và hoạt động "hát ru").',
      isAiGenerated: true,
    },
  ];
}
