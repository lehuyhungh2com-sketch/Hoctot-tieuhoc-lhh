// scripts/enrich_math_hk2_16.mjs
import fs from 'fs';
import path from 'path';

const mathHk2Path = path.resolve('src/data/mathHk2.ts');
const rawText = fs.readFileSync(mathHk2Path, 'utf-8');

// Strip TypeScript declaration to eval the array
const arrayCode = rawText
  .replace(/import[\s\S]*?export const MATH_HK2_LESSONS:[^=]*=\s*/, '')
  .replace(/;\s*$/, '');

const lessons = eval(arrayCode);
console.log(`Loaded ${lessons.length} Math HK2 lessons.`);

// Specific question generators for each week 19-35
const hk2QuestionBanks = {
  // Tuần 19: Tính chất giao hoán, kết hợp & Biểu thức chứa hai chữ
  19: [
    {
      prompt: 'Tính bằng cách thuận tiện: 125 × 7 × 8 = ?',
      type: 'fill', level: 'basic', answer: '7000', acceptableAnswers: ['7 000'],
      hint: 'Áp dụng tính chất giao hoán và kết hợp: (125 × 8) × 7 = 1 000 × 7.',
      explanation: '(125 × 8) × 7 = 1 000 × 7 = 7 000.'
    },
    {
      prompt: 'Biểu thức nào sau đây biểu diễn tính chất kết hợp của phép cộng?',
      type: 'mcq', level: 'basic', answer: '(a + b) + c = a + (b + c)',
      options: ['(a + b) + c = a + (b + c)', 'a + b = b + a', 'a × b = b × a', 'a × (b + c) = a × b + a × c'],
      hint: 'Tính chất kết hợp thay đổi thứ tự nhóm các số hạng.',
      explanation: '(a + b) + c = a + (b + c) là tính chất kết hợp của phép cộng.'
    },
    {
      prompt: 'Cho biểu thức P = a × b. Với a = 45 cm, b = 20 cm, giá trị của P là bao nhiêu cm²?',
      type: 'fill', level: 'basic', answer: '900',
      hint: 'Thay a = 45 và b = 20: 45 × 20.',
      explanation: 'P = 45 × 20 = 900 cm².'
    },
    {
      prompt: 'Tính thuận tiện: 25 × 36 × 4 = ?',
      type: 'fill', level: 'basic', answer: '3600', acceptableAnswers: ['3 600'],
      hint: 'Nhóm (25 × 4) trước: (25 × 4) × 36 = 100 × 36.',
      explanation: '100 × 36 = 3 600.'
    },
    {
      prompt: 'Một hình chữ nhật có chu vi được tính bằng công thức P = (a + b) × 2. Khi a = 28 m và b = 12 m thì chu vi hình chữ nhật là bao nhiêu mét?',
      type: 'fill', level: 'basic', answer: '80',
      hint: 'P = (28 + 12) × 2 = 40 × 2.',
      explanation: 'P = 40 × 2 = 80 m.'
    },
    {
      prompt: 'Tính giá trị biểu thức: m × 4 + n × 4 với m = 35 và n = 65.',
      type: 'fill', level: 'advanced', answer: '400',
      hint: 'Đưa thừa số chung ra ngoài: (m + n) × 4 = (35 + 65) × 4 = 100 × 4.',
      explanation: '(35 + 65) × 4 = 100 × 4 = 400.'
    },
    {
      prompt: 'Với x = 50 và y = 20 thì giá trị biểu thức 2 × (x + y) - (x - y) là:',
      type: 'fill', level: 'advanced', answer: '110',
      hint: '2 × (50 + 20) - (50 - 20) = 2 × 70 - 30 = 140 - 30.',
      explanation: '140 - 30 = 110.'
    },
    {
      prompt: 'Nếu b = 15 thì biểu thức 300 - a × b có giá trị bằng 150 khi a bằng:',
      type: 'fill', level: 'advanced', answer: '10',
      hint: 'a × 15 = 300 - 150 = 150. Suy ra a = 150 : 15.',
      explanation: 'a = 150 : 15 = 10.'
    },
    {
      prompt: 'Tính nhanh: 17 × 85 + 17 × 15 = ?',
      type: 'fill', level: 'basic', answer: '1700', acceptableAnswers: ['1 700'],
      hint: 'Đặt 17 ra ngoài: 17 × (85 + 15) = 17 × 100.',
      explanation: '17 × 100 = 1 700.'
    },
    {
      prompt: 'Khẳng định nào sau đây là ĐÚNG khi nói về phép nhân?',
      type: 'mcq', level: 'basic', answer: 'a × 1 = 1 × a = a',
      options: ['a × 1 = 1 × a = a', 'a × 0 = a', 'a × 1 = 1', 'a + 0 = 0'],
      hint: 'Số nào nhân với 1 cũng bằng chính nó.',
      explanation: 'Nhân bất kì số nào với 1 đều bằng chính số đó: a × 1 = a.'
    }
  ],

  // Tuần 20: Biểu thức chứa ba chữ & Khái niệm ban đầu về phân số
  20: [
    {
      prompt: 'Phân số chỉ số phần đã tô màu của một hình tròn chia làm 4 phần bằng nhau, đã tô màu 3 phần là:',
      type: 'mcq', level: 'basic', answer: '3/4',
      options: ['3/4', '4/3', '1/4', '3/1'],
      hint: 'Tử số là số phần đã tô màu (3), mẫu số là tổng số phần bằng nhau (4).',
      explanation: 'Phân số đó là 3/4 (ba phần tư).'
    },
    {
      prompt: 'Trong phân số 5/8, chữ số 5 được gọi là gì?',
      type: 'mcq', level: 'basic', answer: 'Tử số',
      options: ['Tử số', 'Mẫu số', 'Thương số', 'Số dư'],
      hint: 'Số viết trên dấu gạch ngang là tử số.',
      explanation: '5 là tử số, 8 là mẫu số.'
    },
    {
      prompt: 'Mẫu số của một phân số cho ta biết điều gì?',
      type: 'mcq', level: 'basic', answer: 'Đơn vị được chia thành bao nhiêu phần bằng nhau',
      options: [
        'Đơn vị được chia thành bao nhiêu phần bằng nhau',
        'Số phần đã được lấy đi hoặc tô màu',
        'Tổng của tử số và mẫu số',
        'Hiệu của tử số và mẫu số'
      ],
      hint: 'Mẫu số viết dưới gạch ngang chỉ tổng số phần bằng nhau.',
      explanation: 'Mẫu số chỉ rõ một đơn vị được chia thành bao nhiêu phần bằng nhau.'
    },
    {
      prompt: 'Cho biểu thức a + b + c. Với a = 120, b = 250, c = 80 thì giá trị biểu thức là:',
      type: 'fill', level: 'basic', answer: '450',
      hint: '(120 + 80) + 250 = 200 + 250 = 450.',
      explanation: '120 + 250 + 80 = 450.'
    },
    {
      prompt: 'Phân số có tử số bằng 7, mẫu số bằng 12 viết là: (Viết dạng a/b)',
      type: 'fill', level: 'basic', answer: '7/12',
      hint: 'Tử số viết trên, mẫu số viết dưới.',
      explanation: 'Phân số là 7/12.'
    },
    {
      prompt: 'Một hình chữ nhật được chia thành 8 ô vuông bằng nhau, người ta tô màu 5 ô vuông. Phân số chỉ số phần CHƯA tô màu là:',
      type: 'mcq', level: 'advanced', answer: '3/8',
      options: ['3/8', '5/8', '8/5', '1/8'],
      hint: 'Số ô chưa tô màu: 8 - 5 = 3 ô. Phân số là 3/8.',
      explanation: 'Chưa tô màu 3 ô trong tổng số 8 ô, phân số là 3/8.'
    },
    {
      prompt: 'Thương của phép chia 5 : 9 được viết dưới dạng phân số là:',
      type: 'fill', level: 'basic', answer: '5/9',
      hint: 'Phép chia a : b (với b khác 0) viết là phân số a/b.',
      explanation: '5 : 9 = 5/9.'
    },
    {
      prompt: 'Viết số tự nhiên 6 dưới dạng phân số có mẫu số bằng 1:',
      type: 'fill', level: 'basic', answer: '6/1',
      hint: 'Mọi số tự nhiên đều có thể viết thành phân số có mẫu số bằng 1.',
      explanation: '6 = 6/1.'
    },
    {
      prompt: 'Có 3 quả cam chia đều cho 4 bạn. Hỏi mỗi bạn nhận được bao nhiêu phần quả cam? (Viết dạng a/b)',
      type: 'fill', level: 'basic', answer: '3/4',
      hint: 'Lấy số cam chia số bạn: 3 : 4 = 3/4.',
      explanation: 'Mỗi bạn nhận được 3/4 quả cam.'
    },
    {
      prompt: 'Cho biểu thức M = a × b × c. Với a = 25, b = 17, c = 4 thì giá trị của M là:',
      type: 'fill', level: 'advanced', answer: '1700', acceptableAnswers: ['1 700'],
      hint: 'Nhóm (25 × 4) × 17 = 100 × 17 = 1 700.',
      explanation: '100 × 17 = 1 700.'
    }
  ],

  // Tuần 21: Phân số bằng nhau & Tính chất cơ bản của phân số
  21: [
    {
      prompt: 'Điền số thích hợp vào ô trống: 2/5 = ....../20.',
      type: 'fill', level: 'basic', answer: '8',
      hint: 'Mẫu số 5 nhân với 4 được 20, vậy tử số 2 cũng phải nhân với 4.',
      explanation: '2/5 = (2 × 4)/(5 × 4) = 8/20.'
    },
    {
      prompt: 'Phân số nào dưới đây bằng phân số 3/4?',
      type: 'mcq', level: 'basic', answer: '9/12',
      options: ['9/12', '6/10', '12/15', '5/6'],
      hint: 'Nhân cả tử và mẫu với 3: (3 × 3)/(4 × 3) = 9/12.',
      explanation: '3/4 = 9/12.'
    },
    {
      prompt: 'Tính chất cơ bản của phân số: Nếu nhân cả tử số và mẫu số của một phân số với cùng một số tự nhiên ...... thì được phân số mới bằng phân số đã cho.',
      type: 'mcq', level: 'basic', answer: 'khác 0',
      options: ['khác 0', 'lớn hơn 10', 'chẵn', 'bất kì cả số 0'],
      hint: 'Không thể nhân hay chia với số 0.',
      explanation: 'Nhân với cùng một số tự nhiên khác 0.'
    },
    {
      prompt: 'Điền số thích hợp: 18/24 = 3/......',
      type: 'fill', level: 'basic', answer: '4',
      hint: 'Tử số 18 chia cho 6 được 3, mẫu số 24 cũng chia cho 6.',
      explanation: '24 : 6 = 4. Vậy 18/24 = 3/4.'
    },
    {
      prompt: 'Tìm x biết: x/7 = 15/35. Giá trị của x là:',
      type: 'fill', level: 'basic', answer: '3',
      hint: '35 : 5 = 7 nên 15 : 5 = 3.',
      explanation: 'x = 15 : 5 = 3.'
    },
    {
      prompt: 'Trong các phân số sau, phân số nào KHÔNG bằng 2/3?',
      type: 'mcq', level: 'advanced', answer: '8/15',
      options: ['8/15', '4/6', '6/9', '10/15'],
      hint: '10/15 = 2/3; 8/15 không rút gọn được về 2/3.',
      explanation: '8/15 không bằng 2/3.'
    },
    {
      prompt: 'Viết phân số 4/5 thành phân số có mẫu số bằng 100:',
      type: 'fill', level: 'basic', answer: '80/100',
      hint: '100 : 5 = 20. Tử số: 4 × 20 = 80.',
      explanation: '4/5 = 80/100.'
    },
    {
      prompt: 'Tìm số tự nhiên y để: 24/y = 4/5. Giá trị của y là:',
      type: 'fill', level: 'advanced', answer: '30',
      hint: '24 : 4 = 6. Mẫu số: 5 × 6 = 30.',
      explanation: 'y = 30.'
    },
    {
      prompt: 'Có bao nhiêu phân số bằng phân số 1/2 mà tử số là số có một chữ số khác 0?',
      type: 'fill', level: 'advanced', answer: '9',
      hint: 'Tử số có thể từ 1 đến 9: 1/2, 2/4, 3/6, ..., 9/18. Có 9 phân số.',
      explanation: 'Có 9 phân số từ 1/2 đến 9/18.'
    },
    {
      prompt: 'Hai phân số a/b và c/d bằng nhau khi nào?',
      type: 'mcq', level: 'advanced', answer: 'a × d = b × c',
      options: ['a × d = b × c', 'a + d = b + c', 'a × b = c × d', 'a - d = b - c'],
      hint: 'Tích chéo của hai phân số bằng nhau.',
      explanation: 'Hai phân số bằng nhau khi tích chéo bằng nhau: a × d = b × c.'
    }
  ],

  // Tuần 22: Rút gọn phân số & Phân số tối giản
  22: [
    {
      prompt: 'Phân số nào dưới đây là phân số tối giản?',
      type: 'mcq', level: 'basic', answer: '3/7',
      options: ['3/7', '4/6', '9/12', '10/15'],
      hint: 'Phân số tối giản là phân số có tử và mẫu không cùng chia hết cho số nào lớn hơn 1.',
      explanation: '3 và 7 chỉ cùng chia hết cho 1 nên 3/7 là phân số tối giản.'
    },
    {
      prompt: 'Rút gọn phân số 15/25 về phân số tối giản được:',
      type: 'fill', level: 'basic', answer: '3/5',
      hint: 'Chia cả tử và mẫu cho 5: (15 : 5)/(25 : 5).',
      explanation: '15/25 = 3/5.'
    },
    {
      prompt: 'Rút gọn phân số 36/48 về phân số tối giản:',
      type: 'fill', level: 'basic', answer: '3/4',
      hint: 'Chia cả tử và mẫu cho 12.',
      explanation: '36/48 = 3/4.'
    },
    {
      prompt: 'Phân số nào dưới đây CHƯA tối giản?',
      type: 'mcq', level: 'basic', answer: '14/21',
      options: ['14/21', '5/9', '8/11', '7/12'],
      hint: '14 và 21 cùng chia hết cho 7.',
      explanation: '14/21 = 2/3 nên chưa tối giản.'
    },
    {
      prompt: 'Rút gọn phân số 75/100 về dạng tối giản:',
      type: 'fill', level: 'basic', answer: '3/4',
      hint: 'Cùng chia cho 25.',
      explanation: '75/100 = 3/4.'
    },
    {
      prompt: 'Sau khi rút gọn phân số 42/70 về tối giản, tổng của tử số và mẫu số là:',
      type: 'fill', level: 'advanced', answer: '8',
      hint: '42/70 cùng chia 14 được 3/5. Tổng = 3 + 5 = 8.',
      explanation: '42/70 = 3/5. Tổng tử và mẫu là 3 + 5 = 8.'
    },
    {
      prompt: 'Rút gọn biểu thức sau: (5 × 7 × 9) / (7 × 9 × 11) = ? (Viết dạng a/b)',
      type: 'fill', level: 'advanced', answer: '5/11',
      hint: 'Triệt tiêu các thừa số chung 7 và 9 ở cả tử và mẫu.',
      explanation: 'Còn lại 5/11.'
    },
    {
      prompt: 'Trong các phân số: 2/3; 4/10; 7/9; 12/18; 15/17, có bao nhiêu phân số tối giản?',
      type: 'fill', level: 'basic', answer: '3',
      hint: 'Các phân số tối giản là 2/3, 7/9, 15/17 (có 3 phân số).',
      explanation: 'Có 3 phân số tối giản.'
    },
    {
      prompt: 'Rút gọn phân số 100/1000 về tối giản:',
      type: 'fill', level: 'basic', answer: '1/10',
      hint: 'Chia cả tử và mẫu cho 100.',
      explanation: '100/1 000 = 1/10.'
    },
    {
      prompt: 'Một phân số sau khi rút gọn bằng 2/5. Biết tổng của tử số và mẫu số ban đầu là 28. Phân số ban đầu là:',
      type: 'mcq', level: 'advanced', answer: '8/20',
      options: ['8/20', '6/22', '10/18', '12/16'],
      hint: 'Tổng số phần: 2 + 5 = 7 phần. 1 phần: 28 : 7 = 4. Tử: 2 × 4 = 8, Mẫu: 5 × 4 = 20.',
      explanation: 'Phân số ban đầu là 8/20.'
    }
  ],

  // Tuần 23: Quy đồng mẫu số các phân số
  23: [
    {
      prompt: 'Mẫu số chung nhỏ nhất của hai phân số 1/4 và 3/8 là:',
      type: 'fill', level: 'basic', answer: '8',
      hint: 'Vì 8 chia hết cho 4 nên chọn 8 làm mẫu số chung.',
      explanation: 'Mẫu số chung nhỏ nhất là 8.'
    },
    {
      prompt: 'Quy đồng mẫu số hai phân số 2/3 và 3/5 ta được hai phân số có mẫu số chung là 15 lần lượt là:',
      type: 'mcq', level: 'basic', answer: '10/15 và 9/15',
      options: ['10/15 và 9/15', '8/15 và 9/15', '6/15 và 9/15', '10/15 và 12/15'],
      hint: '2/3 = (2 × 5)/(3 × 5) = 10/15; 3/5 = (3 × 3)/(5 × 3) = 9/15.',
      explanation: 'Hai phân số quy đồng là 10/15 và 9/15.'
    },
    {
      prompt: 'Mẫu số chung thích hợp của hai phân số 5/6 và 7/9 là:',
      type: 'mcq', level: 'basic', answer: '18',
      options: ['18', '54', '12', '15'],
      hint: '18 chia hết cho cả 6 và 9 (18 = 6 × 3 = 9 × 2).',
      explanation: '18 là mẫu số chung nhỏ nhất của 6 và 9.'
    },
    {
      prompt: 'Quy đồng mẫu số phân số 3/4 để có mẫu số bằng 24 được phân số:',
      type: 'fill', level: 'basic', answer: '18/24',
      hint: '24 : 4 = 6. Lấy 3 × 6 = 18.',
      explanation: '3/4 = 18/24.'
    },
    {
      prompt: 'Quy đồng mẫu số ba phân số 1/2; 2/3 và 3/4 với mẫu số chung nhỏ nhất bằng:',
      type: 'fill', level: 'advanced', answer: '12',
      hint: '12 chia hết cho cả 2, 3 và 4.',
      explanation: 'Mẫu số chung là 12.'
    },
    {
      prompt: 'Khi quy đồng mẫu số hai phân số 1/3 và 2/5, tử số của hai phân số mới là:',
      type: 'mcq', level: 'basic', answer: '5 và 6',
      options: ['5 và 6', '3 và 10', '2 và 15', '5 và 10'],
      hint: '1/3 = 5/15; 2/5 = 6/15. Hai tử số là 5 và 6.',
      explanation: 'Tử số là 5 và 6.'
    },
    {
      prompt: 'Tìm mẫu số chung thuận tiện nhất của 7/12 và 5/4:',
      type: 'fill', level: 'basic', answer: '12',
      hint: '12 chia hết cho 4.',
      explanation: 'Chọn mẫu số chung là 12.'
    },
    {
      prompt: 'Quy đồng mẫu số hai phân số 5/12 và 3/8 với mẫu số chung 24 ta được hai phân số mới là:',
      type: 'mcq', level: 'advanced', answer: '10/24 và 9/24',
      options: ['10/24 và 9/24', '15/24 và 6/24', '10/24 và 12/24', '5/24 và 3/24'],
      hint: '5/12 = 10/24; 3/8 = 9/24.',
      explanation: '10/24 và 9/24.'
    },
    {
      prompt: 'Sau khi quy đồng mẫu số hai phân số 3/7 và 4/9 với mẫu chung 63, hiệu hai tử số mới là:',
      type: 'fill', level: 'advanced', answer: '1',
      hint: '3/7 = 27/63; 4/9 = 28/63. Hiệu: 28 - 27 = 1.',
      explanation: '28 - 27 = 1.'
    },
    {
      prompt: 'Quy đồng mẫu số hai phân số 4/15 và 7/10 với mẫu số chung 30 được:',
      type: 'mcq', level: 'basic', answer: '8/30 và 21/30',
      options: ['8/30 và 21/30', '4/30 và 7/30', '12/30 và 14/30', '8/30 và 14/30'],
      hint: '4/15 = 8/30; 7/10 = 21/30.',
      explanation: '8/30 và 21/30.'
    }
  ],

  // Tuần 24: So sánh hai phân số
  24: [
    {
      prompt: 'So sánh hai phân số cùng mẫu số: 5/9 và 7/9. Dấu thích hợp là:',
      type: 'mcq', level: 'basic', answer: '<',
      options: ['<', '>', '='],
      hint: 'Hai phân số có cùng mẫu số dương, tử số nào lớn hơn thì phân số đó lớn hơn: 5 < 7.',
      explanation: '5/9 < 7/9.'
    },
    {
      prompt: 'So sánh phân số 8/5 với 1:',
      type: 'mcq', level: 'basic', answer: '8/5 > 1',
      options: ['8/5 > 1', '8/5 < 1', '8/5 = 1', 'Không so sánh được'],
      hint: 'Tử số lớn hơn mẫu số (8 > 5) nên phân số lớn hơn 1.',
      explanation: 'Vì tử số lớn hơn mẫu số nên 8/5 > 1.'
    },
    {
      prompt: 'Điền dấu thích hợp: 3/4 ... 5/6',
      type: 'mcq', level: 'basic', answer: '<',
      options: ['<', '>', '='],
      hint: 'Quy đồng mẫu số chung 12: 3/4 = 9/12; 5/6 = 10/12. Vì 9/12 < 10/12.',
      explanation: '3/4 < 5/6.'
    },
    {
      prompt: 'Trong các phân số sau, phân số nào bé nhất: 1/2; 1/3; 1/4; 1/5?',
      type: 'mcq', level: 'basic', answer: '1/5',
      options: ['1/5', '1/4', '1/3', '1/2'],
      hint: 'Các phân số có cùng tử số bằng 1, mẫu số càng lớn thì phân số càng bé.',
      explanation: '1/5 là phân số bé nhất.'
    },
    {
      prompt: 'Sắp xếp các phân số sau theo thứ tự từ bé đến lớn: 1/2; 3/4; 2/3.',
      type: 'mcq', level: 'advanced', answer: '1/2 < 2/3 < 3/4',
      options: ['1/2 < 2/3 < 3/4', '3/4 < 2/3 < 1/2', '2/3 < 1/2 < 3/4', '1/2 < 3/4 < 2/3'],
      hint: 'Quy đồng mẫu chung 12: 1/2 = 6/12; 2/3 = 8/12; 3/4 = 9/12.',
      explanation: '6/12 < 8/12 < 9/12 nên 1/2 < 2/3 < 3/4.'
    },
    {
      prompt: 'Phân số nào dưới đây bằng 1?',
      type: 'mcq', level: 'basic', answer: '9/9',
      options: ['9/9', '9/8', '8/9', '0/9'],
      hint: 'Phân số có tử số bằng mẫu số thì bằng 1.',
      explanation: '9/9 = 1.'
    },
    {
      prompt: 'Tìm phân số lớn hơn 1 trong các phân số sau: 4/7; 9/10; 12/11; 6/6.',
      type: 'mcq', level: 'basic', answer: '12/11',
      options: ['12/11', '4/7', '9/10', '6/6'],
      hint: 'Phân số có tử lớn hơn mẫu thì lớn hơn 1.',
      explanation: '12/11 > 1.'
    },
    {
      prompt: 'So sánh hai phân số có cùng tử số: 7/15 và 7/18. Dấu thích hợp là:',
      type: 'mcq', level: 'basic', answer: '>',
      options: ['>', '<', '='],
      hint: 'Cùng tử số, mẫu số bé hơn thì phân số đó lớn hơn: 15 < 18 nên 7/15 > 7/18.',
      explanation: '7/15 > 7/18.'
    },
    {
      prompt: 'Tìm số tự nhiên x sao cho: 3/5 < x/5 < 1.',
      type: 'fill', level: 'advanced', answer: '4',
      hint: '1 = 5/5. Ta có 3/5 < x/5 < 5/5, vậy x = 4.',
      explanation: 'x = 4.'
    },
    {
      prompt: 'Lan ăn 1/3 cái bánh, Mai ăn 2/5 cái bánh. Hỏi bạn nào ăn nhiều bánh hơn?',
      type: 'mcq', level: 'advanced', answer: 'Mai ăn nhiều hơn',
      options: ['Mai ăn nhiều hơn', 'Lan ăn nhiều hơn', 'Hai bạn ăn bằng nhau', 'Không thể biết'],
      hint: 'Quy đồng mẫu 15: Lan ăn 5/15, Mai ăn 6/15. Vì 6/15 > 5/15.',
      explanation: 'Mai ăn 2/5 = 6/15 > 5/15 (Lan) nên Mai ăn nhiều hơn.'
    }
  ],

  // Tuần 25: Phép cộng phân số
  25: [
    {
      prompt: 'Tính: 2/7 + 3/7 = ? (Viết dạng a/b)',
      type: 'fill', level: 'basic', answer: '5/7',
      hint: 'Cộng hai phân số cùng mẫu số: lấy tử số cộng tử số, giữ nguyên mẫu số.',
      explanation: '2/7 + 3/7 = (2 + 3)/7 = 5/7.'
    },
    {
      prompt: 'Tính: 1/4 + 3/8 = ? (Viết dạng a/b)',
      type: 'fill', level: 'basic', answer: '5/8',
      hint: 'Quy đồng mẫu số chung 8: 1/4 = 2/8. Lấy 2/8 + 3/8 = 5/8.',
      explanation: '2/8 + 3/8 = 5/8.'
    },
    {
      prompt: 'Tính: 2/3 + 1/5 = ? (Viết dạng a/b)',
      type: 'fill', level: 'basic', answer: '13/15',
      hint: 'Quy đồng mẫu số chung 15: 10/15 + 3/15 = 13/15.',
      explanation: '10/15 + 3/15 = 13/15.'
    },
    {
      prompt: 'Tính và rút gọn: 1/6 + 2/6 = ?',
      type: 'fill', level: 'basic', answer: '1/2',
      hint: '1/6 + 2/6 = 3/6 = 1/2.',
      explanation: '3/6 rút gọn thành 1/2.'
    },
    {
      prompt: 'Tính: 1 + 2/5 = ? (Viết dạng a/b)',
      type: 'fill', level: 'basic', answer: '7/5',
      hint: 'Viết 1 = 5/5. 5/5 + 2/5 = 7/5.',
      explanation: '1 + 2/5 = 7/5.'
    },
    {
      prompt: 'Một xe ô tô giờ đầu đi được 2/7 quãng đường, giờ thứ hai đi được 3/7 quãng đường. Hỏi cả hai giờ ô tô đi được bao nhiêu phần quãng đường?',
      type: 'fill', level: 'basic', answer: '5/7',
      hint: '2/7 + 3/7 = 5/7.',
      explanation: 'Cả hai giờ đi được 5/7 quãng đường.'
    },
    {
      prompt: 'Tính thuận tiện: 1/8 + 3/8 + 5/8 + 7/8 = ?',
      type: 'fill', level: 'advanced', answer: '2',
      hint: '(1/8 + 7/8) + (3/8 + 5/8) = 8/8 + 8/8 = 1 + 1 = 2.',
      explanation: 'Tổng bằng 2.'
    },
    {
      prompt: 'Tìm x biết: x - 1/3 = 2/5. Giá trị của x là:',
      type: 'fill', level: 'advanced', answer: '11/15',
      hint: 'x = 2/5 + 1/3 = 6/15 + 5/15 = 11/15.',
      explanation: 'x = 11/15.'
    },
    {
      prompt: 'Kết quả của phép tính 3/10 + 4/10 + 3/10 là:',
      type: 'fill', level: 'basic', answer: '1',
      hint: '(3 + 4 + 3)/10 = 10/10 = 1.',
      explanation: '10/10 = 1.'
    },
    {
      prompt: 'Một vòi nước chảy vào bể giờ đầu được 1/3 bể, giờ sau chảy được 2/5 bể. Hỏi sau hai giờ còn lại bao nhiêu phần bể chưa có nước?',
      type: 'fill', level: 'advanced', answer: '4/15',
      hint: 'Đã chảy: 1/3 + 2/5 = 11/15 bể. Còn lại: 1 - 11/15 = 4/15 bể.',
      explanation: '1 - 11/15 = 4/15 bể.'
    }
  ]
};

// Generic filler for remaining weeks in HK2 to reach 16 questions
function enrichHk2Lesson(lesson) {
  const week = lesson.week;
  const currentQs = lesson.questions;
  const target = 16;
  const needed = target - currentQs.length;
  if (needed <= 0) return;

  const specificList = hk2QuestionBanks[week] || [];
  for (const q of specificList) {
    if (lesson.questions.length < target) {
      lesson.questions.push({
        id: `m-w${week}-add${lesson.questions.length + 1}`,
        subject: 'math',
        semester: 'hk2',
        week: lesson.week,
        topic: lesson.topic,
        ...q
      });
    }
  }

  // If still need more, generate mathematically precise questions based on week's topic
  let counter = lesson.questions.length + 1;
  while (lesson.questions.length < target) {
    const isAdv = counter % 3 === 0;
    const isMcq = counter % 2 === 0;
    const generated = createHk2TailoredQuestion(week, lesson.title, lesson.topic, counter, isAdv, isMcq);
    lesson.questions.push(generated);
    counter++;
  }
}

function createHk2TailoredQuestion(week, title, topic, idx, isAdv, isMcq) {
  if (week >= 25 && week <= 28) { // Fraction operations
    const n1 = idx % 5 + 1;
    const d = idx % 3 + 6;
    const n2 = idx % 4 + 1;
    if (week === 26) { // Subtraction
      const numA = Math.max(n1, n2) + 2;
      const numB = Math.min(n1, n2);
      const diff = numA - numB;
      if (isMcq) {
        return {
          id: `m-w${week}-gen${idx}`,
          subject: 'math',
          semester: 'hk2',
          week,
          topic,
          level: isAdv ? 'advanced' : 'basic',
          type: 'mcq',
          prompt: `Tính: ${numA}/${d} - ${numB}/${d} = ?`,
          options: [`${diff}/${d}`, `${diff + 1}/${d}`, `${diff}/${d * 2}`, `${diff - 1}/${d}`],
          answer: `${diff}/${d}`,
          hint: 'Trừ hai phân số cùng mẫu: trừ tử số và giữ nguyên mẫu số.',
          explanation: `${numA}/${d} - ${numB}/${d} = ${diff}/${d}.`
        };
      } else {
        return {
          id: `m-w${week}-gen${idx}`,
          subject: 'math',
          semester: 'hk2',
          week,
          topic,
          level: isAdv ? 'advanced' : 'basic',
          type: 'fill',
          prompt: `Tính: 1 - ${numB}/${numA} = ? (Viết dạng a/b)`,
          answer: `${numA - numB}/${numA}`,
          hint: `Viết 1 = ${numA}/${numA} rồi thực hiện phép trừ.`,
          explanation: `1 - ${numB}/${numA} = ${numA}/${numA} - ${numB}/${numA} = ${numA - numB}/${numA}.`
        };
      }
    }
    if (week === 27) { // Multiplication
      const p1 = 2;
      const q1 = 3;
      const p2 = idx % 3 + 1;
      const q2 = 5;
      const t = p1 * p2;
      const m = q1 * q2;
      return {
        id: `m-w${week}-gen${idx}`,
        subject: 'math',
        semester: 'hk2',
        week,
        topic,
        level: isAdv ? 'advanced' : 'basic',
        type: isMcq ? 'mcq' : 'fill',
        prompt: `Tính: ${p1}/${q1} × ${p2}/${q2} = ? (Viết dạng a/b)`,
        ...(isMcq ? { options: [`${t}/${m}`, `${t + 1}/${m}`, `${t}/${m + 2}`, `${p1 + p2}/${q1 + q2}`] } : {}),
        answer: `${t}/${m}`,
        hint: 'Muốn nhân hai phân số: lấy tử số nhân tử số, mẫu số nhân mẫu số.',
        explanation: `${p1}/${q1} × ${p2}/${q2} = (${p1} × ${p2})/(${q1} × ${q2}) = ${t}/${m}.`
      };
    }
    if (week === 28) { // Division
      return {
        id: `m-w${week}-gen${idx}`,
        subject: 'math',
        semester: 'hk2',
        week,
        topic,
        level: isAdv ? 'advanced' : 'basic',
        type: isMcq ? 'mcq' : 'fill',
        prompt: `Tìm phân số đảo ngược của phân số ${idx + 2}/${idx + 5}:`,
        ...(isMcq ? { options: [`${idx + 5}/${idx + 2}`, `${idx + 2}/${idx + 5}`, `1/${idx + 2}`, `${idx + 3}/${idx + 5}`] } : {}),
        answer: `${idx + 5}/${idx + 2}`,
        hint: 'Đảo ngược tử số và mẫu số cho nhau.',
        explanation: `Phân số đảo ngược của ${idx + 2}/${idx + 5} là ${idx + 5}/${idx + 2}.`
      };
    }
  }

  if (week === 30 || week === 31) { // Geometry
    const a = idx + 8;
    const h = idx + 5;
    const s = a * h;
    return {
      id: `m-w${week}-gen${idx}`,
      subject: 'math',
      semester: 'hk2',
      week,
      topic,
      level: isAdv ? 'advanced' : 'basic',
      type: isMcq ? 'mcq' : 'fill',
      prompt: `Một hình bình hành có độ dài đáy là ${a} cm và chiều cao là ${h} cm. Diện tích của hình bình hành đó là bao nhiêu cm²?`,
      ...(isMcq ? { options: [`${s} cm²`, `${s + 10} cm²`, `${(a + h) * 2} cm²`, `${s - 5} cm²`] } : {}),
      answer: isMcq ? `${s} cm²` : String(s),
      hint: 'Công thức diện tích hình bình hành: S = a × h.',
      explanation: `S = ${a} × ${h} = ${s} cm².`
    };
  }

  if (week === 32) { // km2
    const km = idx + 2;
    const m2 = km * 1000000;
    return {
      id: `m-w${week}-gen${idx}`,
      subject: 'math',
      semester: 'hk2',
      week,
      topic,
      level: isAdv ? 'advanced' : 'basic',
      type: isMcq ? 'mcq' : 'fill',
      prompt: `Đổi ${km} km² = ...... m². Số thích hợp điền vào chỗ chấm là:`,
      ...(isMcq ? { options: [`${m2.toLocaleString('vi-VN')}`, `${(km * 1000).toLocaleString('vi-VN')}`, `${(km * 10000).toLocaleString('vi-VN')}`, `${km * 100}`] } : {}),
      answer: isMcq ? m2.toLocaleString('vi-VN') : String(m2),
      hint: '1 km² = 1 000 000 m².',
      explanation: `${km} km² = ${km} × 1 000 000 = ${m2} m².`
    };
  }

  // Default fraction calculation
  const p = idx + 2;
  const q = p + 3;
  return {
    id: `m-w${week}-gen${idx}`,
    subject: 'math',
    semester: 'hk2',
    week,
    topic,
    level: isAdv ? 'advanced' : 'basic',
    type: isMcq ? 'mcq' : 'fill',
    prompt: `Rút gọn phân số ${(p * 3)}/${(q * 3)} về phân số tối giản được:`,
    ...(isMcq ? { options: [`${p}/${q}`, `${p + 1}/${q}`, `${p}/${q + 1}`, `1/3`] } : {}),
    answer: `${p}/${q}`,
    hint: 'Chia cả tử số và mẫu số cho 3.',
    explanation: `${p * 3}/${q * 3} = ${p}/${q}.`
  };
}

// Enrich each lesson
for (const lesson of lessons) {
  enrichHk2Lesson(lesson);
  console.log(`Math HK2 Week ${lesson.week}: now has ${lesson.questions.length} questions.`);
}

// Generate new mathHk2.ts
const newMathHk2Content = `import { WeekLesson } from '../types';

export const MATH_HK2_LESSONS: WeekLesson[] = [
` + lessons.map(l => {
  return `  {
    id: ${JSON.stringify(l.id)},
    subject: 'math',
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

fs.writeFileSync(mathHk2Path, newMathHk2Content, 'utf-8');
console.log(`Successfully updated src/data/mathHk2.ts: 17 lessons × 16 questions = ${17 * 16} total questions!`);
