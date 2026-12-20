import { Question, Subject, WeekLesson } from '../types';

function hashKey(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedInput: string): () => number {
  let state = hashKey(seedInput) || 123456789;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function formatSpaceNum(n: number): string {
  const s = String(Math.round(n));
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function mkAdvQ(
  id: string,
  lesson: WeekLesson,
  partial: Omit<Question, 'id' | 'subject' | 'semester' | 'week' | 'topic' | 'level' | 'cognitiveLevel'> & {
    topic?: string;
    cognitiveLevel?: 2 | 3;
  }
): Question {
  return {
    id,
    subject: lesson.subject,
    semester: lesson.semester,
    week: lesson.week,
    topic: partial.topic || lesson.topic,
    level: 'advanced',
    cognitiveLevel: partial.cognitiveLevel ?? 3,
    part: partial.part ?? (partial.type === 'mcq' || partial.type === 'true_false' || partial.type === 'matching' || partial.type === 'reorder' ? 'trac_nghiem' : 'tu_luan'),
    ...partial,
  };
}

// ============================================================================
// TOÁN 4 — BÀI TẬP NÂNG CAO THEO ĐÚNG CHỦ ĐỀ TỪNG BÀI (74 BÀI)
// ============================================================================

type MathTemplateFactory = (lesson: WeekLesson, rng: () => number, idPrefix: string) => Question[];

function mathTemplatesForLesson(lesson: WeekLesson): MathTemplateFactory {
  const num = lesson.lessonNumber ?? 0;
  const id = lesson.id;

  // Chủ đề 1: Ôn tập & biểu thức chứa chữ & giải toán 3 bước (Bài 1–6)
  if (num >= 1 && num <= 6) {
    return (l, rng, prefix) => {
      const a = randInt(rng, 2, 5);
      const b = randInt(rng, 3, 7);
      const c = randInt(rng, 10, 25);
      const p1 = randInt(rng, 12, 18) * 1000;
      const p2 = randInt(rng, 5, 9) * 1000;
      const q1 = randInt(rng, 3, 5);
      const q2 = randInt(rng, 4, 6);
      const totalMoney = p1 * q1 + p2 * q2;
      const oddStart = randInt(rng, 11, 21);
      const pairSum = 1000;

      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Tìm số lẻ nhỏ nhất có năm chữ số khác nhau mà chữ số hàng chục nghìn là ${a} và chữ số hàng đơn vị là ${b % 2 === 0 ? b + 1 : b}. (Viết liền không dấu cách)`,
          answer: `${a}012${b % 2 === 0 ? b + 1 : b}`,
          acceptableAnswers: [`${a}0 12${b % 2 === 0 ? b + 1 : b}`, `${formatSpaceNum(Number(`${a}012${b % 2 === 0 ? b + 1 : b}`))}`],
          hint: 'Muốn số nhỏ nhất có 5 chữ số khác nhau, chọn các chữ số ở hàng cao nhỏ nhất có thể (0, 1, 2...) và không trùng chữ số đã chọn.',
          explanation: `Hàng chục nghìn là ${a}, hàng đơn vị lẻ là ${b % 2 === 0 ? b + 1 : b}. Các hàng nghìn, trăm, chục chọn nhỏ nhất khác nhau từ 0, 1, 2 nên được ${a}012${b % 2 === 0 ? b + 1 : b}.`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: `Cho biểu thức A = m × ${a} + n : ${b}. Tính giá trị của A khi m = ${c * 10} và n = ${b * 120}.`,
          answer: String(c * 10 * a + 120),
          acceptableAnswers: [formatSpaceNum(c * 10 * a + 120)],
          hint: 'Thay m và n vào biểu thức rồi thực hiện nhân, chia trước, cộng sau.',
          explanation: `A = ${c * 10} × ${a} + ${b * 120} : ${b} = ${c * 10 * a} + 120 = ${c * 10 * a + 120}.`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'essay_problem',
          prompt: `Mẹ mua ${q1} hộp bút màu giá ${formatSpaceNum(p1)} đồng/hộp và ${q2} quyển vở giá ${formatSpaceNum(p2)} đồng/quyển. Mẹ đưa cô bán hàng ${formatSpaceNum(totalMoney + 20000)} đồng. Hỏi cô bán hàng phải trả lại mẹ bao nhiêu đồng?`,
          answer: '20000',
          acceptableAnswers: ['20 000', '20 000 đồng', '20000 đồng', '20.000'],
          hint: `Bước 1: Tính tiền ${q1} hộp bút. Bước 2: Tính tiền ${q2} quyển vở. Bước 3: Tính tổng tiền rồi lấy tiền mẹ đưa trừ đi tổng tiền.`,
          explanation: `Tổng tiền mua hàng: ${formatSpaceNum(p1 * q1)} + ${formatSpaceNum(p2 * q2)} = ${formatSpaceNum(totalMoney)} (đồng). Cô bán hàng trả lại: ${formatSpaceNum(totalMoney + 20000)} - ${formatSpaceNum(totalMoney)} = 20 000 (đồng).`,
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'mcq',
          prompt: `Trong các số từ ${oddStart} đến ${oddStart + 20}, có bao nhiêu số chẵn?`,
          options: ['9 số', '10 số', '11 số', '12 số'],
          answer: oddStart % 2 === 1 ? '10 số' : '11 số',
          hint: 'Kiểm tra số đầu và số cuối là số chẵn hay số lẻ rồi đếm cách đều 2 đơn vị.',
          explanation:
            oddStart % 2 === 1
              ? `Vì ${oddStart} và ${oddStart + 20} đều là số lẻ nên dãy số chẵn từ ${oddStart + 1} đến ${oddStart + 19} có (${oddStart + 19} - ${oddStart + 1}) : 2 + 1 = 10 (số).`
              : `Vì ${oddStart} và ${oddStart + 20} đều là số chẵn nên có (${oddStart + 20} - ${oddStart}) : 2 + 1 = 11 (số).`,
        }),
        mkAdvQ(`${prefix}-5`, l, {
          type: 'fill',
          prompt: `Tổng của hai số chẵn liên tiếp bằng ${pairSum + 2}. Tìm số chẵn lớn hơn trong hai số đó.`,
          answer: String((pairSum + 2) / 2 + 1),
          hint: 'Hai số chẵn liên tiếp hơn kém nhau 2 đơn vị. Số lớn = (Tổng + Hiệu) : 2.',
          explanation: `Hiệu hai số là 2. Số lớn là (${pairSum + 2} + 2) : 2 = ${(pairSum + 2) / 2 + 1}.`,
        }),
      ];
    };
  }

  // Chủ đề 2: Góc, đo góc (Bài 7–9)
  if (num >= 7 && num <= 9) {
    return (l, rng, prefix) => {
      const h1 = pick(rng, [4, 5, 7, 8] as const);
      const deg1 = h1 <= 6 ? h1 * 30 : (12 - h1) * 30;
      const h2 = pick(rng, [1, 2, 10, 11] as const);
      const deg2 = h2 <= 6 ? h2 * 30 : (12 - h2) * 30;
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Mỗi giờ trên mặt đồng hồ tương ứng với một góc 30°. Lúc ${h1} giờ đúng, kim giờ và kim phút tạo thành một góc có số đo là bao nhiêu độ? (Chỉ ghi số)`,
          answer: String(deg1),
          acceptableAnswers: [`${deg1}°`, `${deg1} độ`],
          visual: { kind: 'angle_clock', hour: h1, minute: 0, label: `${h1} giờ đúng` },
          hint: `Đếm số khoảng giờ ngắn nhất giữa kim phút (số 12) và kim giờ (số ${h1}), rồi nhân với 30°.`,
          explanation: `Từ số 12 đến số ${h1} theo cung ngắn nhất có ${deg1 / 30} khoảng giờ. Số đo góc là ${deg1 / 30} × 30° = ${deg1}°.`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'mcq',
          prompt: `Góc tạo bởi hai kim đồng hồ lúc ${h2} giờ đúng và lúc ${h1} giờ đúng lần lượt là loại góc nào?`,
          options: [
            'Góc nhọn và góc tù',
            'Góc vuông và góc tù',
            'Góc nhọn và góc bẹt',
            'Cả hai đều là góc tù',
          ],
          answer: 'Góc nhọn và góc tù',
          hint: `Lúc ${h2} giờ đúng góc đo được là ${deg2}° (< 90°), còn lúc ${h1} giờ đúng góc đo được là ${deg1}° (> 90° và < 180°).`,
          explanation: `${deg2}° < 90° nên là góc nhọn; 90° < ${deg1}° < 180° nên là góc tù.`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: `Một góc tù có số đo lớn hơn góc vuông 35° và nhỏ hơn góc bẹt bao nhiêu độ? (Chỉ ghi số)`,
          answer: '55',
          acceptableAnswers: ['55°', '55 độ'],
          visual: { kind: 'protractor', angle: 125, label: 'Góc tù 125°' },
          hint: 'Tính số đo góc tù: 90° + 35° = 125°. Sau đó lấy 180° trừ đi số đo vừa tìm.',
          explanation: 'Góc tù đó đo được 90° + 35° = 125°. Góc đó nhỏ hơn góc bẹt (180°) là: 180° - 125° = 55°.',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'true_false',
          prompt: 'Đúng ghi Đ, sai ghi S cho các nhận xét nâng cao về góc:',
          trueFalseItems: [
            { id: 'adv-g1', statement: 'Tổng số đo hai góc vuông đúng bằng số đo một góc bẹt.', answer: 'Đ' },
            { id: 'adv-g2', statement: 'Một góc tù luôn lớn hơn tổng của hai góc nhọn bất kỳ.', answer: 'S' },
            { id: 'adv-g3', statement: 'Lúc 6 giờ đúng, hai kim đồng hồ tạo thành góc bẹt 180°.', answer: 'Đ' },
          ],
          answer: 'a: Đ; b: S; c: Đ',
          hint: 'Ví dụ hai góc nhọn 80° + 80° = 160° có thể lớn hơn một góc tù 100°.',
          explanation: 'a) 90° + 90° = 180° (Đ); b) Hai góc nhọn 75° + 75° = 150° > 120° (S); c) Đúng.',
        }),
      ];
    };
  }

  // Chủ đề 3: Số có 6 chữ số, hàng và lớp, lớp triệu, làm tròn, dãy số tự nhiên (Bài 10–16)
  if (num >= 10 && num <= 16) {
    return (l, rng, prefix) => {
      const k = randInt(rng, 25, 85);
      const rounded = k * 1000;
      const step = pick(rng, [4, 5, 6] as const);
      const start = randInt(rng, 10, 30);
      const nth = 12;
      const nthVal = start + (nth - 1) * step;
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Một số tự nhiên khi làm tròn đến hàng nghìn thì được ${formatSpaceNum(rounded)}. Hỏi số tự nhiên lớn nhất có thể ban đầu là số nào?`,
          answer: String(rounded + 499),
          acceptableAnswers: [formatSpaceNum(rounded + 499)],
          hint: 'Để làm tròn xuống về hàng nghìn giữ nguyên, chữ số hàng trăm lớn nhất có thể là 4, hàng chục và hàng đơn vị lớn nhất là 9.',
          explanation: `Số lớn nhất làm tròn đến hàng nghìn được ${formatSpaceNum(rounded)} là ${formatSpaceNum(rounded + 499)} (vì hàng trăm là 4 < 5).`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: `Tìm số tự nhiên nhỏ nhất khi làm tròn đến hàng nghìn được ${formatSpaceNum(rounded)}.`,
          answer: String(rounded - 500),
          acceptableAnswers: [formatSpaceNum(rounded - 500)],
          hint: 'Để làm tròn lên thành hàng nghìn tiếp theo, phần trăm-chục-đơn vị nhỏ nhất là 500.',
          explanation: `Số nhỏ nhất làm tròn lên được ${formatSpaceNum(rounded)} là ${formatSpaceNum(rounded - 500)}.`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: `Cho dãy số cách đều: ${start}; ${start + step}; ${start + 2 * step}; ... Hỏi số hạng thứ ${nth} của dãy là số nào?`,
          answer: String(nthVal),
          hint: `Quy luật: mỗi số hơn số đứng trước ${step} đơn vị. Số thứ ${nth} = ${start} + (${nth} - 1) × ${step}.`,
          explanation: `Số hạng thứ ${nth} là: ${start} + ${nth - 1} × ${step} = ${nthVal}.`,
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'mcq',
          prompt: 'Trong số 45 708 912, giá trị của chữ số 7 lớn hơn giá trị của chữ số 9 bao nhiêu đơn vị?',
          options: ['699 100', '700 900', '690 100', '699 900'],
          answer: '699 100',
          hint: 'Chữ số 7 ở hàng trăm nghìn (700 000), chữ số 9 ở hàng trăm (900).',
          explanation: '700 000 - 900 = 699 100.',
        }),
      ];
    };
  }

  // Chủ đề 4: Đo đại lượng (Bài 17–21)
  if (num >= 17 && num <= 21) {
    return (l, rng, prefix) => {
      const tan = randInt(rng, 2, 5);
      const ta = randInt(rng, 3, 8);
      const totalKg = tan * 1000 + ta * 100 + 50;
      const year = randInt(rng, 1801, 1995);
      const century = Math.ceil(year / 100);
      const sideM = randInt(rng, 4, 8);
      const tileCm = 20;
      const tilesNeeded = ((sideM * 100) / tileCm) * ((sideM * 100) / tileCm);
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Một kho hàng có ${tan} tấn ${ta} tạ 50 kg gạo, chia đều vào các bao mỗi bao 50 kg. Hỏi chia được tất cả bao nhiêu bao gạo?`,
          answer: String(totalKg / 50),
          visual: { kind: 'balance_scale', leftLabel: `${tan} tấn ${ta} tạ 50 kg`, rightLabel: '? bao × 50 kg' },
          hint: 'Đổi toàn bộ khối lượng sang ki-lô-gam (1 tấn = 1 000 kg, 1 tạ = 100 kg), rồi chia cho 50.',
          explanation: `${tan} tấn ${ta} tạ 50 kg = ${formatSpaceNum(totalKg)} kg. Số bao gạo là: ${formatSpaceNum(totalKg)} : 50 = ${totalKg / 50} (bao).`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: `Một sân chơi hình vuông cạnh ${sideM} m được lát kín bằng các viên gạch hình vuông cạnh 20 cm. Hỏi cần bao nhiêu viên gạch? (Coi mạch vữa không đáng kể)`,
          answer: String(tilesNeeded),
          acceptableAnswers: [formatSpaceNum(tilesNeeded)],
          hint: `Đổi ${sideM} m = ${sideM * 100} cm (hoặc tính diện tích sân bằng cm² rồi chia diện tích 1 viên gạch 20 × 20 = 400 cm²).`,
          explanation: `Diện tích sân: ${sideM} × ${sideM} = ${sideM * sideM} m² = ${formatSpaceNum(sideM * sideM * 10000)} cm². Diện tích 1 viên: 400 cm². Số gạch: ${tilesNeeded} viên.`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'mcq',
          prompt: `Năm ${year} thuộc thế kỉ nào và cách năm 2026 bao nhiêu năm?`,
          options: [
            `Thế kỉ ${century}, cách ${2026 - year} năm`,
            `Thế kỉ ${century - 1}, cách ${2026 - year} năm`,
            `Thế kỉ ${century}, cách ${2026 - year + 10} năm`,
            `Thế kỉ ${century + 1}, cách ${2026 - year} năm`,
          ],
          answer: `Thế kỉ ${century}, cách ${2026 - year} năm`,
          hint: 'Lấy 2 chữ số đầu của năm cộng thêm 1 (nếu hai chữ số cuối khác 00) để biết thế kỉ.',
          explanation: `Năm ${year} thuộc thế kỉ ${century} (từ ${century * 100 - 99} đến ${century * 100}). Cách 2026 là 2026 - ${year} = ${2026 - year} năm.`,
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'fill',
          prompt: 'Đổi đơn vị: 3 phút 45 giây + 2 phút 35 giây = ? giây (Chỉ ghi số)',
          answer: '380',
          hint: 'Cộng riêng phút và giây hoặc đổi tất cả ra giây: (3×60+45) + (2×60+35).',
          explanation: '3 phút 45 giây = 225 giây; 2 phút 35 giây = 155 giây. Tổng = 225 + 155 = 380 (giây).',
        }),
      ];
    };
  }

  // Chủ đề 5–6: Cộng trừ nhiều chữ số & Tổng - Hiệu (Bài 22–26)
  if (num >= 22 && num <= 26) {
    return (l, rng, prefix) => {
      const halfPeri = randInt(rng, 40, 70);
      const diff = randInt(rng, 8, 18);
      const adjustedDiff = diff % 2 === halfPeri % 2 ? diff : diff + 1;
      const length = (halfPeri + adjustedDiff) / 2;
      const width = halfPeri - length;
      const area = length * width;
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'essay_problem',
          prompt: `Một mảnh đất hình chữ nhật có chu vi là ${halfPeri * 2} m. Chiều dài hơn chiều rộng ${adjustedDiff} m. Tính diện tích mảnh đất đó (m²).`,
          answer: String(area),
          acceptableAnswers: [`${area} m²`, `${area} m2`, formatSpaceNum(area)],
          hint: `Bước 1: Tìm tổng chiều dài và chiều rộng (Nửa chu vi = Chu vi : 2 = ${halfPeri} m). Bước 2: Tìm dài, rộng theo dạng Tổng - Hiệu. Bước 3: Tính diện tích.`,
          explanation: `Nửa chu vi: ${halfPeri * 2} : 2 = ${halfPeri} (m). Chiều dài: (${halfPeri} + ${adjustedDiff}) : 2 = ${length} (m). Chiều rộng: ${length} - ${adjustedDiff} = ${width} (m). Diện tích: ${length} × ${width} = ${area} (m²).`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: 'Tính nhanh tổng dãy số sau: 1 + 2 + 3 + ... + 19 + 20 = ?',
          answer: '210',
          hint: 'Ghép cặp đầu - cuối: (1 + 20) + (2 + 19) + ... Có tất cả 20 : 2 = 10 cặp.',
          explanation: 'Có 10 cặp số, mỗi cặp có tổng 21. Vậy tổng = 21 × 10 = 210.',
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: 'Tìm hai số lẻ có tổng bằng 120, biết giữa chúng có đúng 3 số chẵn liên tiếp. Số lớn là bao nhiêu?',
          answer: '63',
          hint: 'Giữa hai số lẻ có 3 số chẵn liên tiếp thì hiệu của hai số lẻ đó là 3 × 2 = 6.',
          explanation: 'Hiệu hai số lẻ là 6. Số lớn = (120 + 6) : 2 = 63 (hai số là 57 và 63, giữa có 58, 60, 62).',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'fill',
          prompt: 'Tìm x biết: (x + 25 400) - 18 650 = 42 750.',
          answer: '36000',
          acceptableAnswers: ['36 000'],
          hint: 'Tìm (x + 25 400) = 42 750 + 18 650 trước, rồi tìm x.',
          explanation: 'x + 25 400 = 61 400 => x = 61 400 - 25 400 = 36 000.',
        }),
      ];
    };
  }

  // Chủ đề 7: Vuông góc, song song, hình bình hành, hình thoi (Bài 27–32)
  if (num >= 27 && num <= 32) {
    return (l, rng, prefix) => {
      const h = randInt(rng, 6, 12);
      const base = h * 3;
      const d1 = randInt(rng, 8, 16) * 2;
      const d2 = randInt(rng, 5, 11) * 2;
      const areaRhombus = (d1 * d2) / 2;
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Một hình bình hành có chiều cao ${h} cm và độ dài đáy gấp 3 lần chiều cao. Diện tích hình bình hành đó là bao nhiêu cm²? (Chỉ ghi số)`,
          answer: String(base * h),
          acceptableAnswers: [`${base * h} cm²`, `${base * h} cm2`],
          visual: { kind: 'parallelogram', base, height: h, unit: 'cm' },
          hint: `Tính đáy = ${h} × 3 = ${base} cm, rồi lấy đáy × chiều cao.`,
          explanation: `Độ dài đáy: ${h} × 3 = ${base} (cm). Diện tích: ${base} × ${h} = ${base * h} (cm²).`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: `Một hình thoi có diện tích ${areaRhombus} cm² và độ dài một đường chéo là ${d1} cm. Tính độ dài đường chéo còn lại (cm).`,
          answer: String(d2),
          acceptableAnswers: [`${d2} cm`],
          visual: { kind: 'rhombus', d1, d2, unit: 'cm' },
          hint: 'Vì S = (m × n) : 2 nên đường chéo còn lại = (S × 2) : đường chéo đã biết.',
          explanation: `Độ dài đường chéo còn lại là: (${areaRhombus} × 2) : ${d1} = ${d2} (cm).`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'mcq',
          prompt: 'Cho hình chữ nhật ABCD. Hai cạnh đối diện AB và DC có mối quan hệ nào và hai cạnh kề AB và BC có mối quan hệ nào?',
          options: [
            'AB song song với DC; AB vuông góc với BC',
            'AB vuông góc với DC; AB song song với BC',
            'Cả hai cặp cạnh đều song song',
            'Cả hai cặp cạnh đều vuông góc',
          ],
          answer: 'AB song song với DC; AB vuông góc với BC',
          visual: { kind: 'lines_relation', relation: 'perpendicular', labelA: 'AB', labelB: 'BC' },
          hint: 'Hình chữ nhật có các cạnh đối song song và 4 góc vuông.',
          explanation: 'Trong hình chữ nhật, hai cạnh đối song song và hai cạnh kề vuông góc với nhau.',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'fill',
          prompt: 'Một hình thoi có chu vi bằng 48 cm. Độ dài một cạnh của hình thoi đó là bao nhiêu cm?',
          answer: '12',
          acceptableAnswers: ['12 cm'],
          hint: 'Hình thoi có 4 cạnh bằng nhau.',
          explanation: 'Độ dài cạnh hình thoi là: 48 : 4 = 12 (cm).',
        }),
      ];
    };
  }

  // Ôn tập HK1 (Bài 33–37)
  if (num >= 33 && num <= 37) {
    return (l, rng, prefix) => {
      const a = randInt(rng, 14, 24);
      const b = randInt(rng, 5, 11);
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'essay_problem',
          prompt: `Một thửa ruộng hình chữ nhật có nửa chu vi ${a * 2} m, chiều dài hơn chiều rộng ${b * 2} m. Người ta trồng rau trên thửa ruộng đó, cứ 1 m² thu hoạch được 3 kg rau. Hỏi cả thửa ruộng thu hoạch được bao nhiêu ki-lô-gam rau?`,
          answer: String((a + b) * (a - b) * 3),
          acceptableAnswers: [`${(a + b) * (a - b) * 3} kg`, formatSpaceNum((a + b) * (a - b) * 3)],
          hint: 'Tìm chiều dài và chiều rộng (Tổng-Hiệu), tính diện tích, rồi nhân với 3 kg.',
          explanation: `Dài = (${a * 2} + ${b * 2}) : 2 = ${a + b} (m); Rộng = ${a - b} (m). Diện tích = ${(a + b) * (a - b)} m². Lượng rau = ${(a + b) * (a - b) * 3} kg.`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: 'Tính nhanh: 12 450 + 38 720 + 7 550 + 11 280 = ?',
          answer: '70000',
          acceptableAnswers: ['70 000'],
          hint: 'Ghép (12 450 + 7 550) và (38 720 + 11 280).',
          explanation: '(12 450 + 7 550) + (38 720 + 11 280) = 20 000 + 50 000 = 70 000.',
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: 'Số gồm 5 triệu, 4 chục nghìn, 8 trăm và 3 đơn vị viết là số nào? (Viết liền không dấu cách)',
          answer: '5040803',
          acceptableAnswers: ['5 040 803'],
          hint: 'Các hàng không có giá trị (trăm nghìn, nghìn, chục) viết chữ số 0.',
          explanation: 'Số đó là 5 040 803.',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'mcq',
          prompt: 'Một đội xe gồm 3 xe nhỏ chở được 2 tấn 4 tạ hàng và 2 xe lớn chở được 4 tấn 6 tạ hàng. Cả đội xe chở được tất cả bao nhiêu ki-lô-gam hàng?',
          options: ['7 000 kg', '6 000 kg', '700 kg', '8 000 kg'],
          answer: '7 000 kg',
          hint: 'Đổi tấn và tạ ra kg rồi cộng lại: 2 tấn 4 tạ = 2 400 kg; 4 tấn 6 tạ = 4 600 kg.',
          explanation: '2 400 + 4 600 = 7 000 (kg).',
        }),
      ];
    };
  }

  // Bài 38–39: Nhân, chia với số có 1 chữ số
  if (num === 38 || num === 39) {
    return (l, rng, prefix) => {
      const divisor = randInt(rng, 6, 9);
      const quotient = randInt(rng, 1120, 2340);
      const maxRem = divisor - 1;
      const dividend = quotient * divisor + maxRem;
      const mult1 = randInt(rng, 1205, 1905);
      const k = randInt(rng, 4, 8);
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Tìm số bị chia trong phép chia cho ${divisor}, biết thương là ${formatSpaceNum(quotient)} và số dư là số dư lớn nhất có thể.`,
          answer: String(dividend),
          acceptableAnswers: [formatSpaceNum(dividend)],
          hint: `Trong phép chia cho ${divisor}, số dư lớn nhất có thể là ${divisor} - 1 = ${maxRem}. Sau đó tính: Số bị chia = Thương × Số chia + Số dư.`,
          explanation: `Số dư lớn nhất là ${maxRem}. Số bị chia = ${formatSpaceNum(quotient)} × ${divisor} + ${maxRem} = ${formatSpaceNum(dividend)}.`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: `Tìm số tự nhiên x biết: x : ${divisor} + 1 250 = 2 450.`,
          answer: String(1200 * divisor),
          acceptableAnswers: [formatSpaceNum(1200 * divisor)],
          hint: `Tìm x : ${divisor} = 2 450 - 1 250 = 1 200 trước, rồi nhân với ${divisor}.`,
          explanation: `x : ${divisor} = 1 200 => x = 1 200 × ${divisor} = ${formatSpaceNum(1200 * divisor)}.`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'essay_problem',
          prompt: `Một nhà máy ngày thứ nhất sản xuất được ${formatSpaceNum(mult1)} sản phẩm. Ngày thứ hai sản xuất được gấp ${k} lần ngày thứ nhất. Hỏi cả hai ngày nhà máy sản xuất được bao nhiêu sản phẩm?`,
          answer: String(mult1 * (k + 1)),
          acceptableAnswers: [formatSpaceNum(mult1 * (k + 1)), `${formatSpaceNum(mult1 * (k + 1))} sản phẩm`],
          hint: `Tính ngày thứ hai (= ${formatSpaceNum(mult1)} × ${k}) rồi cộng với ngày thứ nhất.`,
          explanation: `Ngày hai: ${formatSpaceNum(mult1)} × ${k} = ${formatSpaceNum(mult1 * k)}. Cả hai ngày: ${formatSpaceNum(mult1)} + ${formatSpaceNum(mult1 * k)} = ${formatSpaceNum(mult1 * (k + 1))} (sản phẩm).`,
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'mcq',
          prompt: 'Có 2 450 quyển vở đóng vào các thùng, mỗi thùng đựng được nhiều nhất 9 quyển. Hỏi cần ít nhất bao nhiêu thùng để đựng hết số vở đó?',
          options: ['272 thùng', '273 thùng', '274 thùng', '271 thùng'],
          answer: '273 thùng',
          hint: 'Thực hiện chia 2 450 : 9 = 272 dư 2. Vì còn dư 2 quyển nên cần thêm 1 thùng nữa.',
          explanation: '2 450 : 9 = 272 (dư 2). Do còn dư 2 quyển nên cần ít nhất 272 + 1 = 273 (thùng).',
        }),
      ];
    };
  }

  // Bài 40–42: Tính chất giao hoán, kết hợp, nhân chia 10/100/1000, phân phối
  if (num >= 40 && num <= 42) {
    return (l, rng, prefix) => {
      const a = randInt(rng, 23, 68);
      const b = randInt(rng, 12, 34);
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Tính bằng cách thuận tiện nhất: 25 × ${a} × 4 × 10 = ?`,
          answer: String(a * 1000),
          acceptableAnswers: [formatSpaceNum(a * 1000)],
          hint: 'Ghép (25 × 4) = 100 trước rồi nhân tiếp với 10 và số còn lại.',
          explanation: `(25 × 4) × 10 × ${a} = 100 × 10 × ${a} = 1 000 × ${a} = ${formatSpaceNum(a * 1000)}.`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: `Tính nhanh: ${a} × 101 - ${a} = ?`,
          answer: String(a * 100),
          acceptableAnswers: [formatSpaceNum(a * 100)],
          hint: `Viết ${a} = ${a} × 1 rồi áp dụng tính chất phân phối: ${a} × (101 - 1).`,
          explanation: `${a} × (101 - 1) = ${a} × 100 = ${formatSpaceNum(a * 100)}.`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: `Tính giá trị biểu thức: ${b} × 36 + ${b} × 63 + ${b} = ?`,
          answer: String(b * 100),
          acceptableAnswers: [formatSpaceNum(b * 100)],
          hint: `Nhóm ${b} thành ${b} × 1: ${b} × (36 + 63 + 1).`,
          explanation: `${b} × (36 + 63 + 1) = ${b} × 100 = ${formatSpaceNum(b * 100)}.`,
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'fill',
          prompt: `Tìm số tự nhiên x biết: x × 125 × 8 = ${b} 000.`,
          answer: String(b),
          hint: 'Tính 125 × 8 = 1 000 trước, rồi lấy vế phải chia cho 1 000.',
          explanation: `x × 1 000 = ${b} 000 => x = ${b}.`,
        }),
      ];
    };
  }

  // Bài 43–45: Nhân/chia với số có 2 chữ số & Ước lượng
  if (num >= 43 && num <= 45) {
    return (l, rng, prefix) => {
      const secret = randInt(rng, 25, 65);
      const wrongMult = 2 + 4; // đặt thẳng cột khi nhân với 24 -> nhân với 6!
      const wrongProd = secret * wrongMult;
      const rightProd = secret * 24;
      const lRect = randInt(rng, 24, 36);
      const wRect = randInt(rng, 14, 22);
      const addLen = 5;
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'essay_problem',
          prompt: `Khi nhân một số tự nhiên với 24, bạn An đã đặt hai tích riêng thẳng cột nhau như phép cộng nên được kết quả là ${wrongProd}. Hãy tìm tích đúng của phép nhân đó.`,
          answer: String(rightProd),
          acceptableAnswers: [formatSpaceNum(rightProd)],
          hint: `Khi đặt hai tích riêng thẳng cột khi nhân với 24, tích riêng thứ hai chỉ gấp 2 lần chứ không phải 20 lần. Vậy kết quả sai bằng (4 + 2) = 6 lần số ban đầu!`,
          explanation: `Vì đặt thẳng cột nên An đã lấy số đó nhân với (2 + 4) = 6. Số ban đầu là: ${wrongProd} : 6 = ${secret}. Tích đúng là: ${secret} × 24 = ${formatSpaceNum(rightProd)}.`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: `Một sân trường hình chữ nhật dài ${lRect} m, rộng ${wRect} m. Nếu mở rộng chiều dài thêm ${addLen} m thì diện tích sân trường tăng thêm bao nhiêu m²? (Chỉ ghi số)`,
          answer: String(addLen * wRect),
          acceptableAnswers: [`${addLen * wRect} m²`],
          visual: { kind: 'rectangle_area', width: lRect, height: wRect, unit: 'm' },
          hint: 'Phần diện tích tăng thêm là một hình chữ nhật có chiều dài bằng chiều rộng cũ và chiều rộng bằng phần tăng thêm.',
          explanation: `Diện tích tăng thêm là: ${addLen} × ${wRect} = ${addLen * wRect} (m²).`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: 'Tìm số bị chia trong phép chia cho 35, biết thương bằng 28 và số dư lớn nhất có thể.',
          answer: String(35 * 28 + 34),
          acceptableAnswers: [formatSpaceNum(35 * 28 + 34)],
          hint: 'Số dư lớn nhất khi chia cho 35 là 34.',
          explanation: 'Số bị chia = 28 × 35 + 34 = 980 + 34 = 1 014.',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'mcq',
          prompt: 'Một cửa hàng có 298 chiếc bánh, xếp vào các hộp mỗi hộp 12 chiếc. Hỏi cần ít nhất bao nhiêu hộp để đựng hết số bánh đó?',
          options: ['24 hộp', '25 hộp', '26 hộp', '23 hộp'],
          answer: '25 hộp',
          hint: 'Tính 298 : 12 = 24 dư 10. Số dư 10 chiếc vẫn cần thêm 1 hộp.',
          explanation: '298 : 12 = 24 (dư 10), do đó cần ít nhất 24 + 1 = 25 (hộp).',
        }),
      ];
    };
  }

  // Bài 46: Tìm số trung bình cộng
  if (num === 46) {
    return (l, rng, prefix) => {
      const avg = randInt(rng, 24, 42);
      const n1 = avg - 6;
      const n2 = avg + 2;
      const n3 = avg * 3 - n1 - n2;
      const an = randInt(rng, 18, 28);
      const moreThanAvg = randInt(rng, 4, 8);
      const binh = an + 2 * moreThanAvg;
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Trung bình cộng của ba số là ${avg}. Biết số thứ nhất là ${n1}, số thứ hai là ${n2}. Tìm số thứ ba.`,
          answer: String(n3),
          hint: `Tính tổng của ba số = ${avg} × 3, sau đó lấy tổng trừ đi số thứ nhất và số thứ hai.`,
          explanation: `Tổng 3 số: ${avg} × 3 = ${avg * 3}. Số thứ ba: ${avg * 3} - ${n1} - ${n2} = ${n3}.`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'essay_problem',
          prompt: `An có ${an} viên bi. Bình có số bi nhiều hơn trung bình cộng của cả hai bạn là ${moreThanAvg} viên bi. Hỏi Bình có bao nhiêu viên bi?`,
          answer: String(binh),
          acceptableAnswers: [`${binh} viên`, `${binh} viên bi`],
          hint: `Vì Bình nhiều hơn TBC của 2 bạn là ${moreThanAvg} viên, nên An ít hơn TBC của 2 bạn đúng ${moreThanAvg} viên! Từ đó tìm TBC = ${an} + ${moreThanAvg}.`,
          explanation: `Trung bình cộng số bi của hai bạn là: ${an} + ${moreThanAvg} = ${an + moreThanAvg} (viên). Số bi của Bình là: ${an + moreThanAvg} + ${moreThanAvg} = ${binh} (viên bi).`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: 'Tìm trung bình cộng của 5 số lẻ liên tiếp, biết số ở chính giữa là 35.',
          answer: '35',
          hint: 'Với dãy số lẻ cách đều có số lượng số là số lẻ (5 số), trung bình cộng chính là số ở chính giữa!',
          explanation: 'Năm số đó là 31, 33, 35, 37, 39. Trung bình cộng đúng bằng số ở chính giữa là 35.',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'fill',
          prompt: 'Một ô tô giờ thứ nhất đi được 42 km, giờ thứ hai đi được 48 km, giờ thứ ba đi được 54 km. Trung bình mỗi giờ ô tô đi được bao nhiêu km?',
          answer: '48',
          acceptableAnswers: ['48 km'],
          hint: 'Cộng quãng đường 3 giờ rồi chia cho 3.',
          explanation: '(42 + 48 + 54) : 3 = 144 : 3 = 48 (km).',
        }),
      ];
    };
  }

  // Bài 47–48: Rút về đơn vị & Luyện tập chung chủ đề 8
  if (num === 47 || num === 48) {
    return (l, rng, prefix) => {
      const unitKg = randInt(rng, 15, 25);
      const packs1 = 4;
      const packs2 = 7;
      const extraTotal = unitKg * packs2;
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'essay_problem',
          prompt: `Có ${packs1} bao gạo cân nặng đều nhau và có tổng khối lượng là ${packs1 * unitKg} kg. Hỏi nếu thêm ${packs2 - packs1} bao gạo như thế nữa thì có tất cả bao nhiêu ki-lô-gam gạo?`,
          answer: String(extraTotal),
          acceptableAnswers: [`${extraTotal} kg`],
          hint: `Bước 1: Tìm khối lượng 1 bao gạo. Bước 2: Tìm tổng số bao lúc sau (${packs1} + ${packs2 - packs1} = ${packs2} bao) rồi nhân với khối lượng 1 bao.`,
          explanation: `1 bao nặng: ${packs1 * unitKg} : ${packs1} = ${unitKg} (kg). Lúc sau có ${packs2} bao, nặng tất cả: ${unitKg} × ${packs2} = ${extraTotal} (kg).`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: 'Một đội công nhân trong 5 ngày sửa được 150 m đường. Hỏi với mức làm như vậy, để sửa được 420 m đường thì đội đó cần làm trong bao nhiêu ngày?',
          answer: '14',
          acceptableAnswers: ['14 ngày'],
          hint: 'Tính số mét đường sửa trong 1 ngày = 150 : 5, rồi lấy 420 chia cho số mét đường mỗi ngày.',
          explanation: '1 ngày sửa: 150 : 5 = 30 (m). Để sửa 420 m cần: 420 : 30 = 14 (ngày).',
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: 'Mua 6 quyển vở hết 48 000 đồng. Bạn Minh có 120 000 đồng thì mua được nhiều nhất bao nhiêu quyển vở loại đó?',
          answer: '15',
          acceptableAnswers: ['15 quyển', '15 quyển vở'],
          hint: 'Tính giá 1 quyển vở = 48 000 : 6 = 8 000 đồng, rồi lấy 120 000 : 8 000.',
          explanation: 'Giá 1 quyển: 48 000 : 6 = 8 000 (đồng). Số vở mua được: 120 000 : 8 000 = 15 (quyển).',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'fill',
          prompt: 'Tính nhanh biểu thức: 125 × 24 × 4 = ?',
          answer: '12000',
          acceptableAnswers: ['12 000'],
          hint: 'Tách 24 = 8 × 3 để ghép 125 × 8 = 1 000.',
          explanation: '125 × 8 × 3 × 4 = 1 000 × 12 = 12 000.',
        }),
      ];
    };
  }

  // Bài 49–52: Thống kê & Xác suất (Dãy số liệu, Biểu đồ cột, Số lần xuất hiện)
  if (num >= 49 && num <= 52) {
    return (l, rng, prefix) => {
      const b1 = randInt(rng, 22, 32);
      const b2 = randInt(rng, 34, 44);
      const b3 = randInt(rng, 18, 28);
      const b4 = 120 - (b1 + b2 + b3);
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Quan sát biểu đồ cột về số cây xanh 4 lớp trồng được. Biết tổng số cây của cả 4 lớp là 120 cây (cả Tổ 4 chưa vẽ hết hoặc bằng phần còn lại). Hỏi trung bình mỗi lớp trồng được bao nhiêu cây?`,
          answer: '30',
          acceptableAnswers: ['30 cây'],
          visual: {
            kind: 'bar_chart',
            title: 'Số cây xanh 4 lớp khối 4 đã trồng',
            unit: 'cây',
            bars: [
              { label: 'Lớp 4A', value: b1 },
              { label: 'Lớp 4B', value: b2 },
              { label: 'Lớp 4C', value: b3 },
              { label: 'Lớp 4D', value: b4 },
            ],
          },
          hint: 'Lấy tổng số cây của cả 4 lớp chia cho 4.',
          explanation: `Trung bình mỗi lớp trồng được: (${b1} + ${b2} + ${b3} + ${b4}) : 4 = 120 : 4 = 30 (cây).`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: `Từ biểu đồ trên, lớp trồng nhiều cây nhất trồng nhiều hơn lớp trồng ít cây nhất bao nhiêu cây?`,
          answer: String(Math.max(b1, b2, b3, b4) - Math.min(b1, b2, b3, b4)),
          hint: 'Tìm cột cao nhất và cột thấp nhất trong biểu đồ rồi tính hiệu hai giá trị.',
          explanation: `Cao nhất là ${Math.max(b1, b2, b3, b4)} cây, thấp nhất là ${Math.min(b1, b2, b3, b4)} cây. Hiệu là ${Math.max(b1, b2, b3, b4) - Math.min(b1, b2, b3, b4)} cây.`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'mcq',
          prompt: 'Trong một hộp kín có 5 viên bi đỏ, 4 viên bi xanh và 3 viên bi vàng (cùng kích thước). Không nhìn vào hộp, phải lấy ra ít nhất bao nhiêu viên bi để CHẮC CHẮN có ít nhất 2 viên bi cùng màu?',
          options: ['3 viên', '4 viên', '6 viên', '9 viên'],
          answer: '4 viên',
          hint: 'Xét trường hợp "xui xẻo" nhất: 3 viên đầu lấy ra đều khác màu nhau (1 đỏ, 1 xanh, 1 vàng). Khi đó lấy thêm viên thứ 4 sẽ chắc chắn trùng với 1 trong 3 màu đã có!',
          explanation: 'Vì có 3 màu bi khác nhau nên trường hợp xấu nhất lấy 3 viên có 3 màu khác nhau. Lấy thêm 1 viên nữa (tổng 4 viên) chắc chắn có 2 viên cùng màu.',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'fill',
          prompt: 'Cho dãy số liệu chiều cao (cm) của 4 bạn: 132; 138; 140; ? . Biết chiều cao trung bình của 4 bạn là 137 cm. Tìm chiều cao của bạn thứ tư (cm).',
          answer: '138',
          acceptableAnswers: ['138 cm'],
          hint: 'Tổng chiều cao 4 bạn = 137 × 4 = 548 cm. Lấy 548 trừ đi tổng chiều cao 3 bạn đầu.',
          explanation: 'Tổng chiều cao 4 bạn: 137 × 4 = 548 (cm). Bạn thứ tư cao: 548 - (132 + 138 + 140) = 138 (cm).',
        }),
      ];
    };
  }

  // Bài 53–56: Khái niệm phân số, tính chất cơ bản, rút gọn phân số
  if (num >= 53 && num <= 56) {
    return (l, rng, prefix) => {
      const nBase = pick(rng, [2, 3, 4] as const);
      const dBase = nBase + pick(rng, [3, 5] as const);
      const g = gcd(nBase, dBase);
      const nSimp = nBase / g;
      const dSimp = dBase / g;
      const k = randInt(rng, 3, 6);
      const sumND = (nSimp + dSimp) * k;
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Tìm một phân số bằng phân số ${nSimp}/${dSimp}, biết rằng tổng của tử số và mẫu số của phân số đó bằng ${sumND}. (Viết dạng a/b)`,
          answer: `${nSimp * k}/${dSimp * k}`,
          hint: `Tổng tỉ số của tử số và mẫu số tối giản là ${nSimp} + ${dSimp} = ${nSimp + dSimp}. Lấy ${sumND} chia cho ${nSimp + dSimp} để tìm số lần gấp rồi nhân cả tử và mẫu.`,
          explanation: `Ta có ${sumND} : (${nSimp} + ${dSimp}) = ${k}. Nhân cả tử và mẫu của ${nSimp}/${dSimp} với ${k} được ${nSimp * k}/${dSimp * k}.`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: 'Rút gọn phân số (18 × 25) / (30 × 15) về dạng phân số tối giản a/b.',
          answer: '1/1',
          acceptableAnswers: ['1'],
          hint: 'Tính hoặc tách thừa số chung trên tử và dưới mẫu: 18 × 25 = 450; 30 × 15 = 450!',
          explanation: '(18 × 25) / (30 × 15) = 450 / 450 = 1 (hoặc 1/1).',
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: 'Có bao nhiêu phân số có tổng của tử số và mẫu số bằng 5 (mẫu số khác 0)?',
          answer: '5',
          acceptableAnswers: ['5 phân số'],
          hint: 'Liệt kê các cặp (tử, mẫu) có tổng bằng 5 và mẫu > 0: 0/5, 1/4, 2/3, 3/2, 4/1.',
          explanation: 'Có 5 phân số thỏa mãn là: 0/5; 1/4; 2/3; 3/2; 4/1.',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'mcq',
          prompt: 'Một hình chữ nhật được chia thành 12 phần bằng nhau, đã tô màu 5 phần. Hỏi phân số chỉ phần CHƯA tô màu là bao nhiêu?',
          options: ['7/12', '5/12', '5/7', '12/7'],
          answer: '7/12',
          visual: { kind: 'fraction_bar', numerator: 5, denominator: 12, label: 'Đã tô 5/12' },
          hint: 'Số phần chưa tô màu là 12 - 5 = 7 phần.',
          explanation: 'Còn lại 12 - 5 = 7 phần chưa tô màu trong tổng số 12 phần, nên phân số là 7/12.',
        }),
      ];
    };
  }

  // Bài 57–59: Quy đồng, So sánh phân số & Luyện tập chung
  if (num >= 57 && num <= 59) {
    return (l, rng, prefix) => {
      const n1 = randInt(rng, 14, 19);
      const n2 = randInt(rng, 25, 35);
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'mcq',
          prompt: `So sánh hai phân số bằng cách hợp lí (dùng phần bù tới 1): ${n1}/${n1 + 1} và ${n2}/${n2 + 1}.`,
          options: [
            `${n1}/${n1 + 1} < ${n2}/${n2 + 1}`,
            `${n1}/${n1 + 1} > ${n2}/${n2 + 1}`,
            `${n1}/${n1 + 1} = ${n2}/${n2 + 1}`,
            'Không so sánh được',
          ],
          answer: `${n1}/${n1 + 1} < ${n2}/${n2 + 1}`,
          hint: `Phần bù tới 1 của ${n1}/${n1 + 1} là 1/${n1 + 1}; phần bù của ${n2}/${n2 + 1} là 1/${n2 + 1}. Phân số nào có phần bù nhỏ hơn thì lớn hơn!`,
          explanation: `Vì 1/${n1 + 1} > 1/${n2 + 1} nên ${n1}/${n1 + 1} < ${n2}/${n2 + 1}.`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'fill',
          prompt: 'Tìm một phân số có mẫu số là 12, lớn hơn 1/3 và nhỏ hơn 1/2. (Viết dạng a/12)',
          answer: '5/12',
          hint: 'Quy đồng 1/3 = 4/12 và 1/2 = 6/12.',
          explanation: 'Vì 4/12 < 5/12 < 6/12 nên phân số cần tìm là 5/12.',
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'mcq',
          prompt: 'So sánh hai phân số 15/29 và 16/31 bằng phân số trung gian (hoặc so sánh với 1/2):',
          options: [
            '15/29 > 1/2 và 16/31 > 1/2; 15/29 > 16/31',
            '15/29 < 16/31',
            '15/29 = 16/31',
            '15/29 < 1/2 < 16/31',
          ],
          answer: '15/29 > 1/2 và 16/31 > 1/2; 15/29 > 16/31',
          hint: 'Nhân tử với 2 để thấy: 15/29 = 30/58 (lớn hơn 1/2 là 29/58 đúng 1/58), còn 16/31 = 32/62 (lớn hơn 1/2 đúng 1/62).',
          explanation: '15/29 = 1/2 + 1/58; 16/31 = 1/2 + 1/62. Vì 1/58 > 1/62 nên 15/29 > 16/31.',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'fill',
          prompt: 'Tìm số tự nhiên x sao cho: 3/5 < x/10 < 4/5.',
          answer: '7',
          hint: 'Quy đồng mẫu số 10: 6/10 < x/10 < 8/10.',
          explanation: '6/10 < x/10 < 8/10 nên x = 7.',
        }),
      ];
    };
  }

  // Bài 60–62: Phép cộng, trừ phân số & Luyện tập chung
  if (num >= 60 && num <= 62) {
    return (l, rng, prefix) => {
      const a = randInt(rng, 2, 5);
      const b = 9;
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: `Tính bằng cách thuận tiện: (${a}/${b} + 3/8) + (${b - a}/${b} + 5/8) = ?`,
          answer: '2',
          acceptableAnswers: ['2/1'],
          hint: `Nhóm các phân số cùng mẫu: (${a}/${b} + ${b - a}/${b}) + (3/8 + 5/8).`,
          explanation: `(${a}/${b} + ${b - a}/${b}) + (3/8 + 5/8) = 1 + 1 = 2.`,
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'essay_problem',
          prompt: 'Một vòi nước giờ thứ nhất chảy được 2/5 bể, giờ thứ hai chảy được 3/10 bể. Hỏi còn lại bao nhiêu phần bể chưa có nước? (Viết dưới dạng phân số tối giản a/b)',
          answer: '3/10',
          hint: 'Tính tổng phần bể đã chảy được trong 2 giờ (2/5 + 3/10 = 7/10), rồi lấy 1 trừ đi kết quả đó.',
          explanation: 'Hai giờ chảy được: 4/10 + 3/10 = 7/10 (bể). Còn lại: 1 - 7/10 = 3/10 (bể).',
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: 'Tìm x biết: x + 3/4 = 5/2 - 1/4. (Viết phân số dạng a/b)',
          answer: '3/2',
          acceptableAnswers: ['6/4', '1.5', '1,5'],
          hint: 'Tính vế phải: 5/2 - 1/4 = 10/4 - 1/4 = 9/4. Sau đó x = 9/4 - 3/4.',
          explanation: 'x + 3/4 = 9/4 => x = 9/4 - 3/4 = 6/4 = 3/2.',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'fill',
          prompt: 'Tính giá trị biểu thức: 1 - (1/3 + 1/6) = ? (Viết phân số tối giản a/b)',
          answer: '1/2',
          hint: '1/3 + 1/6 = 2/6 + 1/6 = 3/6 = 1/2.',
          explanation: '1 - 1/2 = 1/2.',
        }),
      ];
    };
  }

  // Bài 63–66: Phép nhân, chia phân số, tìm phân số của một số
  if (num >= 63 && num <= 66) {
    return (l, rng, prefix) => {
      const totalMeters = randInt(rng, 4, 8) * 15;
      const remainFirst = (totalMeters * 3) / 5;
      const remainFinal = (remainFirst * 2) / 3;
      return [
        mkAdvQ(`${prefix}-1`, l, {
          type: 'fill',
          prompt: 'Tính bằng cách thuận tiện: 3/5 × 4/9 + 3/5 × 5/9 = ? (Viết dạng a/b)',
          answer: '3/5',
          hint: 'Đặt thừa số chung 3/5 ra ngoài: 3/5 × (4/9 + 5/9).',
          explanation: '3/5 × (4/9 + 5/9) = 3/5 × 1 = 3/5.',
        }),
        mkAdvQ(`${prefix}-2`, l, {
          type: 'essay_problem',
          prompt: `Một cuộn dây dài ${totalMeters} m. Lần thứ nhất cắt đi 2/5 cuộn dây. Lần thứ hai cắt đi 1/3 đoạn dây CÒN LẠI. Hỏi sau hai lần cắt, cuộn dây còn lại dài bao nhiêu mét?`,
          answer: String(remainFinal),
          acceptableAnswers: [`${remainFinal} m`],
          hint: 'Bước 1: Tính số mét cắt lần 1 và số mét còn lại sau lần 1. Bước 2: Lấy số mét còn lại nhân 1/3 để tìm lần 2 rồi trừ đi.',
          explanation: `Lần 1 cắt: ${totalMeters} × 2/5 = ${(totalMeters * 2) / 5} (m), còn lại ${remainFirst} m. Lần 2 cắt: ${remainFirst} × 1/3 = ${remainFirst / 3} (m). Còn lại cuối cùng: ${remainFirst} - ${remainFirst / 3} = ${remainFinal} (m).`,
        }),
        mkAdvQ(`${prefix}-3`, l, {
          type: 'fill',
          prompt: 'Một hình chữ nhật có chiều dài 4/5 m và chiều rộng 3/8 m. Diện tích hình chữ nhật đó là bao nhiêu m²? (Viết phân số tối giản a/b)',
          answer: '3/10',
          acceptableAnswers: ['12/40'],
          hint: 'Diện tích = dài × rộng = 4/5 × 3/8 rồi rút gọn.',
          explanation: '4/5 × 3/8 = 12/40 = 3/10 (m²).',
        }),
        mkAdvQ(`${prefix}-4`, l, {
          type: 'fill',
          prompt: 'Tìm một số biết 3/4 của số đó là 36.',
          answer: '48',
          hint: 'Số cần tìm = 36 : 3/4 = 36 × 4 : 3.',
          explanation: '36 : 3/4 = (36 × 4) : 3 = 48.',
        }),
      ];
    };
  }

  // Bài 67–73 & Kiểm tra cuối năm (Ôn tập cuối năm)
  return (l, rng, prefix) => {
    const sum = randInt(rng, 45, 75) * 2;
    const diff = randInt(rng, 6, 16) * 2;
    const big = (sum + diff) / 2;
    return [
      mkAdvQ(`${prefix}-1`, l, {
        type: 'essay_problem',
        prompt: `Tổng của hai số là ${sum}, hiệu của hai số là ${diff}. Tìm 2/3 của số lớn (nếu chia hết) hoặc tìm số lớn trước — hãy tính số lớn là bao nhiêu?`,
        answer: String(big),
        hint: 'Số lớn = (Tổng + Hiệu) : 2.',
        explanation: `Số lớn = (${sum} + ${diff}) : 2 = ${big}.`,
      }),
      mkAdvQ(`${prefix}-2`, l, {
        type: 'fill',
        prompt: 'Tính nhanh biểu thức: 5/7 × 11/13 + 5/7 × 2/13 + 2/7 = ?',
        answer: '1',
        hint: 'Đưa 5/7 ra ngoài ở hai tích đầu: 5/7 × (11/13 + 2/13) = 5/7 × 1 = 5/7. Rồi cộng tiếp 2/7.',
        explanation: '5/7 × (11/13 + 2/13) + 2/7 = 5/7 + 2/7 = 7/7 = 1.',
      }),
      mkAdvQ(`${prefix}-3`, l, {
        type: 'fill',
        prompt: 'Một hình thoi có độ dài hai đường chéo lần lượt là 3/4 m và 4/5 m. Diện tích hình thoi là bao nhiêu m²? (Viết phân số tối giản a/b)',
        answer: '3/10',
        visual: { kind: 'rhombus', d1: 15, d2: 16, unit: 'dm' },
        hint: 'S = (m × n) : 2 = (3/4 × 4/5) : 2.',
        explanation: '(3/4 × 4/5) : 2 = 3/5 : 2 = 3/10 (m²).',
      }),
      mkAdvQ(`${prefix}-4`, l, {
        type: 'mcq',
        prompt: 'Trung bình cộng của bốn số là 45. Nếu thêm số thứ năm là 75 thì trung bình cộng của cả năm số là bao nhiêu?',
        options: ['50', '51', '52', '55'],
        answer: '51',
        hint: 'Tính tổng 4 số = 45 × 4 = 180. Cộng thêm 75 được 255 rồi chia cho 5.',
        explanation: '(45 × 4 + 75) : 5 = (180 + 75) : 5 = 255 : 5 = 51.',
      }),
    ];
  };
}

// ============================================================================
// TIẾNG VIỆT 4 — BÀI TẬP NÂNG CAO THEO CHỦ ĐIỂM TỪNG TUẦN (35 TUẦN)
// ============================================================================

function buildVietnameseAdvancedForLesson(lesson: WeekLesson, rng: () => number, prefix: string): Question[] {
  const w = lesson.week;

  if (w >= 1 && w <= 4) {
    // Danh từ, Danh từ chung / riêng, Tên cơ quan tổ chức
    return [
      mkAdvQ(`${prefix}-1`, lesson, {
        type: 'mcq',
        prompt: 'Trong câu "Nỗi nhớ quê hương luôn dâng trào trong lòng người đi xa.", từ "nỗi nhớ" thuộc từ loại nào?',
        options: [
          'Danh từ (chỉ khái niệm trừu tượng)',
          'Động từ chỉ tâm lí',
          'Tính từ chỉ cảm xúc',
          'Danh từ riêng',
        ],
        answer: 'Danh từ (chỉ khái niệm trừu tượng)',
        hint: 'Những từ kết hợp được với "một", "những", "cái", "nỗi", "niềm" như "nỗi nhớ", "niềm vui" đều là danh từ.',
        explanation: '"Nỗi nhớ" là danh từ chỉ khái niệm/cảm xúc (khác với động từ "nhớ").',
      }),
      mkAdvQ(`${prefix}-2`, lesson, {
        type: 'true_false',
        prompt: 'Đúng ghi Đ, sai ghi S cho quy tắc viết hoa tên cơ quan, tổ chức sau:',
        trueFalseItems: [
          { id: 'vn-a1', statement: 'Trường Tiểu học Lê Quý Đôn', answer: 'Đ' },
          { id: 'vn-a2', statement: 'Bộ Giáo Dục và Đào Tạo', answer: 'S' },
          { id: 'vn-a3', statement: 'Đoàn Thanh niên Cộng sản Hồ Chí Minh', answer: 'Đ' },
        ],
        answer: 'a: Đ; b: S; c: Đ',
        hint: 'Trong tên cơ quan, tổ chức, chỉ viết hoa chữ cái đầu của mỗi bộ phận tạo thành tên, không viết hoa hết mọi tiếng (viết đúng là Bộ Giáo dục và Đào tạo).',
        explanation: 'a) Đúng; b) Sai (viết đúng: Bộ Giáo dục và Đào tạo); c) Đúng.',
      }),
      mkAdvQ(`${prefix}-3`, lesson, {
        type: 'fill',
        prompt: 'Tìm danh từ chung bị viết sai chính tả viết hoa trong câu sau và sửa lại cho đúng (chỉ ghi từ đã sửa): "Quê em có Dòng Sông Mã hiền hòa uốn lượn."',
        answer: 'dòng sông',
        acceptableAnswers: ['Dòng sông', 'dòng Sông Mã'],
        hint: '"Dòng sông" là danh từ chung nên không viết hoa chữ "dòng" và "sông", chỉ viết hoa tên riêng "Mã".',
        explanation: 'Viết đúng là: "Quê em có dòng sông Mã hiền hòa uốn lượn."',
      }),
      mkAdvQ(`${prefix}-4`, lesson, {
        type: 'essay_writing',
        prompt: 'Viết 1–2 câu kể về ngôi trường em đang học, trong đó sử dụng đúng tên riêng của trường hoặc địa phương em.',
        answer: 'Em rất tự hào khi được học tập dưới mái trường Tiểu học Lê Lợi thân yêu.',
        acceptableAnswers: ['Trường Tiểu học Chu Văn An của em nằm trên một con phố rợp bóng cây xanh.'],
        hint: 'Chú ý viết hoa đúng chữ cái đầu mỗi bộ phận tên trường và tên riêng địa phương.',
        explanation: 'Câu mẫu: "Em rất tự hào khi được học tập dưới mái trường Tiểu học Lê Lợi thân yêu."',
      }),
    ];
  }

  if (w >= 5 && w <= 9) {
    // Động từ, Dấu gạch ngang, Mở rộng vốn từ, Ôn giữa kì I
    return [
      mkAdvQ(`${prefix}-1`, lesson, {
        type: 'mcq',
        prompt: 'Trong các từ sau, từ nào là động từ chỉ trạng thái (không phải hoạt động chân tay bên ngoài)?',
        options: ['băn khoăn', 'chạy nhảy', 'viết bài', 'đạp xe'],
        answer: 'băn khoăn',
        hint: 'Động từ chỉ trạng thái thể hiện tâm trạng, suy nghĩ hoặc trạng thái tồn tại (yêu, ghét, băn khoăn, ngủ, nghĩ...).',
        explanation: '"Băn khoăn" là động từ chỉ trạng thái tâm lí.',
      }),
      mkAdvQ(`${prefix}-2`, lesson, {
        type: 'matching',
        prompt: 'Nối công dụng đúng của dấu gạch ngang với mỗi ví dụ sau:',
        matchingPairs: [
          { id: 'm1', left: '— Con làm bài xong chưa?', right: 'Đánh dấu lời nói trực tiếp của nhân vật' },
          { id: 'm2', left: 'Hà Nội — thủ đô ngàn năm văn hiến — rất thanh bình.', right: 'Đánh dấu phần chú thích trong câu' },
          { id: 'm3', left: 'Để học tốt cần: — Đọc kĩ bài; — Làm bài tập.', right: 'Đánh dấu các ý trong đoạn liệt kê' },
        ],
        answer: '— Con làm bài xong chưa? ↔ Đánh dấu lời nói trực tiếp của nhân vật; Hà Nội — thủ đô ngàn năm văn hiến — rất thanh bình. ↔ Đánh dấu phần chú thích trong câu; Để học tốt cần: — Đọc kĩ bài; — Làm bài tập. ↔ Đánh dấu các ý trong đoạn liệt kê',
        hint: 'Quan sát vị trí dấu gạch ngang (đầu dòng đối thoại, kẹp giữa câu để giải thích, hay liệt kê ý).',
        explanation: 'Dấu gạch ngang có 3 tác dụng chính: dẫn lời đối thoại, tách phần chú thích và liệt kê.',
      }),
      mkAdvQ(`${prefix}-3`, lesson, {
        type: 'reorder',
        prompt: 'Sắp xếp các cụm từ thành câu văn giàu hình ảnh có sử dụng động từ gợi tả:',
        options: ['Những giọt sương mai', 'long lanh', 'đậu nhẹ', 'trên từng phiến lá non.'],
        answer: 'Những giọt sương mai long lanh đậu nhẹ trên từng phiến lá non.',
        acceptableAnswers: ['Trên từng phiến lá non những giọt sương mai đậu nhẹ long lanh.'],
        hint: 'Chủ ngữ là "Những giọt sương mai".',
        explanation: 'Câu hoàn chỉnh: "Những giọt sương mai long lanh đậu nhẹ trên từng phiến lá non."',
      }),
      mkAdvQ(`${prefix}-4`, lesson, {
        type: 'essay_writing',
        prompt: 'Đặt 1 câu sử dụng dấu gạch ngang để giải thích/chú thích cho một danh từ đứng trước.',
        answer: 'Thanh Hóa — vùng đất giàu truyền thống hiếu học — luôn là niềm tự hào của em.',
        acceptableAnswers: ['Sách giáo khoa — người bạn thân thiết của học sinh — cần được giữ gìn sạch đẹp.'],
        hint: 'Viết theo mẫu: [Sự vật] — [Lời giải thích ngắn gọn] — [phần còn lại của câu].',
        explanation: 'Ví dụ đạt chuẩn: "Sách giáo khoa — người bạn thân thiết của học sinh — cần được giữ gìn sạch đẹp."',
      }),
    ];
  }

  if (w >= 10 && w <= 18) {
    // Tính từ, Biện pháp nhân hóa, Dấu ngoặc kép, Ôn HK1
    return [
      mkAdvQ(`${prefix}-1`, lesson, {
        type: 'mcq',
        prompt: 'Câu văn nào dưới đây sử dụng biện pháp nhân hóa bằng cách trò chuyện, xưng hô với vật như với người?',
        options: [
          'Trăng ơi, từ đâu đến? Hay từ cánh đồng xa?',
          'Bác giun đất cần mẫn đào xới đất suốt ngày.',
          'Dòng sông uốn lượn như một dải lụa mềm.',
          'Những chú chim sẻ chuyền cành ríu rít.',
        ],
        answer: 'Trăng ơi, từ đâu đến? Hay từ cánh đồng xa?',
        hint: 'Tìm câu có từ dùng để gọi, trò chuyện trực tiếp ("... ơi").',
        explanation: '"Trăng ơi, từ đâu đến?" là lời trò chuyện thân mật với vầng trăng như với một người bạn.',
      }),
      mkAdvQ(`${prefix}-2`, lesson, {
        type: 'true_false',
        prompt: 'Đúng ghi Đ, sai ghi S cho các nhận xét về tính từ và từ loại:',
        trueFalseItems: [
          { id: 't1', statement: 'Từ "xanh ngắt" thể hiện mức độ xanh rất cao so với "xanh".', answer: 'Đ' },
          { id: 't2', statement: 'Tất cả các từ láy đều là tính từ.', answer: 'S' },
          { id: 't3', statement: 'Dấu ngoặc kép có thể dùng để dẫn lời nói trực tiếp của nhân vật.', answer: 'Đ' },
        ],
        answer: 'a: Đ; b: S; c: Đ',
        hint: 'Ví dụ từ láy "chạy nhảy", "rung rinh" là động từ, không phải tính từ!',
        explanation: 'a) Đúng; b) Sai (nhiều từ láy là động từ như "rung rinh", "lúng túng"); c) Đúng.',
      }),
      mkAdvQ(`${prefix}-3`, lesson, {
        type: 'fill',
        prompt: 'Trong câu "Cô giáo khen: \"Hôm nay lớp mình học rất sôi nổi!\"", dấu hai chấm kết hợp với dấu ngoặc kép dùng để làm gì? (Điền cụm từ: dẫn lời nói trực tiếp)',
        answer: 'dẫn lời nói trực tiếp',
        acceptableAnswers: ['dẫn lời nói trực tiếp của nhân vật', 'báo hiệu lời nói trực tiếp'],
        hint: 'Đây là lời khen nguyên văn của cô giáo.',
        explanation: 'Dấu hai chấm kết hợp dấu ngoặc kép dùng để dẫn lời nói trực tiếp của nhân vật.',
      }),
      mkAdvQ(`${prefix}-4`, lesson, {
        type: 'essay_writing',
        prompt: 'Viết 1 câu miêu tả buổi sáng trên cánh đồng hoặc sân trường, có sử dụng đồng thời 1 tính từ gợi tả màu sắc và 1 hình ảnh nhân hóa.',
        answer: 'Ông mặt trời dịu dàng tỏa những tia nắng vàng ươm đánh thức hàng cây xanh biếc.',
        acceptableAnswers: ['Chị gió khẽ hát ru khiến những bông lúa chín vàng óng khẽ rung rinh.'],
        hint: 'Dùng từ gọi người (ông, chị, bác...) hoặc hành động của người (mỉm cười, đánh thức...) kèm tính từ màu sắc (vàng ươm, xanh biếc...).',
        explanation: 'Ví dụ: "Ông mặt trời dịu dàng tỏa những tia nắng vàng ươm đánh thức hàng cây xanh biếc."',
      }),
    ];
  }

  if (w >= 19 && w <= 26) {
    // Chủ ngữ, Vị ngữ, Trạng ngữ các loại
    return [
      mkAdvQ(`${prefix}-1`, lesson, {
        type: 'mcq',
        prompt: 'Xác định đúng chủ ngữ trong câu: "Dưới ánh nắng ban mai rực rỡ, đàn bướm vàng nhẹ nhàng bay lượn quanh vườn hoa."',
        options: [
          'đàn bướm vàng',
          'Dưới ánh nắng ban mai rực rỡ',
          'ánh nắng ban mai',
          'vườn hoa',
        ],
        answer: 'đàn bướm vàng',
        hint: '"Dưới ánh nắng ban mai rực rỡ" đứng trước dấu phẩy là trạng ngữ chỉ nơi chốn/thời gian. Hãy hỏi: Con gì nhẹ nhàng bay lượn?',
        explanation: '"Dưới ánh nắng ban mai rực rỡ" là trạng ngữ; "đàn bướm vàng" là chủ ngữ; "nhẹ nhàng bay lượn quanh vườn hoa" là vị ngữ.',
      }),
      mkAdvQ(`${prefix}-2`, lesson, {
        type: 'matching',
        prompt: 'Nối mỗi trạng ngữ ở Cột A với loại trạng ngữ phù hợp ở Cột B:',
        matchingPairs: [
          { id: 'tn1', left: 'Vì trời mưa to,', right: 'Trạng ngữ chỉ nguyên nhân' },
          { id: 'tn2', left: 'Để đạt kết quả cao,', right: 'Trạng ngữ chỉ mục đích' },
          { id: 'tn3', left: 'Bằng đôi bàn tay khéo léo,', right: 'Trạng ngữ chỉ phương tiện' },
          { id: 'tn4', left: 'Mỗi độ thu về,', right: 'Trạng ngữ chỉ thời gian' },
        ],
        answer: 'Vì trời mưa to, ↔ Trạng ngữ chỉ nguyên nhân; Để đạt kết quả cao, ↔ Trạng ngữ chỉ mục đích; Bằng đôi bàn tay khéo léo, ↔ Trạng ngữ chỉ phương tiện; Mỗi độ thu về, ↔ Trạng ngữ chỉ thời gian',
        hint: 'Đặt các câu hỏi: Vì sao? Để làm gì? Bằng gì? Khi nào?',
        explanation: 'Nhận diện các từ nối đặc trưng: "Vì..." (nguyên nhân), "Để..." (mục đích), "Bằng..." (phương tiện), "Mỗi độ..." (thời gian).',
      }),
      mkAdvQ(`${prefix}-3`, lesson, {
        type: 'reorder',
        prompt: 'Sắp xếp thành câu hoàn chỉnh có trạng ngữ chỉ mục đích đứng đầu câu:',
        options: ['Để bảo vệ môi trường xanh,', 'chúng em', 'tích cực trồng cây', 'quanh sân trường.'],
        answer: 'Để bảo vệ môi trường xanh, chúng em tích cực trồng cây quanh sân trường.',
        hint: 'Trạng ngữ mục đích mở đầu bằng "Để..." và kết thúc bằng dấu phẩy.',
        explanation: 'Câu đúng: "Để bảo vệ môi trường xanh, chúng em tích cực trồng cây quanh sân trường."',
      }),
      mkAdvQ(`${prefix}-4`, lesson, {
        type: 'essay_writing',
        prompt: 'Viết 1 câu văn có đủ cả trạng ngữ, chủ ngữ và vị ngữ nói về việc chăm sóc cây cối hoặc giúp đỡ bạn bè.',
        answer: 'Vào mỗi buổi sáng, em thường tưới nước cho khóm hoa hồng ngoài ban công.',
        acceptableAnswers: ['Nhờ sự động viên của cô giáo, bạn Lan đã tự tin phát biểu trước lớp.'],
        hint: 'Cấu trúc: [Trạng ngữ], [Chủ ngữ] [Vị ngữ].',
        explanation: 'Ví dụ: "Vào mỗi buổi sáng, em thường tưới nước cho khóm hoa hồng ngoài ban công."',
      }),
    ];
  }

  // Tuần 27–35: Dấu ngoặc đơn, So sánh/Nhân hóa, Viết đoạn, Tổng ôn cuối năm
  return [
    mkAdvQ(`${prefix}-1`, lesson, {
      type: 'mcq',
      prompt: 'Trong câu "Vườn quốc gia Cúc Phương (thuộc tỉnh Ninh Bình) có rất nhiều loài động vật quý hiếm.", phần trong dấu ngoặc đơn có tác dụng gì?',
      options: [
        'Đánh dấu phần chú thích về vị trí của Vườn quốc gia Cúc Phương',
        'Dẫn lời nói trực tiếp của hướng dẫn viên',
        'Tách trạng ngữ với chủ ngữ của câu',
        'Bộc lộ cảm xúc ngạc nhiên của người viết',
      ],
      answer: 'Đánh dấu phần chú thích về vị trí của Vườn quốc gia Cúc Phương',
      hint: 'Dấu ngoặc đơn dùng để bổ sung thông tin giải thích rõ thêm cho từ ngữ đứng trước.',
      explanation: 'Dấu ngoặc đơn đánh dấu phần chú thích bổ sung thông tin địa lí cho tên Vườn quốc gia Cúc Phương.',
    }),
    mkAdvQ(`${prefix}-2`, lesson, {
      type: 'true_false',
      prompt: 'Đúng ghi Đ, sai ghi S cho các nhận xét tổng hợp về câu và biện pháp tu từ:',
      trueFalseItems: [
        { id: 'v2-1', statement: 'Trong câu "Chú mèo mướp cuộn tròn như một cuộn len.", tác giả đã sử dụng biện pháp so sánh.', answer: 'Đ' },
        { id: 'v2-2', statement: 'Nếu bỏ trạng ngữ khỏi câu thì câu luôn mất hết ý nghĩa, không còn nòng cốt.', answer: 'S' },
        { id: 'v2-3', statement: 'Dấu ngoặc đơn giúp giải thích, chú thích rõ nghĩa cho một từ ngữ trong câu.', answer: 'Đ' },
      ],
      answer: 'a: Đ; b: S; c: Đ',
      hint: 'Trạng ngữ là thành phần phụ, nên khi lược bỏ trạng ngữ thì chủ ngữ và vị ngữ vẫn tạo thành câu có nghĩa trọn vẹn.',
      explanation: 'a) Đúng; b) Sai (nòng cốt gồm Chủ ngữ - Vị ngữ vẫn giữ nguyên nghĩa chính); c) Đúng.',
    }),
    mkAdvQ(`${prefix}-3`, lesson, {
      type: 'reorder',
      prompt: 'Sắp xếp các cụm từ thành câu văn miêu tả sinh động có sử dụng biện pháp so sánh:',
      options: ['Đôi mắt chú mèo', 'tròn xoe', 'và sáng long lanh', 'như hai hòn bi ve.'],
      answer: 'Đôi mắt chú mèo tròn xoe và sáng long lanh như hai hòn bi ve.',
      hint: 'Tìm sự vật được so sánh -> đặc điểm -> từ so sánh "như" -> hình ảnh so sánh.',
      explanation: 'Câu văn hoàn chỉnh: "Đôi mắt chú mèo tròn xoe và sáng long lanh như hai hòn bi ve."',
    }),
    mkAdvQ(`${prefix}-4`, lesson, {
      type: 'essay_writing',
      prompt: 'Viết một đoạn ngắn (2–3 câu) tả một con vật hoặc cảnh đẹp quê hương, trong đó có ít nhất 1 câu dùng biện pháp so sánh hoặc nhân hóa.',
      answer: 'Chú cún con nhà em có bộ lông vàng mượt như tơ. Mỗi khi em đi học về, chú lại vẫy đuôi rối rít như muốn reo lên chào đón.',
      acceptableAnswers: ['Dòng sông quê em hiền hòa uốn lượn như dải lụa đào vắt ngang cánh đồng lúa chín.'],
      hint: 'Kết hợp quan sát ngoại hình/hoạt động và từ ngữ so sánh ("như", "tựa") hoặc nhân hóa.',
      explanation: 'Bài viết mẫu đạt yêu cầu khi diễn đạt mạch lạc, đúng chính tả và có hình ảnh so sánh/nhân hóa sinh động.',
    }),
  ];
}

// ============================================================================
// TIẾNG ANH 4 (GLOBAL SUCCESS) — BÀI TẬP NÂNG CAO CHUẨN UNIT 1–20
// ============================================================================

function buildEnglishAdvancedForLesson(lesson: WeekLesson, prefix: string): Question[] {
  const w = lesson.week;

  // Map weeks to rich Grade 4 English unit challenges (sentence transformation, grammar discrimination, reading inference)
  if (w <= 4) {
    // Unit 1 & 2: Countries & Daily routines / Time
    return [
      mkAdvQ(`${prefix}-1`, lesson, {
        type: 'mcq',
        prompt: 'Find the mistake in this sentence: "Where are Nam and Phong from? — They are from Vietnamese."',
        speakText: 'Where are Nam and Phong from? They are from Viet Nam.',
        options: ['Vietnamese → Viet Nam', 'are → is', 'from → at', 'They → He'],
        answer: 'Vietnamese → Viet Nam',
        hint: 'Sau giới từ "from" ta dùng tên quốc gia (Viet Nam), không dùng quốc tịch (Vietnamese).',
        explanation: 'Nói đến đất nước phải dùng "Viet Nam" (Vietnamese là người Việt Nam / tiếng Việt).',
      }),
      mkAdvQ(`${prefix}-2`, lesson, {
        type: 'fill',
        prompt: 'Rewrite the time in words (Grade 4 format): "6:45" → "It is six ______."',
        speakText: 'It is six forty-five.',
        answer: 'forty-five',
        acceptableAnswers: ['forty five'],
        hint: 'Số 45 trong tiếng Anh viết là forty-five (không có chữ "u" trong forty).',
        explanation: '6:45 đọc là "six forty-five".',
      }),
      mkAdvQ(`${prefix}-3`, lesson, {
        type: 'essay_writing',
        prompt: 'Answer the question in a complete English sentence about yourself: "What time do you get up and go to school?"',
        speakText: 'I get up at six o clock and go to school at seven.',
        answer: 'I get up at 6 o’clock and go to school at 7 o’clock.',
        acceptableAnswers: ['I get up at six and go to school at seven.'],
        hint: 'Dùng cấu trúc: I get up at ... and go to school at ...',
        explanation: 'Mẫu câu chuẩn: "I get up at six o’clock and go to school at seven o’clock."',
      }),
    ];
  }

  if (w <= 11) {
    // Units 3, 4, 5 & Review 1: Days, Months, Abilities
    return [
      mkAdvQ(`${prefix}-1`, lesson, {
        type: 'mcq',
        prompt: 'Read and choose the correct answer: "Today is Thursday. Tomorrow is Friday. What day was yesterday?"',
        speakText: 'Today is Thursday. What day was yesterday?',
        options: ['Wednesday', 'Tuesday', 'Saturday', 'Monday'],
        answer: 'Wednesday',
        hint: '"Yesterday" nghĩa là ngày hôm qua — trước thứ Năm (Thursday).',
        explanation: 'Trước Thursday (thứ Năm) là Wednesday (thứ Tư).',
      }),
      mkAdvQ(`${prefix}-2`, lesson, {
        type: 'fill',
        prompt: 'Complete the sentence with ONE word: "Can your sister ride a bike?" — "No, she ______, but she can roller skate."',
        speakText: 'No, she cannot, but she can roller skate.',
        answer: "can't",
        acceptableAnswers: ['cannot', 'cant'],
        hint: 'Câu trả lời phủ định cho "Can she...?" là "No, she can\'t."',
        explanation: 'No, she can\'t (cannot).',
      }),
      mkAdvQ(`${prefix}-3`, lesson, {
        type: 'reorder',
        prompt: 'Sắp xếp thành câu hoàn chỉnh miêu tả khả năng và sinh nhật:',
        speakText: 'My birthday is in October and I can play the guitar.',
        options: ['in', 'birthday', 'My', 'is', 'October', 'and', 'I', 'can', 'play', 'guitar', 'the', '.'],
        answer: 'My birthday is in October and I can play the guitar .',
        acceptableAnswers: ['My birthday is in October and I can play the guitar.'],
        hint: 'Ghép 2 mệnh đề với "and": My birthday is in October + and + I can play the guitar.',
        explanation: 'Câu chuẩn: "My birthday is in October and I can play the guitar."',
      }),
    ];
  }

  if (w <= 18) {
    // Units 6–10: School facilities, Timetables, Subjects, Sports Day, Break-time
    return [
      mkAdvQ(`${prefix}-1`, lesson, {
        type: 'mcq',
        prompt: 'Choose the correct sentence without any grammar error:',
        speakText: 'Why do you like English? Because I want to be an English teacher.',
        options: [
          'Why do you like English? — Because I want to be an English teacher.',
          'Why does you like English? — Because I want be an English teacher.',
          'What do you like English? — Because I wanting to be an English teacher.',
          'Why do you likes English? — Because I want to be a English teacher.',
        ],
        answer: 'Why do you like English? — Because I want to be an English teacher.',
        hint: 'Kiểm tra trợ động từ "do you like", cấu trúc "want to be", và mạo từ "an" trước "English".',
        explanation: 'Câu đúng ngữ pháp hoàn toàn là: "Why do you like English? — Because I want to be an English teacher."',
      }),
      mkAdvQ(`${prefix}-2`, lesson, {
        type: 'fill',
        prompt: 'Complete the dialogue: "______ do you have Science?" — "I have it on Tuesdays and Thursdays."',
        speakText: 'When do you have Science?',
        answer: 'When',
        hint: 'Câu trả lời nói về thời gian/thứ trong tuần, nên dùng từ hỏi "Khi nào" (When).',
        explanation: 'Hỏi lịch học vào thứ mấy dùng "When do you have...?"',
      }),
      mkAdvQ(`${prefix}-3`, lesson, {
        type: 'essay_writing',
        prompt: 'Write 1–2 sentences telling your favourite school subject and the reason why you like it.',
        speakText: 'My favourite subject is Maths because I like solving puzzles.',
        answer: 'My favourite subject is English because I want to sing English songs.',
        acceptableAnswers: ['I like Science because it is very interesting.'],
        hint: 'Dùng cấu trúc: My favourite subject is ... because I like / want to ...',
        explanation: 'Câu mẫu: "My favourite subject is English because I want to sing English songs."',
      }),
    ];
  }

  if (w <= 28) {
    // Units 11–15: Home, Jobs, Appearance, Daily activities (Present Continuous), Dining table
    return [
      mkAdvQ(`${prefix}-1`, lesson, {
        type: 'mcq',
        prompt: 'Find and fix the error: "Look! My father is cook dinner in the kitchen right now."',
        speakText: 'Look! My father is cooking dinner in the kitchen right now.',
        options: ['cook → cooking', 'is → are', 'in → on', 'My → I'],
        answer: 'cook → cooking',
        hint: 'Có dấu hiệu "Look!" và "right now" -> thì hiện tại tiếp diễn: is + V-ing.',
        explanation: 'Động từ sau "is" ở thì hiện tại tiếp diễn phải thêm -ing: "is cooking".',
      }),
      mkAdvQ(`${prefix}-2`, lesson, {
        type: 'fill',
        prompt: 'Complete the question about someone’s job: "What ______ your uncle do?" — "He is a doctor at a hospital."',
        speakText: 'What does your uncle do?',
        answer: 'does',
        hint: 'Chủ ngữ "your uncle" là ngôi thứ 3 số ít nên dùng trợ động từ "does".',
        explanation: '"What does your uncle do?" (Chú của bạn làm nghề gì?).',
      }),
      mkAdvQ(`${prefix}-3`, lesson, {
        type: 'reorder',
        prompt: 'Sắp xếp thành câu lịch sự mời món ăn trên bàn ăn:',
        speakText: 'Would you like some orange juice and rice?',
        options: ['Would', 'like', 'you', 'some', 'juice', 'orange', 'and', 'rice', '?'],
        answer: 'Would you like some orange juice and rice ?',
        acceptableAnswers: ['Would you like some orange juice and rice?'],
        hint: 'Cấu trúc mời lịch sự: Would you like some ...?',
        explanation: 'Câu chuẩn: "Would you like some orange juice and rice?"',
      }),
    ];
  }

  // Units 16–20 & Review 4: Weather, City/Prices/Directions, Zoo, Special days, Summer camp
  return [
    mkAdvQ(`${prefix}-1`, lesson, {
      type: 'mcq',
      prompt: 'Choose the best response: "Excuse me, how can I get to the bookshop?"',
      speakText: 'Go straight and turn left at the traffic lights.',
      options: [
        'Go straight and turn left at the traffic lights.',
        'It is fifty thousand dong.',
        'I like reading books very much.',
        'Yes, it is sunny and windy.',
      ],
      answer: 'Go straight and turn left at the traffic lights.',
      hint: '"How can I get to..." là câu hỏi chỉ đường.',
      explanation: 'Đáp lại câu hỏi đường bằng chỉ dẫn: "Go straight and turn left..."',
    }),
    mkAdvQ(`${prefix}-2`, lesson, {
      type: 'fill',
      prompt: 'Complete the sentence: "How ______ is this yellow T-shirt?" — "It is ninety thousand dong."',
      speakText: 'How much is this yellow T-shirt?',
      answer: 'much',
      hint: 'Hỏi giá tiền dùng "How much...?"',
      explanation: '"How much is ...?" dùng để hỏi giá tiền.',
    }),
    mkAdvQ(`${prefix}-3`, lesson, {
      type: 'essay_writing',
      prompt: 'Write 1–2 sentences about your favourite animal at the zoo and why you like it.',
      speakText: 'I like elephants because they are big and friendly.',
      answer: 'I like pandas because they are very cute and eat bamboo.',
      acceptableAnswers: ['My favourite animal is the lion because it is strong and fast.'],
      hint: 'Dùng mẫu câu: I like [tên con vật số nhiều] because they are ...',
      explanation: 'Câu mẫu: "I like pandas because they are very cute and eat bamboo."',
    }),
  ];
}

// ============================================================================
// PUBLIC API
// ============================================================================

/**
 * Returns the complete curated Advanced Exercises list for ANY curriculum lesson (`Bài`).
 * Combines curriculum advanced questions with deterministic, topic-matched advanced challenges
 * so every single lesson across Toán 4, Tiếng Việt 4, and Tiếng Anh 4 has a rich Advanced Module.
 */
export function getLessonAdvancedQuestions(lesson: WeekLesson): Question[] {
  const curriculumAdv = lesson.questions.filter((q) => q.level === 'advanced');
  const rng = makeRng(`adv-core:${lesson.id}:${lesson.week}`);
  const prefix = `adv-${lesson.id}`;

  let supplemental: Question[] = [];
  if (lesson.subject === 'math') {
    supplemental = mathTemplatesForLesson(lesson)(lesson, rng, prefix);
  } else if (lesson.subject === 'vietnamese') {
    supplemental = buildVietnameseAdvancedForLesson(lesson, rng, prefix);
  } else {
    supplemental = buildEnglishAdvancedForLesson(lesson, prefix);
  }

  // Deduplicate by prompt similarity / ID so nothing repeats
  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  const result: Question[] = [];

  for (const q of [...curriculumAdv, ...supplemental]) {
    const promptKey = q.prompt.trim().toLowerCase().slice(0, 80);
    if (seenIds.has(q.id) || seenPrompts.has(promptKey)) continue;
    seenIds.add(q.id);
    seenPrompts.add(promptKey);
    result.push(q);
  }

  return result;
}

/**
 * Generates an extra batch of 3 parameterized advanced challenges for the given lesson
 * (zero Gemini API cost, instant, topic-matched, mathematically/grammatically verified).
 */
export function generateMoreAdvancedForLesson(
  lesson: WeekLesson,
  batchSeed: number = Date.now()
): Question[] {
  const rng = makeRng(`adv-extra:${lesson.id}:${batchSeed}`);
  const prefix = `adv-more-${lesson.id}-${batchSeed}`;

  if (lesson.subject === 'math') {
    return mathTemplatesForLesson(lesson)(lesson, rng, prefix).slice(0, 3);
  }
  if (lesson.subject === 'vietnamese') {
    const extraPool: Question[] = [
      mkAdvQ(`${prefix}-1`, lesson, {
        type: 'mcq',
        prompt: `Liên hệ chuyên đề "${lesson.topic}", câu văn nào dưới đây diễn đạt đúng ngữ pháp và giàu hình ảnh nhất?`,
        options: [
          'Dưới ánh nắng ban mai dịu nhẹ, những giọt sương long lanh như hạt ngọc trên lá.',
          'Ánh nắng ban mai dịu nhẹ những giọt sương như hạt ngọc.',
          'Trên lá những hạt ngọc dịu nhẹ ánh nắng ban mai.',
          'Những giọt sương ban mai ánh nắng dịu nhẹ long lanh.',
        ],
        answer: 'Dưới ánh nắng ban mai dịu nhẹ, những giọt sương long lanh như hạt ngọc trên lá.',
        hint: 'Chọn câu có đủ trạng ngữ, chủ ngữ, vị ngữ mạch lạc và hình ảnh so sánh chính xác.',
        explanation: 'Câu A đầy đủ thành phần trạng ngữ - chủ ngữ - vị ngữ và dùng biện pháp so sánh hợp lí.',
      }),
      mkAdvQ(`${prefix}-2`, lesson, {
        type: 'true_false',
        prompt: 'Đúng ghi Đ, sai ghi S cho các nhận xét luyện từ và câu lớp 4:',
        trueFalseItems: [
          { id: `${prefix}-tf1`, statement: 'Từ láy gợi tả âm thanh hoặc hình ảnh giúp câu văn miêu tả sinh động hơn.', answer: 'Đ' },
          { id: `${prefix}-tf2`, statement: 'Trạng ngữ luôn đứng ở cuối câu và không cần dấu phẩy ngăn cách.', answer: 'S' },
          { id: `${prefix}-tf3`, statement: 'Biện pháp nhân hóa giúp sự vật trở nên gần gũi, có hồn như con người.', answer: 'Đ' },
        ],
        answer: 'a: Đ; b: S; c: Đ',
        hint: 'Trạng ngữ thường đứng đầu câu (có dấu phẩy ngăn cách) hoặc cuối câu.',
        explanation: 'a) Đúng; b) Sai (trạng ngữ có thể đứng đầu, giữa hoặc cuối câu và thường có dấu phẩy); c) Đúng.',
      }),
      mkAdvQ(`${prefix}-3`, lesson, {
        type: 'essay_writing',
        prompt: `Viết 1–2 câu văn vận dụng kiến thức bài "${lesson.title}" để tả một cảnh đẹp thiên nhiên hoặc hoạt động ở trường lớp em.`,
        answer: 'Sáng sớm, sân trường em rộn ràng tiếng chim hót chào đón các bạn học sinh tới lớp.',
        acceptableAnswers: ['Dưới hàng phượng vĩ, chúng em cùng nhau đọc sách và trò chuyện vui vẻ.'],
        hint: 'Chú ý sử dụng từ loại chính xác, viết hoa đầu câu và có dấu chấm kết thúc câu.',
        explanation: 'Câu đạt chuẩn khi đúng ngữ pháp, giàu hình ảnh và bám sát chủ điểm bài học.',
      }),
    ];
    return extraPool;
  }

  const engTopics: Question[] = [
    mkAdvQ(`${prefix}-1`, lesson, {
      type: 'mcq',
      prompt: `Choose the best sentence matching the topic "${lesson.topic}":`,
      speakText: 'I always study hard and help my friends at school.',
      options: [
        'I always study hard and help my friends at school.',
        'I always studying hard and helps my friends.',
        'I study always hard at school yesterday.',
        'Always I am study hard with my friends.',
      ],
      answer: 'I always study hard and help my friends at school.',
      hint: 'Trạng từ tần suất "always" đứng trước động từ thường, động từ chia nguyên mẫu với chủ ngữ "I".',
      explanation: '"I always study hard and help my friends at school." đúng thì hiện tại đơn và trật tự từ.',
    }),
    mkAdvQ(`${prefix}-2`, lesson, {
      type: 'fill',
      prompt: 'Complete the sentence with the correct form of the verb: "Look! The children are ______ (play) badminton in the yard."',
      speakText: 'Look! The children are playing badminton in the yard.',
      answer: 'playing',
      hint: 'Có "Look!" và động từ "are" -> dùng dạng V-ing.',
      explanation: 'are playing = đang chơi (thì hiện tại tiếp diễn).',
    }),
    mkAdvQ(`${prefix}-3`, lesson, {
      type: 'essay_writing',
      prompt: `Write one complete English sentence using the grammar or vocabulary from "${lesson.title}".`,
      speakText: 'I like learning English with my classmates every week.',
      answer: 'I enjoy learning English with my classmates every week.',
      acceptableAnswers: ['My friends and I practice English after school.'],
      hint: 'Bắt đầu bằng chữ cái viết hoa và kết thúc bằng dấu chấm câu (.).',
      explanation: 'Câu đúng cần có đủ chủ ngữ, động từ chia đúng thì và dấu chấm cuối câu.',
    }),
  ];
  return engTopics;
}

export function getSubjectLabelVi(subject: Subject): string {
  if (subject === 'math') return 'Toán lớp 4';
  if (subject === 'vietnamese') return 'Tiếng Việt 4';
  return 'Tiếng Anh 4';
}
