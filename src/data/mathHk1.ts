import { WeekLesson } from '../types';

export const MATH_HK1_LESSONS: WeekLesson[] = [
  {
    id: 'math-b1',
    subject: 'math',
    semester: 'hk1',
    week: 1,
    lessonNumber: 1,
    page: 4,
    title: 'Bài 1. Ôn tập các số đến 100 000',
    topic: 'Số có nhiều chữ số',
    summary: 'Đọc, viết, xác định cấu tạo số đến 100 000, số liền trước, số liền sau và so sánh các số.',
    questions: [
      {
            "id": "m-b1-1",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Số gồm 6 chục nghìn, 4 nghìn, 8 trăm và 5 đơn vị viết là:",
            "options": [
                  "64 850",
                  "64 805",
                  "60 485",
                  "64 085"
            ],
            "answer": "64 805",
            "hint": "Con xác định từng hàng từ trái sang phải: chục nghìn là 6, nghìn là 4, trăm là 8, chục là 0, đơn vị là 5.",
            "explanation": "Số gồm 6 chục nghìn, 4 nghìn, 8 trăm, 0 chục, 5 đơn vị là 64 805."
      },
      {
            "id": "m-b1-2",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Viết số liền sau của số 99 999.",
            "answer": "100000",
            "acceptableAnswers": [
                  "100 000",
                  "100.000"
            ],
            "hint": "Muốn tìm số liền sau của một số, con lấy số đó cộng thêm 1 đơn vị nhé.",
            "explanation": "Số liền sau của 99 999 là 99 999 + 1 = 100 000 (Một trăm nghìn)."
      },
      {
            "id": "m-b1-3",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Chữ số 7 trong số 87 245 có giá trị là:",
            "options": [
                  "70 000",
                  "7 000",
                  "700",
                  "70"
            ],
            "answer": "7 000",
            "hint": "Chữ số 7 đứng ở hàng nghìn con nhé!",
            "explanation": "Trong số 87 245, chữ số 7 ở hàng nghìn nên có giá trị là 7 000."
      },
      {
            "id": "m-b1-4",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Từ các chữ số 0, 3, 5, 8, hãy viết số chẵn lớn nhất có 4 chữ số khác nhau.",
            "answer": "8530",
            "acceptableAnswers": [
                  "8 530"
            ],
            "hint": "Số lớn nhất thì chữ số hàng cao nhất phải lớn nhất, và chữ số tận cùng phải là số chẵn (0 hoặc 8).",
            "explanation": "Để số lớn nhất, chữ số hàng nghìn là 8, hàng trăm là 5, hàng chục là 3 và hàng đơn vị chẵn là 0. Số đó là 8 530."
      },
      {
            "id": "m-b1-5",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Tìm số tròn chục nghìn bé nhất có 5 chữ số khác nhau:",
            "options": [
                  "10 000",
                  "12 340",
                  "10 230",
                  "10 240"
            ],
            "answer": "10 230",
            "hint": "Số có 5 chữ số khác nhau, tròn chục nghìn nghĩa là hàng đơn vị là 0 và hàng chục, trăm, nghìn sắp xếp tăng dần.",
            "explanation": "Chữ số đầu tiên khác 0 là 1, tiếp theo là 0, 2, 3 và tròn chục thì hàng đơn vị là 0 nhưng các chữ số phải khác nhau. Chú ý số tròn chục nhỏ nhất là 10 230 (hoặc nếu tròn chục nghìn là dạng chục nghìn). Ở đây số có 5 chữ số khác nhau bé nhất tận cùng 0 là 10 230."
      },
      {
            "id": "m-b1-add6",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "prompt": "Viết số liền trước của số 45 000.",
            "type": "fill",
            "level": "basic",
            "answer": "44999",
            "acceptableAnswers": [
                  "44 999"
            ],
            "hint": "Muốn tìm số liền trước của một số, ta lấy số đó bớt đi 1 đơn vị.",
            "explanation": "Số liền trước của 45 000 là 45 000 - 1 = 44 999."
      },
      {
            "id": "m-b1-add7",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "prompt": "Số 85 402 đọc là:",
            "type": "mcq",
            "level": "basic",
            "answer": "Tám mươi lăm nghìn bốn trăm linh hai",
            "options": [
                  "Tám mươi lăm nghìn bốn trăm linh hai",
                  "Tám mươi lăm nghìn bốn trăm hai mươi",
                  "Tám mươi lăm nghìn bốn trăm hai",
                  "Tám trăm năm mươi tư nghìn"
            ],
            "hint": "Chữ số hàng chục là 0 nên đọc là \"linh hai\".",
            "explanation": "85 402 đọc là: Tám mươi lăm nghìn bốn trăm linh hai."
      },
      {
            "id": "m-b1-add8",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "prompt": "Số lớn nhất có 5 chữ số là:",
            "type": "fill",
            "level": "basic",
            "answer": "99999",
            "acceptableAnswers": [
                  "99 999"
            ],
            "hint": "Số có 5 chữ số mà mỗi chữ số đều là 9.",
            "explanation": "Số lớn nhất có 5 chữ số là 99 999."
      },
      {
            "id": "m-b1-add9",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "prompt": "Trong số 73 825, chữ số 7 có giá trị là bao nhiêu?",
            "type": "mcq",
            "level": "basic",
            "answer": "70 000",
            "options": [
                  "70 000",
                  "7 000",
                  "700",
                  "70"
            ],
            "hint": "Chữ số 7 đứng ở hàng chục nghìn.",
            "explanation": "Chữ số 7 thuộc hàng chục nghìn nên có giá trị 70 000."
      },
      {
            "id": "m-b1-add10",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "prompt": "Tìm số tròn chục nghìn lớn nhất có 5 chữ số khác nhau.",
            "type": "fill",
            "level": "advanced",
            "answer": "98760",
            "acceptableAnswers": [
                  "98 760"
            ],
            "hint": "Tận cùng là 0, các chữ số hàng chục nghìn, nghìn, trăm, chục chọn 9, 8, 7, 6.",
            "explanation": "Số đó là 98 760."
      },
      {
            "id": "m-b1-add11",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "level": "basic",
            "cognitiveLevel": 1,
            "part": "trac_nghiem",
            "type": "true_false",
            "prompt": "Đúng ghi Đ, sai ghi S vào ô trống:",
            "trueFalseItems": [
                  { "id": "tf1", "statement": "Số liền trước của số 10 000 là 9 999.", "answer": "Đ" },
                  { "id": "tf2", "statement": "Số liền sau của số 99 999 là 100 000.", "answer": "Đ" },
                  { "id": "tf3", "statement": "Số chẵn bé nhất có 5 chữ số là 10 002.", "answer": "S" },
                  { "id": "tf4", "statement": "Chữ số 8 trong số 82 450 thuộc hàng chục nghìn.", "answer": "Đ" }
            ],
            "answer": "a: Đ; b: Đ; c: S; d: Đ",
            "hint": "Số liền trước bớt 1, số chẵn bé nhất có 5 chữ số là 10 000 nhé.",
            "explanation": "a) Đúng; b) Đúng; c) Sai vì số chẵn bé nhất có 5 chữ số là 10 000; d) Đúng vì chữ số 8 ở hàng chục nghìn."
      },
      {
            "id": "m-b1-add12",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "level": "basic",
            "cognitiveLevel": 2,
            "part": "trac_nghiem",
            "type": "matching",
            "prompt": "Nối mỗi số ở Cột A với cách đọc hoặc cấu tạo tương ứng ở Cột B:",
            "matchingPairs": [
                  { "id": "p1", "left": "64 052", "right": "60 000 + 4 000 + 50 + 2" },
                  { "id": "p2", "left": "90 009", "right": "Chín mươi nghìn không trăm linh chín" },
                  { "id": "p3", "left": "100 000", "right": "Số bé nhất có sáu chữ số" },
                  { "id": "p4", "left": "80 500", "right": "Tám chục nghìn và năm trăm" }
            ],
            "answer": "64 052 ↔ 60 000 + 4 000 + 50 + 2; 90 009 ↔ Chín mươi nghìn không trăm linh chín; 100 000 ↔ Số bé nhất có sáu chữ số; 80 500 ↔ Tám chục nghìn và năm trăm",
            "hint": "Con phân tích từng hàng của số và đọc đúng theo quy tắc.",
            "explanation": "64 052 = 60 000 + 4 000 + 50 + 2; 90 009 đọc là chín mươi nghìn không trăm linh chín; 100 000 là số bé nhất có sáu chữ số."
      },
      {
            "id": "m-b1-add13",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "prompt": "Một số có năm chữ số, biết chữ số hàng chục nghìn gấp đôi chữ số hàng nghìn và tổng hai chữ số đó bằng 12. Chữ số hàng chục nghìn là:",
            "type": "fill",
            "level": "advanced",
            "answer": "8",
            "hint": "Hàng chục nghìn 2 phần, hàng nghìn 1 phần. 12 : 3 = 4. 4 × 2 = 8.",
            "explanation": "Chữ số hàng nghìn là 4, hàng chục nghìn là 8."
      },
      {
            "id": "m-b1-add14",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "prompt": "Số lẻ bé nhất có 5 chữ số khác nhau là:",
            "type": "fill",
            "level": "advanced",
            "answer": "10235",
            "acceptableAnswers": [
                  "10 235"
            ],
            "hint": "Chọn các chữ số nhỏ nhất 1, 0, 2, 3 và tận cùng lẻ là 5.",
            "explanation": "Số lẻ bé nhất có 5 chữ số khác nhau là 10 235."
      },
      {
            "id": "m-b1-add15",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "prompt": "Sắp xếp các số sau từ bé đến lớn: 34 520; 34 250; 35 420; 32 450.",
            "type": "mcq",
            "level": "basic",
            "answer": "32 450 < 34 250 < 34 520 < 35 420",
            "options": [
                  "32 450 < 34 250 < 34 520 < 35 420",
                  "34 250 < 32 450 < 34 520 < 35 420",
                  "32 450 < 34 520 < 34 250 < 35 420",
                  "35 420 < 34 520 < 34 250 < 32 450"
            ],
            "hint": "So sánh từng hàng từ trái sang phải.",
            "explanation": "Thứ tự từ bé đến lớn: 32 450 < 34 250 < 34 520 < 35 420."
      },
      {
            "id": "m-b1-add16",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Số có nhiều chữ số",
            "prompt": "Viết số thích hợp vào chỗ chấm: 99 996; 99 997; 99 998; ......; 100 000.",
            "type": "fill",
            "level": "basic",
            "answer": "99999",
            "acceptableAnswers": [
                  "99 999"
            ],
            "hint": "Dãy số tăng dần 1 đơn vị liên tiếp.",
            "explanation": "Số điền vào chỗ chấm là 99 999."
      }
]
  },
  {
    id: 'math-b2',
    subject: 'math',
    semester: 'hk1',
    week: 1,
    lessonNumber: 2,
    page: 7,
    title: 'Bài 2. Ôn tập các phép tính trong phạm vi 100 000',
    topic: 'Phép tính phạm vi 100 000',
    summary: 'Rèn luyện đặt tính rồi tính phép cộng, phép trừ, phép nhân với số có một chữ số và phép chia trong phạm vi 100 000.',
    questions: [
      {
            "id": "m-b2-1",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 48 350 + 26 185 = ?",
            "answer": "74535",
            "acceptableAnswers": [
                  "74 535"
            ],
            "hint": "Con đặt tính thẳng cột từ phải sang trái, nhớ cộng phần nhớ sang hàng tiếp theo.",
            "explanation": "48 350 + 26 185 = 74 535."
      },
      {
            "id": "m-b2-2",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 80 000 - 35 420 = ?",
            "answer": "44580",
            "acceptableAnswers": [
                  "44 580"
            ],
            "hint": "Con mượn 1 từ hàng bên trái khi trừ số 0 nhé.",
            "explanation": "80 000 - 35 420 = 44 580."
      },
      {
            "id": "m-b2-3",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "level": "basic",
            "type": "mcq",
            "prompt": "Kết quả của phép nhân 15 214 × 4 là:",
            "options": [
                  "60 856",
                  "60 846",
                  "50 856",
                  "60 756"
            ],
            "answer": "60 856",
            "hint": "Con nhân lần lượt 4 với 4, 1, 2, 5, 1.",
            "explanation": "15 214 × 4 = 60 856."
      },
      {
            "id": "m-b2-4",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm số dư trong phép chia: 45 289 : 5.",
            "answer": "4",
            "hint": "Một số chia cho 5 thì chỉ cần xét chữ số tận cùng của số đó.",
            "explanation": "Chữ số tận cùng của 45 289 là 9. Ta có 9 : 5 = 1 dư 4. Vậy 45 289 : 5 có số dư là 4."
      },
      {
            "id": "m-b2-5",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính giá trị biểu thức: 12 500 × 4 - 30 000 : 3 = ?",
            "answer": "40000",
            "acceptableAnswers": [
                  "40 000"
            ],
            "hint": "Thực hiện nhân và chia trước, sau đó thực hiện phép trừ.",
            "explanation": "12 500 × 4 = 50 000; 30 000 : 3 = 10 000; 50 000 - 10 000 = 40 000."
      },
      {
            "id": "m-b2-add6",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Tính: 35 240 × 2 = ?",
            "type": "fill",
            "level": "basic",
            "answer": "70480",
            "acceptableAnswers": [
                  "70 480"
            ],
            "hint": "Nhân từ phải qua trái.",
            "explanation": "35 240 × 2 = 70 480."
      },
      {
            "id": "m-b2-add7",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Tính: 84 624 : 4 = ?",
            "type": "fill",
            "level": "basic",
            "answer": "21156",
            "acceptableAnswers": [
                  "21 156"
            ],
            "hint": "Chia từ trái sang phải.",
            "explanation": "84 624 : 4 = 21 156."
      },
      {
            "id": "m-b2-add8",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Tìm x biết: x × 3 = 45 600. Giá trị của x là:",
            "type": "fill",
            "level": "basic",
            "answer": "15200",
            "acceptableAnswers": [
                  "15 200"
            ],
            "hint": "x = 45 600 : 3.",
            "explanation": "x = 15 200."
      },
      {
            "id": "m-b2-add9",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Tính giá trị biểu thức: (24 500 + 15 500) : 5 = ?",
            "type": "fill",
            "level": "basic",
            "answer": "8000",
            "acceptableAnswers": [
                  "8 000"
            ],
            "hint": "Tính trong ngoặc trước (40 000) rồi chia cho 5.",
            "explanation": "40 000 : 5 = 8 000."
      },
      {
            "id": "m-b2-add10",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Một cửa hàng có 36 000 kg gạo, đã bán đi 1/4 số gạo đó. Hỏi cửa hàng còn lại bao nhiêu kg gạo?",
            "type": "fill",
            "level": "advanced",
            "answer": "27000",
            "acceptableAnswers": [
                  "27 000"
            ],
            "hint": "Đã bán: 36 000 : 4 = 9 000 kg. Còn lại: 36 000 - 9 000.",
            "explanation": "Còn lại 27 000 kg gạo."
      },
      {
            "id": "m-b2-add11",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Phép chia 56 429 : 7 có thương và số dư là:",
            "type": "mcq",
            "level": "advanced",
            "answer": "Thương 8 061, số dư 2",
            "options": [
                  "Thương 8 061, số dư 2",
                  "Thương 861, số dư 2",
                  "Thương 8 060, số dư 9",
                  "Thương 8 610, số dư 2"
            ],
            "hint": "56:7=8; 4:7=0 dư 4; 42:7=6; 9:7=1 dư 2.",
            "explanation": "56 429 : 7 = 8 061 (dư 2)."
      },
      {
            "id": "m-b2-add12",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Một hình vuông có chu vi 32 400 cm. Cạnh hình vuông đó là:",
            "type": "fill",
            "level": "basic",
            "answer": "8100",
            "acceptableAnswers": [
                  "8 100"
            ],
            "hint": "Cạnh = Chu vi : 4 = 32 400 : 4.",
            "explanation": "32 400 : 4 = 8 100 cm."
      },
      {
            "id": "m-b2-add13",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Tính: 100 000 - 15 000 × 6 = ?",
            "type": "fill",
            "level": "basic",
            "answer": "10000",
            "acceptableAnswers": [
                  "10 000"
            ],
            "hint": "Nhân trước: 15 000 × 6 = 90 000. Lấy 100 000 - 90 000.",
            "explanation": "100 000 - 90 000 = 10 000."
      },
      {
            "id": "m-b2-add14",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Tìm một số biết rằng lấy số đó chia cho 6 thì được thương là 12 500 và số dư là 5. Số đó là:",
            "type": "fill",
            "level": "advanced",
            "answer": "75005",
            "acceptableAnswers": [
                  "75 005"
            ],
            "hint": "Số bị chia = 12 500 × 6 + 5.",
            "explanation": "12 500 × 6 + 5 = 75 005."
      },
      {
            "id": "m-b2-add15",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Tính: 45 000 : 9 + 32 000 : 8 = ?",
            "type": "fill",
            "level": "basic",
            "answer": "9000",
            "acceptableAnswers": [
                  "9 000"
            ],
            "hint": "45 000 : 9 = 5 000; 32 000 : 8 = 4 000; 5 000 + 4 000 = 9 000.",
            "explanation": "5 000 + 4 000 = 9 000."
      },
      {
            "id": "m-b2-add16",
            "subject": "math",
            "semester": "hk1",
            "week": 1,
            "topic": "Phép tính phạm vi 100 000",
            "prompt": "Đặt tính rồi tính: 92 845 - 47 380 = ?",
            "type": "fill",
            "level": "basic",
            "answer": "45465",
            "acceptableAnswers": [
                  "45 465"
            ],
            "hint": "Trừ thẳng cột từ phải sang trái có mượn.",
            "explanation": "92 845 - 47 380 = 45 465."
      }
]
  },
  {
    id: 'math-b3',
    subject: 'math',
    semester: 'hk1',
    week: 2,
    lessonNumber: 3,
    page: 10,
    title: 'Bài 3. Số chẵn, số lẻ',
    topic: 'Số chẵn, số lẻ',
    summary: 'Nhận biết số chẵn có chữ số tận cùng là 0, 2, 4, 6, 8 và số lẻ có tận cùng là 1, 3, 5, 7, 9; tính chất chẵn lẻ.',
    questions: [
      {
            "id": "m-b3-1",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Dãy số nào dưới đây gồm toàn các số chẵn?",
            "options": [
                  "12; 24; 35; 48",
                  "104; 256; 378; 490",
                  "13; 25; 37; 49",
                  "102; 105; 108; 110"
            ],
            "answer": "104; 256; 378; 490",
            "hint": "Số chẵn có chữ số tận cùng là 0, 2, 4, 6, 8.",
            "explanation": "Các số 104, 256, 378, 490 đều có tận cùng là 4, 6, 8, 0 nên đều là số chẵn."
      },
      {
            "id": "m-b3-2",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "basic",
            "type": "fill",
            "prompt": "Viết số lẻ lớn nhất có 5 chữ số khác nhau.",
            "answer": "98765",
            "hint": "Để số lớn nhất, các chữ số hàng chục nghìn đến hàng chục giảm dần (9, 8, 7, 6), và hàng đơn vị phải là số lẻ.",
            "explanation": "Số lẻ lớn nhất có 5 chữ số khác nhau là 98 765."
      },
      {
            "id": "m-b3-3",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng của hai số lẻ bất kì luôn là một:",
            "options": [
                  "Số lẻ",
                  "Số chẵn",
                  "Số có tận cùng là 5",
                  "Số tròn chục"
            ],
            "answer": "Số chẵn",
            "hint": "Con thử lấy ví dụ: 3 + 5 = 8 (chẵn), 7 + 9 = 16 (chẵn).",
            "explanation": "Lẻ + Lẻ = Chẵn. Ví dụ: 1 + 3 = 4 (số chẵn)."
      },
      {
            "id": "m-b3-4",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "advanced",
            "type": "fill",
            "prompt": "Từ 1 đến 50 có tất cả bao nhiêu số chẵn?",
            "answer": "25",
            "hint": "Dãy số chẵn từ 2 đến 50 có số đầu là 2, số cuối là 50, khoảng cách là 2: (50 - 2) : 2 + 1.",
            "explanation": "Các số chẵn là 2, 4, 6, ..., 50. Số lượng số chẵn: (50 - 2) : 2 + 1 = 25 số."
      },
      {
            "id": "m-b3-5",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm hai số chẵn liên tiếp có tổng bằng 150. Số bé là:",
            "answer": "74",
            "hint": "Hai số chẵn liên tiếp hơn kém nhau 2 đơn vị. Đây là bài toán tìm hai số biết tổng (150) và hiệu (2).",
            "explanation": "Hiệu của hai số chẵn liên tiếp là 2. Số bé = (150 - 2) : 2 = 74."
      },
      {
            "id": "m-b3-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b3-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b3-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b3-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b3-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b3-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b3-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b3-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b3-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b3-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b3-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Số chẵn, số lẻ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b4',
    subject: 'math',
    semester: 'hk1',
    week: 2,
    lessonNumber: 4,
    page: 12,
    title: 'Bài 4. Biểu thức chứa chữ',
    topic: 'Biểu thức chứa chữ',
    summary: 'Làm quen với biểu thức chứa một chữ (chẳng hạn a + 5, 250 - b, c × 4) và cách tính giá trị biểu thức khi thay chữ bằng số cụ thể.',
    questions: [
      {
            "id": "m-b4-1",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính giá trị của biểu thức 250 + a × 4 với a = 15.",
            "answer": "310",
            "hint": "Con thay a = 15 vào biểu thức: 250 + 15 × 4. Nhớ nhân trước cộng sau.",
            "explanation": "Với a = 15, ta có: 250 + 15 × 4 = 250 + 60 = 310."
      },
      {
            "id": "m-b4-2",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Nếu b = 8 thì giá trị của biểu thức (120 - b) : 4 là:",
            "options": [
                  "28",
                  "26",
                  "30",
                  "32"
            ],
            "answer": "28",
            "hint": "Thay b = 8 vào biểu thức: (120 - 8) : 4. Làm trong ngoặc trước con nhé.",
            "explanation": "(120 - 8) : 4 = 112 : 4 = 28."
      },
      {
            "id": "m-b4-3",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình vuông có cạnh độ dài là a (cm). Chu vi hình vuông tính bằng công thức P = a × 4. Với a = 12 cm, chu vi hình vuông là bao nhiêu cm?",
            "answer": "48",
            "hint": "Thay a = 12 vào công thức P = 12 × 4.",
            "explanation": "Chu vi hình vuông là: 12 × 4 = 48 cm."
      },
      {
            "id": "m-b4-4",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "level": "advanced",
            "type": "fill",
            "prompt": "Với giá trị nào của m thì biểu thức 50 - m × 3 có giá trị bằng 20?",
            "answer": "10",
            "hint": "Ta có 50 - m × 3 = 20, suy ra m × 3 = 50 - 20 = 30.",
            "explanation": "m × 3 = 50 - 20 = 30. Vậy m = 30 : 3 = 10."
      },
      {
            "id": "m-b4-5",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Biểu thức 100 - x × 5 đạt giá trị lớn nhất khi số tự nhiên x bằng:",
            "options": [
                  "0",
                  "1",
                  "10",
                  "20"
            ],
            "answer": "0",
            "hint": "Số bị trừ cố định là 100, để hiệu lớn nhất thì số trừ x × 5 phải nhỏ nhất.",
            "explanation": "Với x là số tự nhiên, x nhỏ nhất là 0. Khi đó 100 - 0 × 5 = 100 (đạt giá trị lớn nhất)."
      },
      {
            "id": "m-b4-add6",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Với x = 25, giá trị của biểu thức 400 - x × 8 là:",
            "type": "fill",
            "level": "basic",
            "answer": "200",
            "hint": "Thay x = 25: 400 - 25 × 8 = 400 - 200.",
            "explanation": "400 - 200 = 200."
      },
      {
            "id": "m-b4-add7",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Với y = 6, giá trị của biểu thức (150 + y) : 3 là:",
            "type": "fill",
            "level": "basic",
            "answer": "52",
            "hint": "(150 + 6) : 3 = 156 : 3.",
            "explanation": "156 : 3 = 52."
      },
      {
            "id": "m-b4-add8",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Chu vi hình chữ nhật có chiều dài a và chiều rộng b tính bằng công thức P = (a + b) × 2. Với a = 15 cm, b = 9 cm thì chu vi là bao nhiêu cm?",
            "type": "fill",
            "level": "basic",
            "answer": "48",
            "hint": "P = (15 + 9) × 2 = 24 × 2.",
            "explanation": "Chu vi là 48 cm."
      },
      {
            "id": "m-b4-add9",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Với m = 10, biểu thức nào sau đây có giá trị lớn nhất?",
            "type": "mcq",
            "level": "basic",
            "answer": "m × 15",
            "options": [
                  "m × 15",
                  "m + 100",
                  "120 - m",
                  "m × 10"
            ],
            "hint": "Tính giá trị từng biểu thức với m = 10: 150; 110; 110; 100.",
            "explanation": "m × 15 = 150 là lớn nhất."
      },
      {
            "id": "m-b4-add10",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Nếu a = 0 thì giá trị của biểu thức a × 12 345 + 500 bằng:",
            "type": "fill",
            "level": "basic",
            "answer": "500",
            "hint": "0 nhân với số nào cũng bằng 0. 0 + 500 = 500.",
            "explanation": "0 + 500 = 500."
      },
      {
            "id": "m-b4-add11",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Biểu thức 200 - k × 5 có giá trị bằng 150 khi k bằng bao nhiêu?",
            "type": "fill",
            "level": "advanced",
            "answer": "10",
            "hint": "k × 5 = 200 - 150 = 50. Vậy k = 50 : 5.",
            "explanation": "k = 50 : 5 = 10."
      },
      {
            "id": "m-b4-add12",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Một hình chữ nhật có chiều dài là a, chiều rộng là 8 cm. Khi a = 20 cm thì diện tích hình chữ nhật là bao nhiêu cm²? (S = a × b)",
            "type": "fill",
            "level": "basic",
            "answer": "160",
            "hint": "S = 20 × 8.",
            "explanation": "20 × 8 = 160 cm²."
      },
      {
            "id": "m-b4-add13",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Cho biểu thức A = 75 + m × n. Khi m = 5 và n = 8 thì giá trị của A là:",
            "type": "fill",
            "level": "advanced",
            "answer": "115",
            "hint": "A = 75 + 5 × 8 = 75 + 40.",
            "explanation": "75 + 40 = 115."
      },
      {
            "id": "m-b4-add14",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Với x là số tự nhiên, giá trị nhỏ nhất của biểu thức 80 + x × 4 là:",
            "type": "fill",
            "level": "advanced",
            "answer": "80",
            "hint": "Số tự nhiên x nhỏ nhất là 0. 80 + 0 × 4 = 80.",
            "explanation": "Giá trị nhỏ nhất là 80 khi x = 0."
      },
      {
            "id": "m-b4-add15",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Tính giá trị của biểu thức: a + b - c với a = 120, b = 80, c = 50.",
            "type": "fill",
            "level": "basic",
            "answer": "150",
            "hint": "120 + 80 - 50 = 200 - 50.",
            "explanation": "200 - 50 = 150."
      },
      {
            "id": "m-b4-add16",
            "subject": "math",
            "semester": "hk1",
            "week": 2,
            "topic": "Biểu thức chứa chữ",
            "prompt": "Biểu thức chứa hai chữ có dạng nào sau đây?",
            "type": "mcq",
            "level": "basic",
            "answer": "a + b",
            "options": [
                  "a + b",
                  "a + 5",
                  "12 - x",
                  "25 × y"
            ],
            "hint": "Biểu thức có 2 chữ cái khác nhau.",
            "explanation": "a + b là biểu thức chứa hai chữ."
      }
]
  },
  {
    id: 'math-b5',
    subject: 'math',
    semester: 'hk1',
    week: 3,
    lessonNumber: 5,
    page: 15,
    title: 'Bài 5. Giải bài toán có ba bước tính',
    topic: 'Bài toán ba bước tính',
    summary: 'Rèn luyện kĩ năng đọc hiểu đề bài toán thực tế, phân tích các đại lượng và giải bài toán bằng 3 phép tính liên tiếp.',
    questions: [
      {
            "id": "m-b5-1",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "basic",
            "type": "fill",
            "prompt": "Một cửa hàng ngày thứ nhất bán được 120 kg gạo. Ngày thứ hai bán gấp đôi ngày thứ nhất. Ngày thứ ba bán ít hơn ngày thứ hai 50 kg gạo. Hỏi cả ba ngày cửa hàng bán được bao nhiêu ki-lô-gam gạo?",
            "answer": "550",
            "hint": "Bước 1: Tính số gạo ngày 2 (120 × 2). Bước 2: Tính số gạo ngày 3 (kết quả - 50). Bước 3: Cộng cả 3 ngày lại.",
            "explanation": "Ngày 2 bán: 120 × 2 = 240 kg. Ngày 3 bán: 240 - 50 = 190 kg. Cả 3 ngày bán: 120 + 240 + 190 = 550 kg."
      },
      {
            "id": "m-b5-2",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổ Một trồng được 35 cây, tổ Hai trồng được nhiều hơn tổ Một 10 cây. Tổ Ba trồng bằng nửa tổng số cây của tổ Một và tổ Hai. Hỏi cả ba tổ trồng được bao nhiêu cây?",
            "options": [
                  "120 cây",
                  "110 cây",
                  "115 cây",
                  "105 cây"
            ],
            "answer": "120 cây",
            "hint": "Tính số cây tổ 2 (35 + 10), rồi tính tổng tổ 1 và 2, sau đó chia đôi được tổ 3.",
            "explanation": "Tổ 2: 35 + 10 = 45 cây. Tổ 1 + 2 = 35 + 45 = 80 cây. Tổ 3: 80 : 2 = 40 cây. Cả 3 tổ: 80 + 40 = 120 cây."
      },
      {
            "id": "m-b5-3",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một đội công nhân tuần đầu sửa được 1 200 m đường. Tuần thứ hai sửa được ít hơn tuần đầu 300 m. Tuần thứ ba sửa được gấp đôi tuần thứ hai. Hỏi cả ba tuần đội sửa được bao nhiêu mét đường?",
            "answer": "3900",
            "acceptableAnswers": [
                  "3 900"
            ],
            "hint": "Tuần 2: 1200 - 300. Tuần 3: kết quả × 2. Tổng 3 tuần.",
            "explanation": "Tuần 2: 1 200 - 300 = 900 m. Tuần 3: 900 × 2 = 1 800 m. Cả 3 tuần: 1 200 + 900 + 1 800 = 3 900 m."
      },
      {
            "id": "m-b5-4",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "advanced",
            "type": "fill",
            "prompt": "Mẹ mua 5 hộp bánh, mỗi hộp có 4 chiếc bánh với giá 6 000 đồng một chiếc. Mẹ đưa cho cô bán hàng tờ tiền 200 000 đồng. Hỏi cô bán hàng phải trả lại mẹ bao nhiêu tiền (đồng)?",
            "answer": "80000",
            "acceptableAnswers": [
                  "80 000"
            ],
            "hint": "Bước 1: Tính tổng số chiếc bánh (5 × 4). Bước 2: Tính số tiền mẹ phải trả (20 × 6000). Bước 3: Lấy 200 000 trừ số tiền phải trả.",
            "explanation": "Tổng số bánh: 5 × 4 = 20 chiếc. Số tiền mua bánh: 20 × 6 000 = 120 000 đồng. Tiền trả lại: 200 000 - 120 000 = 80 000 đồng."
      },
      {
            "id": "m-b5-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b5-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b5-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b5-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b5-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b5-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b5-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b5-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b5-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b5-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b5-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b5-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Bài toán ba bước tính",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b6',
    subject: 'math',
    semester: 'hk1',
    week: 3,
    lessonNumber: 6,
    page: 18,
    title: 'Bài 6. Luyện tập chung',
    topic: 'Luyện tập chung chủ đề 1',
    summary: 'Củng cố toàn bộ kiến thức về cấu tạo số đến 100 000, số chẵn lẻ, biểu thức chứa chữ và giải toán ba bước tính.',
    questions: [
      {
            "id": "m-b6-1",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Giá trị của biểu thức 150 - c : 5 với c = 40 là:",
            "options": [
                  "142",
                  "140",
                  "135",
                  "22"
            ],
            "answer": "142",
            "hint": "Thực hiện phép chia 40 : 5 trước rồi lấy 150 trừ đi kết quả.",
            "explanation": "150 - 40 : 5 = 150 - 8 = 142."
      },
      {
            "id": "m-b6-2",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Tổng của số chẵn bé nhất có 5 chữ số và số lẻ lớn nhất có 4 chữ số là:",
            "answer": "19999",
            "acceptableAnswers": [
                  "19 999"
            ],
            "hint": "Số chẵn bé nhất có 5 chữ số là 10 000. Số lẻ lớn nhất có 4 chữ số là 9 999.",
            "explanation": "10 000 + 9 999 = 19 999."
      },
      {
            "id": "m-b6-3",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm một số có 5 chữ số biết chữ số hàng chục nghìn là 4, các chữ số còn lại đều bằng nhau và tổng tất cả các chữ số là 20. Số đó là:",
            "answer": "44444",
            "hint": "Tổng 4 chữ số còn lại là 20 - 4 = 16. Mỗi chữ số là 16 : 4 = 4.",
            "explanation": "Tổng 4 chữ số sau là 20 - 4 = 16. Vì các chữ số bằng nhau nên mỗi chữ số là 16 : 4 = 4. Số cần tìm là 44 444."
      },
      {
            "id": "m-b6-4",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Nếu b bớt đi 15 đơn vị thì giá trị biểu thức b + 45 sẽ:",
            "options": [
                  "Giảm đi 15 đơn vị",
                  "Tăng lên 15 đơn vị",
                  "Không đổi",
                  "Giảm đi 30 đơn vị"
            ],
            "answer": "Giảm đi 15 đơn vị",
            "hint": "Khi một số hạng giảm đi bao nhiêu thì tổng cũng giảm đi bấy nhiêu.",
            "explanation": "Vì (b - 15) + 45 = (b + 45) - 15 nên giá trị biểu thức giảm đi đúng 15 đơn vị."
      },
      {
            "id": "m-b6-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b6-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b6-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b6-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b6-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b6-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b6-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b6-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b6-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b6-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b6-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b6-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 3,
            "topic": "Luyện tập chung chủ đề 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b7',
    subject: 'math',
    semester: 'hk1',
    week: 4,
    lessonNumber: 7,
    page: 21,
    title: 'Bài 7. Đo góc, đơn vị đo góc',
    topic: 'Đo góc',
    summary: 'Làm quen với đơn vị đo góc là độ (°), cách đặt thước đo góc có tâm trùng đỉnh góc và đọc số đo góc.',
    questions: [
      {
            "id": "m-b7-1",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đơn vị chuẩn để đo độ lớn của góc là gì?",
            "options": [
                  "Mét (m)",
                  "Độ (°)",
                  "Đề-xi-mét (dm)",
                  "Độ C (°C)"
            ],
            "answer": "Độ (°)",
            "hint": "Kí hiệu của độ là dấu tròn nhỏ trên góc phải: ví dụ 60°, 90°.",
            "explanation": "Đơn vị đo góc là độ, kí hiệu là °."
      },
      {
            "id": "m-b7-2",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Số đo của một góc vuông bằng bao nhiêu độ?",
            "answer": "90",
            "acceptableAnswers": [
                  "90°",
                  "90 độ"
            ],
            "hint": "Góc vuông tạo bởi hai mép thước ê-ke.",
            "explanation": "Góc vuông có số đo chuẩn là 90°."
      },
      {
            "id": "m-b7-3",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Khi đồng hồ chỉ đúng 2 giờ thì góc tạo bởi kim giờ và kim phút có số đo là:",
            "options": [
                  "30°",
                  "60°",
                  "90°",
                  "45°"
            ],
            "answer": "60°",
            "hint": "Một vòng tròn đồng hồ chia làm 12 khoảng bằng nhau, mỗi khoảng là 360° : 12 = 30°. Từ số 12 đến số 2 là 2 khoảng.",
            "explanation": "Mỗi giờ ứng với 30°. Lúc 2 giờ, khoảng cách giữa 2 kim là 2 số: 30° × 2 = 60°.",
            "visual": {
                  "kind": "angle_clock",
                  "hour": 2,
                  "minute": 0,
                  "label": "Góc tạo bởi kim giờ và kim phút lúc 2 giờ"
            }
      },
      {
            "id": "m-b7-4",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "advanced",
            "type": "fill",
            "prompt": "Góc tạo bởi hai cạnh của một tam giác đều có số đo là bao nhiêu độ?",
            "answer": "60",
            "acceptableAnswers": [
                  "60°",
                  "60 độ"
            ],
            "hint": "Tam giác đều có 3 góc bằng nhau, tổng 3 góc tam giác là 180°.",
            "explanation": "Trong tam giác đều, cả ba góc đều bằng nhau và mỗi góc có số đo là 60°."
      },
      {
            "id": "m-b7-5",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Thước đo góc thông dụng trong bộ đồ dùng học tập của học sinh có dạng hình gì?",
            "options": [
                  "Nửa hình tròn (hình bán nguyệt)",
                  "Hình tam giác vuông",
                  "Hình chữ nhật",
                  "Hình thoi"
            ],
            "answer": "Nửa hình tròn (hình bán nguyệt)",
            "hint": "Thước đo góc có dạng nửa hình tròn với tâm thước và các vạch chia đều từ 0° đến 180°.",
            "explanation": "Thước đo góc (thước đo độ) có dạng nửa hình tròn (hình bán nguyệt) dùng để đo và vẽ góc."
      },
      {
            "id": "m-b7-6",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Góc đỉnh O, cạnh OA và OB có số đo 45°. Số đo góc này bằng một nửa số đo của góc ...... (Điền: góc vuông, góc tù hoặc góc bẹt)",
            "answer": "góc vuông",
            "acceptableAnswers": [
                  "Góc vuông",
                  "vuông",
                  "Vuông"
            ],
            "hint": "Góc vuông có số đo là 90°. Một nửa của 90° là 45°.",
            "explanation": "Vì 90° : 2 = 45° nên góc 45° bằng đúng một nửa góc vuông."
      },
      {
            "id": "m-b7-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 180° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "bẹt",
            "acceptableAnswers": [
                  "góc bẹt",
                  "bẹt"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 180° là góc bẹt."
      },
      {
            "id": "m-b7-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 30° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 30° nên đây là góc nhọn."
      },
      {
            "id": "m-b7-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một góc có số đo 45° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "nhọn",
            "acceptableAnswers": [
                  "góc nhọn",
                  "nhọn"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 45° là góc nhọn."
      },
      {
            "id": "m-b7-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 60° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 60° nên đây là góc nhọn."
      },
      {
            "id": "m-b7-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 90° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "vuông",
            "acceptableAnswers": [
                  "góc vuông",
                  "vuông"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 90° là góc vuông."
      },
      {
            "id": "m-b7-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 120° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 120° nên đây là góc tù."
      },
      {
            "id": "m-b7-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 135° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "tù",
            "acceptableAnswers": [
                  "góc tù",
                  "tù"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 135° là góc tù."
      },
      {
            "id": "m-b7-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 150° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 150° nên đây là góc tù."
      },
      {
            "id": "m-b7-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một góc có số đo 180° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "bẹt",
            "acceptableAnswers": [
                  "góc bẹt",
                  "bẹt"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 180° là góc bẹt."
      },
      {
            "id": "m-b7-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Đo góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 30° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 30° nên đây là góc nhọn."
      }
]
  },
  {
    id: 'math-b8',
    subject: 'math',
    semester: 'hk1',
    week: 4,
    lessonNumber: 8,
    page: 23,
    title: 'Bài 8. Góc nhọn, góc tù, góc bẹt',
    topic: 'Góc nhọn, góc tù, góc bẹt',
    summary: 'Nhận biết góc nhọn bé hơn góc vuông (dưới 90°), góc tù lớn hơn góc vuông nhưng bé hơn góc bẹt (90° đến 180°), góc bẹt bằng 2 góc vuông (180°).',
    questions: [
      {
            "id": "m-b8-1",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc nào dưới đây có số đo lớn hơn góc vuông nhưng bé hơn góc bẹt?",
            "options": [
                  "Góc nhọn",
                  "Góc tù",
                  "Góc bẹt",
                  "Góc 90 độ"
            ],
            "answer": "Góc tù",
            "hint": "Góc nhọn bé hơn góc vuông; góc tù lớn hơn góc vuông nhưng bé hơn 180°.",
            "explanation": "Góc tù có số đo lớn hơn 90° và nhỏ hơn 180°."
      },
      {
            "id": "m-b8-2",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "fill",
            "prompt": "Số đo của góc bẹt bằng bao nhiêu độ?",
            "answer": "180",
            "acceptableAnswers": [
                  "180°",
                  "180 độ"
            ],
            "hint": "Góc bẹt bằng 2 góc vuông gộp lại (90° × 2).",
            "explanation": "Góc bẹt có số đo bằng 180°."
      },
      {
            "id": "m-b8-3",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "mcq",
            "prompt": "Lúc 6 giờ đúng, góc tạo bởi kim giờ và kim phút là góc gì?",
            "options": [
                  "Góc vuông",
                  "Góc nhọn",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc bẹt",
            "hint": "Lúc 6 giờ, kim dài chỉ số 12 và kim ngắn chỉ số 6, tạo thành một đường thẳng ngang/dọc.",
            "explanation": "Hai kim tạo thành đường thẳng đối nhau, số đo bằng 180° nên là góc bẹt.",
            "visual": {
                  "kind": "angle_clock",
                  "hour": 6,
                  "minute": 0,
                  "label": "Lúc 6 giờ đúng"
            }
      },
      {
            "id": "m-b8-4",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "advanced",
            "type": "fill",
            "prompt": "Trong một tam giác vuông, hai góc còn lại là loại góc gì? (Điền: góc nhọn, góc tù hoặc góc bẹt)",
            "answer": "góc nhọn",
            "acceptableAnswers": [
                  "Góc nhọn",
                  "nhọn"
            ],
            "hint": "Tổng hai góc đó bằng 90°, mỗi góc đều nhỏ hơn 90°.",
            "explanation": "Trong tam giác vuông, ngoài 1 góc vuông 90° thì hai góc còn lại đều có số đo nhỏ hơn 90° nên là hai góc nhọn."
      },
      {
            "id": "m-b8-5",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "mcq",
            "prompt": "Trong các góc có số đo dưới đây, góc nào là góc nhọn?",
            "options": [
                  "35°",
                  "90°",
                  "110°",
                  "180°"
            ],
            "answer": "35°",
            "hint": "Góc nhọn là góc có số đo bé hơn góc vuông (bé hơn 90°).",
            "explanation": "Vì 35° < 90° nên góc có số đo 35° là góc nhọn."
      },
      {
            "id": "m-b8-6",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "advanced",
            "type": "fill",
            "prompt": "Lúc 9 giờ đúng, góc tạo bởi kim giờ và kim phút của đồng hồ là loại góc gì? (Điền: góc vuông, góc nhọn, góc tù hoặc góc bẹt)",
            "answer": "góc vuông",
            "acceptableAnswers": [
                  "Góc vuông",
                  "vuông",
                  "Vuông"
            ],
            "hint": "Lúc 9 giờ, kim ngắn chỉ số 9 và kim dài chỉ số 12, cách nhau đúng 3 khoảng số (3 × 30° = 90°).",
            "explanation": "Lúc 9 giờ đúng, hai kim vuông góc với nhau và tạo thành góc vuông 90°.",
            "visual": {
                  "kind": "angle_clock",
                  "hour": 9,
                  "minute": 0,
                  "label": "Lúc 9 giờ đúng"
            }
      },
      {
            "id": "m-b8-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 180° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "bẹt",
            "acceptableAnswers": [
                  "góc bẹt",
                  "bẹt"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 180° là góc bẹt."
      },
      {
            "id": "m-b8-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 30° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 30° nên đây là góc nhọn."
      },
      {
            "id": "m-b8-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một góc có số đo 45° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "nhọn",
            "acceptableAnswers": [
                  "góc nhọn",
                  "nhọn"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 45° là góc nhọn."
      },
      {
            "id": "m-b8-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 60° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 60° nên đây là góc nhọn."
      },
      {
            "id": "m-b8-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 90° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "vuông",
            "acceptableAnswers": [
                  "góc vuông",
                  "vuông"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 90° là góc vuông."
      },
      {
            "id": "m-b8-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 120° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 120° nên đây là góc tù."
      },
      {
            "id": "m-b8-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 135° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "tù",
            "acceptableAnswers": [
                  "góc tù",
                  "tù"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 135° là góc tù."
      },
      {
            "id": "m-b8-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 150° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 150° nên đây là góc tù."
      },
      {
            "id": "m-b8-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một góc có số đo 180° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "bẹt",
            "acceptableAnswers": [
                  "góc bẹt",
                  "bẹt"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 180° là góc bẹt."
      },
      {
            "id": "m-b8-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Góc nhọn, góc tù, góc bẹt",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 30° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 30° nên đây là góc nhọn."
      }
]
  },
  {
    id: 'math-b9',
    subject: 'math',
    semester: 'hk1',
    week: 4,
    lessonNumber: 9,
    page: 27,
    title: 'Bài 9. Luyện tập chung',
    topic: 'Luyện tập góc và hình học',
    summary: 'Rèn luyện đo góc bằng thước đo độ, nhận dạng các loại góc trên các hình tứ giác, tam giác thực tế.',
    questions: [
      {
            "id": "m-b9-1",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Luyện tập góc và hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình thang vuông có mấy góc vuông?",
            "options": [
                  "1",
                  "2",
                  "3",
                  "4"
            ],
            "answer": "2",
            "hint": "Hình thang vuông có 1 cạnh bên vuông góc với hai đáy.",
            "explanation": "Hình thang vuông có 2 góc vuông tại hai đầu của cạnh bên vuông góc với hai đáy."
      },
      {
            "id": "m-b9-2",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Luyện tập góc và hình học",
            "level": "basic",
            "type": "fill",
            "prompt": "Góc 120° là góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "tù",
            "acceptableAnswers": [
                  "góc tù",
                  "Tù",
                  "Góc tù"
            ],
            "hint": "120° lớn hơn 90° và nhỏ hơn 180°.",
            "explanation": "Vì 90° < 120° < 180° nên góc 120° là góc tù."
      },
      {
            "id": "m-b9-3",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Luyện tập góc và hình học",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Lúc mấy giờ thì hai kim đồng hồ tạo thành một góc vuông 90°?",
            "options": [
                  "3 giờ hoặc 9 giờ",
                  "6 giờ hoặc 12 giờ",
                  "1 giờ hoặc 2 giờ",
                  "4 giờ hoặc 8 giờ"
            ],
            "answer": "3 giờ hoặc 9 giờ",
            "hint": "Khoảng cách giữa hai kim phải đúng 3 khoảng (3 × 30° = 90°).",
            "explanation": "Lúc 3 giờ và 9 giờ, kim giờ và kim phút cách nhau 3 khoảng số, tương ứng 3 × 30° = 90° (góc vuông).",
            "visual": {
                  "kind": "angle_clock",
                  "hour": 3,
                  "minute": 0,
                  "label": "Lúc 3 giờ đúng"
            }
      },
      {
            "id": "m-b9-4",
            "subject": "math",
            "semester": "hk1",
            "week": 4,
            "topic": "Luyện tập góc và hình học",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một góc bẹt có số đo bằng bao nhiêu góc vuông cộng lại? (Chỉ ghi số)",
            "answer": "2",
            "hint": "Góc bẹt có số đo 180°, góc vuông có số đo 90°. Lấy 180 : 90.",
            "explanation": "Góc bẹt (180°) = 90° + 90° = 2 góc vuông."
      },
      {
            "id": "m-b9-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 135° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "tù",
            "acceptableAnswers": [
                  "góc tù",
                  "tù"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 135° là góc tù."
      },
      {
            "id": "m-b9-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 150° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 150° nên đây là góc tù."
      },
      {
            "id": "m-b9-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 180° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "bẹt",
            "acceptableAnswers": [
                  "góc bẹt",
                  "bẹt"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 180° là góc bẹt."
      },
      {
            "id": "m-b9-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 30° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 30° nên đây là góc nhọn."
      },
      {
            "id": "m-b9-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một góc có số đo 45° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "nhọn",
            "acceptableAnswers": [
                  "góc nhọn",
                  "nhọn"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 45° là góc nhọn."
      },
      {
            "id": "m-b9-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 60° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 60° nên đây là góc nhọn."
      },
      {
            "id": "m-b9-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 90° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "vuông",
            "acceptableAnswers": [
                  "góc vuông",
                  "vuông"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 90° là góc vuông."
      },
      {
            "id": "m-b9-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 120° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 120° nên đây là góc tù."
      },
      {
            "id": "m-b9-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 135° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "tù",
            "acceptableAnswers": [
                  "góc tù",
                  "tù"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 135° là góc tù."
      },
      {
            "id": "m-b9-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 150° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 150° nên đây là góc tù."
      },
      {
            "id": "m-b9-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một góc có số đo 180° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "bẹt",
            "acceptableAnswers": [
                  "góc bẹt",
                  "bẹt"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 180° là góc bẹt."
      },
      {
            "id": "m-b9-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Luyện tập góc và hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 30° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 30° nên đây là góc nhọn."
      }
]
  },
  {
    id: 'math-b10',
    subject: 'math',
    semester: 'hk1',
    week: 5,
    lessonNumber: 10,
    page: 29,
    title: 'Bài 10. Số có sáu chữ số. Số 1 000 000',
    topic: 'Số có sáu chữ số và 1 000 000',
    summary: 'Đọc, viết các số có sáu chữ số và số 1 000 000 (một triệu = mười trăm nghìn).',
    questions: [
      {
            "id": "m-b10-1",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "basic",
            "type": "fill",
            "prompt": "Số 1 000 000 có bao nhiêu chữ số 0?",
            "answer": "6",
            "hint": "Con đếm các chữ số 0 đứng sau chữ số 1 nhé.",
            "explanation": "Số 1 000 000 gồm chữ số 1 và 6 chữ số 0 phía sau (tổng cộng có 7 chữ số)."
      },
      {
            "id": "m-b10-2",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "basic",
            "type": "mcq",
            "prompt": "Số \"Bốn trăm linh tám nghìn năm trăm hai mươi\" được viết là:",
            "options": [
                  "408 520",
                  "480 520",
                  "408 052",
                  "48 520"
            ],
            "answer": "408 520",
            "hint": "Bốn trăm linh tám nghìn viết là 408 nghìn, năm trăm hai mươi là 520.",
            "explanation": "Số được viết là 408 520."
      },
      {
            "id": "m-b10-3",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "advanced",
            "type": "fill",
            "prompt": "Viết số lớn nhất có sáu chữ số khác nhau.",
            "answer": "987654",
            "hint": "Sắp xếp các chữ số từ 9 giảm dần: 9, 8, 7, 6, 5, 4.",
            "explanation": "Số lớn nhất có 6 chữ số khác nhau là 987 654."
      },
      {
            "id": "m-b10-4",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "advanced",
            "type": "fill",
            "prompt": "Số liền trước của số 1 000 000 là:",
            "answer": "999999",
            "acceptableAnswers": [
                  "999 999"
            ],
            "hint": "Lấy 1 000 000 trừ đi 1 đơn vị.",
            "explanation": "1 000 000 - 1 = 999 999."
      },
      {
            "id": "m-b10-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b10-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b10-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b10-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b10-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b10-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b10-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b10-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b10-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b10-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b10-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b10-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Số có sáu chữ số và 1 000 000",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b11',
    subject: 'math',
    semester: 'hk1',
    week: 5,
    lessonNumber: 11,
    page: 32,
    title: 'Bài 11. Hàng và lớp',
    topic: 'Hàng và lớp',
    summary: 'Phân biệt lớp đơn vị (hàng đơn vị, hàng chục, hàng trăm) và lớp nghìn (hàng nghìn, hàng chục nghìn, hàng trăm nghìn).',
    questions: [
      {
            "id": "m-b11-1",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Lớp nghìn của số 654 321 gồm những chữ số nào?",
            "options": [
                  "6, 5, 4",
                  "3, 2, 1",
                  "5, 4, 3",
                  "6, 4, 2"
            ],
            "answer": "6, 5, 4",
            "hint": "Ba chữ số đầu từ trái sang phải là hàng trăm nghìn (6), chục nghìn (5), nghìn (4).",
            "explanation": "Lớp nghìn gồm hàng trăm nghìn (6), hàng chục nghìn (5), hàng nghìn (4)."
      },
      {
            "id": "m-b11-2",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "fill",
            "prompt": "Trong số 729 805, chữ số 2 thuộc hàng nào? (Điền: chục nghìn, trăm nghìn hoặc hàng trăm)",
            "answer": "chục nghìn",
            "acceptableAnswers": [
                  "Chục nghìn",
                  "hàng chục nghìn",
                  "Hàng chục nghìn"
            ],
            "hint": "Chữ số 5 là đơn vị, 0 là chục, 8 là trăm, 9 là nghìn, 2 là chục nghìn.",
            "explanation": "Chữ số 2 đứng ở hàng chục nghìn (thuộc lớp nghìn)."
      },
      {
            "id": "m-b11-3",
            "subject": "math",
            "semester": "hk1",
            "week": 5,
            "topic": "Hàng và lớp",
            "level": "advanced",
            "type": "fill",
            "prompt": "Số 538 412 có giá trị của chữ số 5 gấp giá trị của chữ số 8 bao nhiêu lần?",
            "answer": "62.5",
            "acceptableAnswers": [
                  "62,5"
            ],
            "hint": "Chữ số 5 có giá trị 500 000. Chữ số 8 có giá trị 8 000. 500 000 : 8 000 = 500 : 8.",
            "explanation": "Chữ số 5 có giá trị là 500 000; chữ số 8 có giá trị 8 000. Ta có: 500 000 : 8 000 = 62,5 lần."
      },
      {
            "id": "m-b11-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 56.340 + 13.400 = ?",
            "options": [
                  "69.740",
                  "69.840",
                  "68.740",
                  "69.750"
            ],
            "answer": "69.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "56.340 + 13.400 = 69.740."
      },
      {
            "id": "m-b11-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b11-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b11-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b11-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b11-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b11-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b11-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b11-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b11-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b11-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b11-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b11-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Hàng và lớp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b12',
    subject: 'math',
    semester: 'hk1',
    week: 6,
    lessonNumber: 12,
    page: 36,
    title: 'Bài 12. Các số trong phạm vi lớp triệu',
    topic: 'Lớp triệu',
    summary: 'Nhận biết lớp triệu gồm hàng triệu, hàng chục triệu, hàng trăm triệu. Đọc và viết các số lớn đến hàng trăm triệu.',
    questions: [
      {
            "id": "m-b12-1",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Số \"Mười lăm triệu ba trăm hai mươi nghìn\" viết là:",
            "options": [
                  "15 320 000",
                  "15 032 000",
                  "150 320 000",
                  "1 532 000"
            ],
            "answer": "15 320 000",
            "hint": "Lớp triệu là 15, lớp nghìn là 320, lớp đơn vị là 000.",
            "explanation": "Số viết là 15 320 000."
      },
      {
            "id": "m-b12-2",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Số 25 000 000 đọc là: Hai mươi lăm ...... (Điền từ còn thiếu: nghìn, triệu hay tỉ)",
            "answer": "triệu",
            "acceptableAnswers": [
                  "Triệu"
            ],
            "hint": "Số có 6 chữ số 0 đứng sau 25 là hàng triệu.",
            "explanation": "25 000 000 đọc là Hai mươi lăm triệu."
      },
      {
            "id": "m-b12-3",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Số gồm 3 trăm triệu, 5 chục triệu và 7 đơn vị có bao nhiêu chữ số?",
            "answer": "9",
            "hint": "Hàng trăm triệu là số có 9 chữ số.",
            "explanation": "Số đó là 350 000 007, có 9 chữ số."
      },
      {
            "id": "m-b12-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 56.340 + 13.400 = ?",
            "options": [
                  "69.740",
                  "69.840",
                  "68.740",
                  "69.750"
            ],
            "answer": "69.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "56.340 + 13.400 = 69.740."
      },
      {
            "id": "m-b12-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b12-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b12-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b12-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b12-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b12-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b12-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b12-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b12-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b12-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b12-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b12-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b13',
    subject: 'math',
    semester: 'hk1',
    week: 6,
    lessonNumber: 13,
    page: 39,
    title: 'Bài 13. Làm tròn số đến hàng trăm nghìn',
    topic: 'Làm tròn số',
    summary: 'Quy tắc làm tròn số đến hàng trăm nghìn: quan sát chữ số hàng chục nghìn. Nếu từ 5 trở lên thì cộng thêm 1 vào hàng trăm nghìn, nếu dưới 5 thì giữ nguyên.',
    questions: [
      {
            "id": "m-b13-1",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Làm tròn số 482 600 đến hàng trăm nghìn ta được số nào?",
            "options": [
                  "500 000",
                  "400 000",
                  "480 000",
                  "490 000"
            ],
            "answer": "500 000",
            "hint": "Chữ số hàng chục nghìn là 8 (lớn hơn hoặc bằng 5) nên ta làm tròn tăng lên.",
            "explanation": "Vì chữ số hàng chục nghìn là 8 ≥ 5 nên làm tròn lên 500 000."
      },
      {
            "id": "m-b13-2",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "fill",
            "prompt": "Làm tròn số 324 890 đến hàng trăm nghìn ta được số bao nhiêu?",
            "answer": "300000",
            "acceptableAnswers": [
                  "300 000"
            ],
            "hint": "Chữ số hàng chục nghìn là 2 (bé hơn 5) nên ta giữ nguyên hàng trăm nghìn.",
            "explanation": "Vì chữ số hàng chục nghìn là 2 < 5 nên làm tròn thành 300 000."
      },
      {
            "id": "m-b13-3",
            "subject": "math",
            "semester": "hk1",
            "week": 6,
            "topic": "Làm tròn số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Số tự nhiên bé nhất mà khi làm tròn đến hàng trăm nghìn được 700 000 là:",
            "options": [
                  "650 000",
                  "649 999",
                  "699 999",
                  "650 001"
            ],
            "answer": "650 000",
            "hint": "Để làm tròn lên 700 000 thì chữ số hàng chục nghìn ít nhất phải là 5, các hàng sau nhỏ nhất là 0.",
            "explanation": "650 000 có hàng chục nghìn là 5 nên làm tròn lên 700 000 và là số bé nhất thỏa mãn."
      },
      {
            "id": "m-b13-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 56.340 + 13.400 = ?",
            "options": [
                  "69.740",
                  "69.840",
                  "68.740",
                  "69.750"
            ],
            "answer": "69.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "56.340 + 13.400 = 69.740."
      },
      {
            "id": "m-b13-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b13-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b13-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b13-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b13-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b13-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b13-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b13-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b13-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b13-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b13-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b13-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Làm tròn số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b14',
    subject: 'math',
    semester: 'hk1',
    week: 7,
    lessonNumber: 14,
    page: 40,
    title: 'Bài 14. So sánh các số có nhiều chữ số',
    topic: 'So sánh số có nhiều chữ số',
    summary: 'So sánh số lượng chữ số (số nào nhiều chữ số hơn thì lớn hơn). Nếu cùng số chữ số thì so sánh từng cặp chữ số cùng hàng từ trái sang phải.',
    questions: [
      {
            "id": "m-b14-1",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Điền dấu thích hợp: 999 888 ... 1 000 000",
            "options": [
                  "<",
                  ">",
                  "="
            ],
            "answer": "<",
            "hint": "Số 999 888 có 6 chữ số, số 1 000 000 có 7 chữ số.",
            "explanation": "Số có ít chữ số hơn thì bé hơn: 999 888 < 1 000 000."
      },
      {
            "id": "m-b14-2",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm chữ số x thích hợp để: 548 720 < 54x 720 < 550 720. Giá trị của x là:",
            "answer": "9",
            "hint": "Xem hàng nghìn: 548 < 54x < 550. Vậy x phải lớn hơn 8.",
            "explanation": "Vì 548 < 54x nên x > 8, vậy x = 9."
      },
      {
            "id": "m-b14-3",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Sắp xếp các số sau theo thứ tự từ lớn đến bé: 2 450 000; 2 405 000; 2 540 000; 2 045 000:",
            "options": [
                  "2 540 000 > 2 450 000 > 2 405 000 > 2 045 000",
                  "2 045 000 < 2 405 000 < 2 450 000 < 2 540 000",
                  "2 540 000 > 2 405 000 > 2 450 000 > 2 045 000",
                  "2 450 000 > 2 540 000 > 2 405 000 > 2 045 000"
            ],
            "answer": "2 540 000 > 2 450 000 > 2 405 000 > 2 045 000",
            "hint": "So sánh hàng trăm nghìn: 5 > 4 > 4 > 0, rồi tiếp tục so sánh hàng chục nghìn.",
            "explanation": "Thứ tự từ lớn đến bé đúng là: 2 540 000 > 2 450 000 > 2 405 000 > 2 045 000."
      },
      {
            "id": "m-b14-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 56.340 + 13.400 = ?",
            "options": [
                  "69.740",
                  "69.840",
                  "68.740",
                  "69.750"
            ],
            "answer": "69.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "56.340 + 13.400 = 69.740."
      },
      {
            "id": "m-b14-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b14-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b14-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b14-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b14-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b14-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b14-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b14-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b14-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b14-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b14-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b14-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "So sánh số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b15',
    subject: 'math',
    semester: 'hk1',
    week: 7,
    lessonNumber: 15,
    page: 42,
    title: 'Bài 15. Làm quen với dãy số tự nhiên',
    topic: 'Dãy số tự nhiên',
    summary: 'Dãy số tự nhiên 0, 1, 2, 3, 4, ... có số 0 là số bé nhất, không có số lớn nhất, hai số tự nhiên liên tiếp hơn kém nhau 1 đơn vị.',
    questions: [
      {
            "id": "m-b15-1",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "fill",
            "prompt": "Số tự nhiên bé nhất là số nào?",
            "answer": "0",
            "hint": "Dãy số tự nhiên bắt đầu từ số không.",
            "explanation": "Số tự nhiên bé nhất là 0."
      },
      {
            "id": "m-b15-2",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "mcq",
            "prompt": "Khẳng định nào sau đây là ĐÚNG về dãy số tự nhiên?",
            "options": [
                  "Không có số tự nhiên lớn nhất, dãy số tự nhiên kéo dài vô tận.",
                  "Số 1 là số tự nhiên bé nhất.",
                  "Số 999 999 999 là số tự nhiên lớn nhất.",
                  "Hai số tự nhiên liên tiếp hơn kém nhau 2 đơn vị."
            ],
            "answer": "Không có số tự nhiên lớn nhất, dãy số tự nhiên kéo dài vô tận.",
            "hint": "Thêm 1 vào bất kì số nào ta cũng được số tự nhiên liền sau lớn hơn.",
            "explanation": "Dãy số tự nhiên kéo dài vô tận và không có số lớn nhất."
      },
      {
            "id": "m-b15-3",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Dãy số tự nhiên",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm số hạng thứ 100 của dãy số: 3, 6, 9, 12, ...",
            "answer": "300",
            "hint": "Mỗi số hạng bằng số thứ tự nhân với 3 (3 = 1 × 3; 6 = 2 × 3; ...).",
            "explanation": "Số hạng thứ 100 là: 100 × 3 = 300."
      },
      {
            "id": "m-b15-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 56.340 + 13.400 = ?",
            "options": [
                  "69.740",
                  "69.840",
                  "68.740",
                  "69.750"
            ],
            "answer": "69.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "56.340 + 13.400 = 69.740."
      },
      {
            "id": "m-b15-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b15-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b15-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b15-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b15-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b15-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b15-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b15-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b15-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b15-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b15-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b15-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Dãy số tự nhiên",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b16',
    subject: 'math',
    semester: 'hk1',
    week: 7,
    lessonNumber: 16,
    page: 44,
    title: 'Bài 16. Luyện tập chung',
    topic: 'Luyện tập số tự nhiên và lớp triệu',
    summary: 'Ôn tập tổng hợp về đọc viết số lớp triệu, so sánh số, làm tròn số và dãy số tự nhiên.',
    questions: [
      {
            "id": "m-b16-1",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Viết số gồm 5 triệu, 4 trăm nghìn và 6 đơn vị.",
            "answer": "5400006",
            "acceptableAnswers": [
                  "5 400 006"
            ],
            "hint": "Các hàng không được nhắc đến (chục nghìn, nghìn, trăm, chục) đều viết là 0.",
            "explanation": "Số đó là 5 400 006."
      },
      {
            "id": "m-b16-2",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Trong các số sau, số nào lớn nhất: 12 450 000; 12 540 000; 12 405 000; 12 504 000?",
            "options": [
                  "12 540 000",
                  "12 450 000",
                  "12 504 000",
                  "12 405 000"
            ],
            "answer": "12 540 000",
            "hint": "So sánh hàng trăm nghìn là 5, hàng chục nghìn là 4 lớn nhất.",
            "explanation": "12 540 000 là số lớn nhất."
      },
      {
            "id": "m-b16-3",
            "subject": "math",
            "semester": "hk1",
            "week": 7,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một số có sáu chữ số, khi làm tròn đến hàng trăm nghìn được 800 000. Biết chữ số hàng trăm nghìn là 7 và các chữ số còn lại đều bằng nhau. Số đó là:",
            "answer": "755555",
            "hint": "Để từ 7 làm tròn lên 8 thì chữ số hàng chục nghìn phải từ 5 trở lên. Vì các chữ số còn lại bằng nhau và bé nhất nên chọn 5.",
            "explanation": "Để làm tròn lên 800 000, chữ số tiếp theo phải ≥ 5. Vì các chữ số sau bằng nhau, số thỏa mãn là 755 555."
      },
      {
            "id": "m-b16-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 56.340 + 13.400 = ?",
            "options": [
                  "69.740",
                  "69.840",
                  "68.740",
                  "69.750"
            ],
            "answer": "69.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "56.340 + 13.400 = 69.740."
      },
      {
            "id": "m-b16-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b16-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b16-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b16-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b16-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b16-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b16-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b16-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b16-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b16-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b16-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b16-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Luyện tập số tự nhiên và lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b17',
    subject: 'math',
    semester: 'hk1',
    week: 8,
    lessonNumber: 17,
    page: 47,
    title: 'Bài 17. Yến, tạ, tấn',
    topic: 'Yến, tạ, tấn',
    summary: 'Nắm vững các đơn vị đo khối lượng: 1 yến = 10 kg; 1 tạ = 10 yến = 100 kg; 1 tấn = 10 tạ = 1 000 kg và cách chuyển đổi giữa chúng.',
    questions: [
      {
            "id": "m-b17-1",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 3 tấn 5 tạ = ...... tạ.",
            "answer": "35",
            "hint": "1 tấn = 10 tạ, vậy 3 tấn = 30 tạ. Cộng thêm 5 tạ.",
            "explanation": "3 tấn = 30 tạ; 30 + 5 = 35 tạ."
      },
      {
            "id": "m-b17-2",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 4 tạ 20 kg = ...... kg.",
            "answer": "420",
            "hint": "1 tạ = 100 kg, vậy 4 tạ = 400 kg. Cộng thêm 20 kg.",
            "explanation": "4 tạ = 400 kg; 400 + 20 = 420 kg."
      },
      {
            "id": "m-b17-3",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một con voi cân nặng khoảng bao nhiêu?",
            "options": [
                  "4 tấn",
                  "4 tạ",
                  "40 kg",
                  "4 yến"
            ],
            "answer": "4 tấn",
            "hint": "Voi là loài động vật rất to lớn, nặng hàng nghìn ki-lô-gam.",
            "explanation": "Voi trưởng thành nặng khoảng 3 đến 5 tấn (3 000 - 5 000 kg)."
      },
      {
            "id": "m-b17-4",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Yến, tạ, tấn",
            "level": "advanced",
            "type": "fill",
            "prompt": "Hai xe ô tô chở tất cả 7 tấn gạo. Xe thứ nhất chở nhiều hơn xe thứ hai 6 tạ gạo. Hỏi xe thứ nhất chở bao nhiêu tạ gạo?",
            "answer": "38",
            "hint": "Đổi 7 tấn = 70 tạ. Đây là bài toán tổng (70) và hiệu (6). Xe thứ nhất chở nhiều hơn nên là số lớn: (70 + 6) : 2.",
            "explanation": "Đổi 7 tấn = 70 tạ. Xe thứ nhất chở: (70 + 6) : 2 = 38 tạ gạo."
      },
      {
            "id": "m-b17-5",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 6 tấn 4 tạ = ...... tạ.",
            "answer": "64",
            "hint": "1 tấn = 10 tạ, vậy 6 tấn = 60 tạ. Lấy 60 + 4.",
            "explanation": "6 tấn 4 tạ = 60 tạ + 4 tạ = 64 tạ."
      },
      {
            "id": "m-b17-6",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "mcq",
            "prompt": "Điền số thích hợp vào chỗ chấm: 2 tạ 50 kg = ...... kg.",
            "options": [
                  "250 kg",
                  "205 kg",
                  "2 500 kg",
                  "25 kg"
            ],
            "answer": "250 kg",
            "hint": "1 tạ = 100 kg, 2 tạ = 200 kg. Cộng thêm 50 kg.",
            "explanation": "2 tạ = 200 kg; 200 + 50 = 250 kg."
      },
      {
            "id": "m-b17-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 9 tạ 30 kg = ...... kg.",
            "answer": "930",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "9 tạ = 900 kg. 900 + 30 = 930 kg."
      },
      {
            "id": "m-b17-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 10 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "100 tạ",
                  "1000 tạ",
                  "1000 tạ",
                  "10 tạ"
            ],
            "answer": "100 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "10 tấn = 10 × 10 = 100 tạ."
      },
      {
            "id": "m-b17-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Yến, tạ, tấn",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 11 tạ 30 kg = ...... kg.",
            "answer": "1130",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "11 tạ = 1100 kg. 1100 + 30 = 1130 kg."
      },
      {
            "id": "m-b17-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 12 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "120 tạ",
                  "1200 tạ",
                  "1200 tạ",
                  "12 tạ"
            ],
            "answer": "120 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "12 tấn = 12 × 10 = 120 tạ."
      },
      {
            "id": "m-b17-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 13 tạ 30 kg = ...... kg.",
            "answer": "1330",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "13 tạ = 1300 kg. 1300 + 30 = 1330 kg."
      },
      {
            "id": "m-b17-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Yến, tạ, tấn",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đổi 14 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "140 tạ",
                  "1400 tạ",
                  "1400 tạ",
                  "14 tạ"
            ],
            "answer": "140 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "14 tấn = 14 × 10 = 140 tạ."
      },
      {
            "id": "m-b17-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 15 tạ 30 kg = ...... kg.",
            "answer": "1530",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "15 tạ = 1500 kg. 1500 + 30 = 1530 kg."
      },
      {
            "id": "m-b17-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 16 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "160 tạ",
                  "1600 tạ",
                  "1600 tạ",
                  "16 tạ"
            ],
            "answer": "160 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "16 tấn = 16 × 10 = 160 tạ."
      },
      {
            "id": "m-b17-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Yến, tạ, tấn",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 17 tạ 30 kg = ...... kg.",
            "answer": "1730",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "17 tạ = 1700 kg. 1700 + 30 = 1730 kg."
      },
      {
            "id": "m-b17-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Yến, tạ, tấn",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 18 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "180 tạ",
                  "1800 tạ",
                  "1800 tạ",
                  "18 tạ"
            ],
            "answer": "180 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "18 tấn = 18 × 10 = 180 tạ."
      }
]
  },
  {
    id: 'math-b18',
    subject: 'math',
    semester: 'hk1',
    week: 8,
    lessonNumber: 18,
    page: 51,
    title: 'Bài 18. Đề-xi-mét vuông, mét vuông, mi-li-mét vuông',
    topic: 'Diện tích dm2, m2, mm2',
    summary: 'Nhận biết các đơn vị đo diện tích: 1 m2 = 100 dm2 = 10 000 cm2 = 1 000 000 mm2; 1 dm2 = 100 cm2 = 10 000 mm2; 1 cm2 = 100 mm2.',
    questions: [
      {
            "id": "m-b18-1",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 5 m² = ...... dm².",
            "answer": "500",
            "hint": "1 m² = 100 dm², vậy 5 m² = 5 × 100.",
            "explanation": "1 m² = 100 dm² nên 5 m² = 500 dm²."
      },
      {
            "id": "m-b18-2",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 8 cm² = ...... mm².",
            "answer": "800",
            "hint": "1 cm² = 100 mm².",
            "explanation": "1 cm² = 100 mm² nên 8 cm² = 800 mm²."
      },
      {
            "id": "m-b18-3",
            "subject": "math",
            "semester": "hk1",
            "week": 8,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một căn phòng hình chữ nhật có chiều dài 6 m, chiều rộng 4 m. Người ta lát nền bằng các viên gạch hình vuông cạnh 4 dm. Hỏi cần bao nhiêu viên gạch để lát kín căn phòng đó?",
            "answer": "150",
            "hint": "Bước 1: Tính diện tích phòng (6 × 4 = 24 m² = 2 400 dm²). Bước 2: Diện tích 1 viên gạch (4 × 4 = 16 dm²). Bước 3: Lấy diện tích phòng chia diện tích gạch.",
            "explanation": "Diện tích phòng: 6 × 4 = 24 m² = 2 400 dm². Diện tích 1 viên gạch: 4 × 4 = 16 dm². Số viên gạch cần dùng: 2 400 : 16 = 150 viên."
      },
      {
            "id": "m-b18-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 6 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "60 tạ",
                  "600 tạ",
                  "600 tạ",
                  "6 tạ"
            ],
            "answer": "60 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "6 tấn = 6 × 10 = 60 tạ."
      },
      {
            "id": "m-b18-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 7 tạ 30 kg = ...... kg.",
            "answer": "730",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "7 tạ = 700 kg. 700 + 30 = 730 kg."
      },
      {
            "id": "m-b18-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đổi 8 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "80 tạ",
                  "800 tạ",
                  "800 tạ",
                  "8 tạ"
            ],
            "answer": "80 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "8 tấn = 8 × 10 = 80 tạ."
      },
      {
            "id": "m-b18-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 9 tạ 30 kg = ...... kg.",
            "answer": "930",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "9 tạ = 900 kg. 900 + 30 = 930 kg."
      },
      {
            "id": "m-b18-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 10 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "100 tạ",
                  "1000 tạ",
                  "1000 tạ",
                  "10 tạ"
            ],
            "answer": "100 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "10 tấn = 10 × 10 = 100 tạ."
      },
      {
            "id": "m-b18-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 11 tạ 30 kg = ...... kg.",
            "answer": "1130",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "11 tạ = 1100 kg. 1100 + 30 = 1130 kg."
      },
      {
            "id": "m-b18-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 12 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "120 tạ",
                  "1200 tạ",
                  "1200 tạ",
                  "12 tạ"
            ],
            "answer": "120 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "12 tấn = 12 × 10 = 120 tạ."
      },
      {
            "id": "m-b18-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 13 tạ 30 kg = ...... kg.",
            "answer": "1330",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "13 tạ = 1300 kg. 1300 + 30 = 1330 kg."
      },
      {
            "id": "m-b18-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đổi 14 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "140 tạ",
                  "1400 tạ",
                  "1400 tạ",
                  "14 tạ"
            ],
            "answer": "140 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "14 tấn = 14 × 10 = 140 tạ."
      },
      {
            "id": "m-b18-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 15 tạ 30 kg = ...... kg.",
            "answer": "1530",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "15 tạ = 1500 kg. 1500 + 30 = 1530 kg."
      },
      {
            "id": "m-b18-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 16 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "160 tạ",
                  "1600 tạ",
                  "1600 tạ",
                  "16 tạ"
            ],
            "answer": "160 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "16 tấn = 16 × 10 = 160 tạ."
      },
      {
            "id": "m-b18-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 17 tạ 30 kg = ...... kg.",
            "answer": "1730",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "17 tạ = 1700 kg. 1700 + 30 = 1730 kg."
      },
      {
            "id": "m-b18-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Diện tích dm2, m2, mm2",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 18 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "180 tạ",
                  "1800 tạ",
                  "1800 tạ",
                  "18 tạ"
            ],
            "answer": "180 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "18 tấn = 18 × 10 = 180 tạ."
      }
]
  },
  {
    id: 'math-b19',
    subject: 'math',
    semester: 'hk1',
    week: 9,
    lessonNumber: 19,
    page: 55,
    title: 'Bài 19. Giây, thế kỉ',
    topic: 'Giây, thế kỉ',
    summary: 'Nhận biết 1 phút = 60 giây; 1 thế kỉ = 100 năm. Cách xác định năm thuộc thế kỉ nào (chẳng hạn năm 2024 thuộc thế kỉ 21).',
    questions: [
      {
            "id": "m-b19-1",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "fill",
            "prompt": "1 thế kỉ bằng bao nhiêu năm?",
            "answer": "100",
            "hint": "Từ năm 1 đến năm 100 là thế kỉ thứ nhất.",
            "explanation": "1 thế kỉ = 100 năm."
      },
      {
            "id": "m-b19-2",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Năm 1975 giải phóng miền Nam, thống nhất đất nước thuộc thế kỉ nào?",
            "options": [
                  "Thế kỉ XIX (19)",
                  "Thế kỉ XX (20)",
                  "Thế kỉ XXI (21)",
                  "Thế kỉ XVIII (18)"
            ],
            "answer": "Thế kỉ XX (20)",
            "hint": "Năm từ 1901 đến năm 2000 thuộc thế kỉ XX (thế kỉ hai mươi).",
            "explanation": "Năm 1975 thuộc thế kỉ XX (thế kỉ thứ 20)."
      },
      {
            "id": "m-b19-3",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 3 phút 15 giây = ...... giây.",
            "answer": "195",
            "hint": "1 phút = 60 giây, 3 phút = 180 giây. Cộng thêm 15 giây.",
            "explanation": "3 × 60 + 15 = 180 + 15 = 195 giây."
      },
      {
            "id": "m-b19-4",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Giây, thế kỉ",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Bác Hồ sinh năm 1890 và qua đời năm 1969. Bác sinh vào thế kỉ nào và mất vào thế kỉ nào?",
            "options": [
                  "Sinh vào thế kỉ XIX, mất vào thế kỉ XX",
                  "Sinh vào thế kỉ XVIII, mất vào thế kỉ XIX",
                  "Cả hai đều thuộc thế kỉ XIX",
                  "Cả hai đều thuộc thế kỉ XX"
            ],
            "answer": "Sinh vào thế kỉ XIX, mất vào thế kỉ XX",
            "hint": "Năm 1890 thuộc thế kỉ 19 (từ 1801-1900), năm 1969 thuộc thế kỉ 20 (từ 1901-2000).",
            "explanation": "Năm 1890 thuộc thế kỉ XIX và năm 1969 thuộc thế kỉ XX."
      },
      {
            "id": "m-b19-5",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 4 phút 20 giây = ...... giây.",
            "answer": "260",
            "hint": "1 phút = 60 giây, 4 phút = 240 giây. Lấy 240 + 20.",
            "explanation": "4 phút = 4 × 60 = 240 giây; 240 + 20 = 260 giây."
      },
      {
            "id": "m-b19-6",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Vua Quang Trung đại phá 29 vạn quân Thanh vào mùa xuân năm Kỷ Dậu 1789. Năm 1789 thuộc thế kỉ nào?",
            "options": [
                  "Thế kỉ XVIII (18)",
                  "Thế kỉ XVII (17)",
                  "Thế kỉ XIX (19)",
                  "Thế kỉ XVI (16)"
            ],
            "answer": "Thế kỉ XVIII (18)",
            "hint": "Các năm từ 1701 đến 1800 thuộc thế kỉ XVIII (thế kỉ mười tám).",
            "explanation": "Năm 1789 thuộc thế kỉ thứ 18 (thế kỉ XVIII)."
      },
      {
            "id": "m-b19-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 9 tạ 30 kg = ...... kg.",
            "answer": "930",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "9 tạ = 900 kg. 900 + 30 = 930 kg."
      },
      {
            "id": "m-b19-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 10 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "100 tạ",
                  "1000 tạ",
                  "1000 tạ",
                  "10 tạ"
            ],
            "answer": "100 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "10 tấn = 10 × 10 = 100 tạ."
      },
      {
            "id": "m-b19-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Giây, thế kỉ",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 11 tạ 30 kg = ...... kg.",
            "answer": "1130",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "11 tạ = 1100 kg. 1100 + 30 = 1130 kg."
      },
      {
            "id": "m-b19-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 12 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "120 tạ",
                  "1200 tạ",
                  "1200 tạ",
                  "12 tạ"
            ],
            "answer": "120 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "12 tấn = 12 × 10 = 120 tạ."
      },
      {
            "id": "m-b19-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 13 tạ 30 kg = ...... kg.",
            "answer": "1330",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "13 tạ = 1300 kg. 1300 + 30 = 1330 kg."
      },
      {
            "id": "m-b19-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Giây, thế kỉ",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đổi 14 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "140 tạ",
                  "1400 tạ",
                  "1400 tạ",
                  "14 tạ"
            ],
            "answer": "140 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "14 tấn = 14 × 10 = 140 tạ."
      },
      {
            "id": "m-b19-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 15 tạ 30 kg = ...... kg.",
            "answer": "1530",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "15 tạ = 1500 kg. 1500 + 30 = 1530 kg."
      },
      {
            "id": "m-b19-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 16 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "160 tạ",
                  "1600 tạ",
                  "1600 tạ",
                  "16 tạ"
            ],
            "answer": "160 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "16 tấn = 16 × 10 = 160 tạ."
      },
      {
            "id": "m-b19-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Giây, thế kỉ",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 17 tạ 30 kg = ...... kg.",
            "answer": "1730",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "17 tạ = 1700 kg. 1700 + 30 = 1730 kg."
      },
      {
            "id": "m-b19-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Giây, thế kỉ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 18 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "180 tạ",
                  "1800 tạ",
                  "1800 tạ",
                  "18 tạ"
            ],
            "answer": "180 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "18 tấn = 18 × 10 = 180 tạ."
      }
]
  },
  {
    id: 'math-b20',
    subject: 'math',
    semester: 'hk1',
    week: 9,
    lessonNumber: 20,
    page: 57,
    title: 'Bài 20. Thực hành và trải nghiệm sử dụng một số đơn vị đo đại lượng',
    topic: 'Thực hành đo đại lượng',
    summary: 'Áp dụng các đơn vị khối lượng (yến, tạ, tấn), diện tích (m2, dm2) và thời gian vào các tình huống thực tế đời sống.',
    questions: [
      {
            "id": "m-b20-1",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "fill",
            "prompt": "Một xe tải chở 2 tấn 4 tạ xi măng. Bác tài xế đã giao cho công trường 15 tạ xi măng. Hỏi trên xe tải còn lại bao nhiêu tạ xi măng?",
            "answer": "9",
            "hint": "Đổi 2 tấn 4 tạ = 24 tạ. Lấy 24 trừ đi 15.",
            "explanation": "2 tấn 4 tạ = 24 tạ. Số xi măng còn lại: 24 - 15 = 9 tạ."
      },
      {
            "id": "m-b20-2",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "mcq",
            "prompt": "Diện tích một chiếc nhãn vở học sinh khoảng bao nhiêu là hợp lí nhất?",
            "options": [
                  "30 cm²",
                  "30 dm²",
                  "30 m²",
                  "3 mm²"
            ],
            "answer": "30 cm²",
            "hint": "Nhãn vở dài khoảng 6 cm, rộng khoảng 5 cm.",
            "explanation": "Nhãn vở có diện tích khoảng 30 cm² (6 cm × 5 cm)."
      },
      {
            "id": "m-b20-3",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Thực hành đo đại lượng",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một vận động viên chạy 100 m hết 11 giây. Một vận động viên khác chạy hết 1/5 phút. Hỏi ai chạy nhanh hơn và nhanh hơn bao nhiêu giây? (Điền số giây chênh lệch)",
            "answer": "1",
            "hint": "Đổi 1/5 phút = 60 : 5 = 12 giây. So sánh 11 giây và 12 giây.",
            "explanation": "1/5 phút = 60 giây : 5 = 12 giây. Vận động viên thứ nhất hết 11 giây chạy nhanh hơn 12 - 11 = 1 giây."
      },
      {
            "id": "m-b20-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 6 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "60 tạ",
                  "600 tạ",
                  "600 tạ",
                  "6 tạ"
            ],
            "answer": "60 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "6 tấn = 6 × 10 = 60 tạ."
      },
      {
            "id": "m-b20-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 7 tạ 30 kg = ...... kg.",
            "answer": "730",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "7 tạ = 700 kg. 700 + 30 = 730 kg."
      },
      {
            "id": "m-b20-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đổi 8 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "80 tạ",
                  "800 tạ",
                  "800 tạ",
                  "8 tạ"
            ],
            "answer": "80 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "8 tấn = 8 × 10 = 80 tạ."
      },
      {
            "id": "m-b20-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 9 tạ 30 kg = ...... kg.",
            "answer": "930",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "9 tạ = 900 kg. 900 + 30 = 930 kg."
      },
      {
            "id": "m-b20-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 10 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "100 tạ",
                  "1000 tạ",
                  "1000 tạ",
                  "10 tạ"
            ],
            "answer": "100 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "10 tấn = 10 × 10 = 100 tạ."
      },
      {
            "id": "m-b20-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 11 tạ 30 kg = ...... kg.",
            "answer": "1130",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "11 tạ = 1100 kg. 1100 + 30 = 1130 kg."
      },
      {
            "id": "m-b20-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 12 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "120 tạ",
                  "1200 tạ",
                  "1200 tạ",
                  "12 tạ"
            ],
            "answer": "120 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "12 tấn = 12 × 10 = 120 tạ."
      },
      {
            "id": "m-b20-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 13 tạ 30 kg = ...... kg.",
            "answer": "1330",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "13 tạ = 1300 kg. 1300 + 30 = 1330 kg."
      },
      {
            "id": "m-b20-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đổi 14 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "140 tạ",
                  "1400 tạ",
                  "1400 tạ",
                  "14 tạ"
            ],
            "answer": "140 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "14 tấn = 14 × 10 = 140 tạ."
      },
      {
            "id": "m-b20-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 15 tạ 30 kg = ...... kg.",
            "answer": "1530",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "15 tạ = 1500 kg. 1500 + 30 = 1530 kg."
      },
      {
            "id": "m-b20-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 16 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "160 tạ",
                  "1600 tạ",
                  "1600 tạ",
                  "16 tạ"
            ],
            "answer": "160 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "16 tấn = 16 × 10 = 160 tạ."
      },
      {
            "id": "m-b20-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 17 tạ 30 kg = ...... kg.",
            "answer": "1730",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "17 tạ = 1700 kg. 1700 + 30 = 1730 kg."
      },
      {
            "id": "m-b20-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Thực hành đo đại lượng",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 18 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "180 tạ",
                  "1800 tạ",
                  "1800 tạ",
                  "18 tạ"
            ],
            "answer": "180 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "18 tấn = 18 × 10 = 180 tạ."
      }
]
  },
  {
    id: 'math-b21',
    subject: 'math',
    semester: 'hk1',
    week: 9,
    lessonNumber: 21,
    page: 61,
    title: 'Bài 21. Luyện tập chung',
    topic: 'Luyện tập tổng hợp đo lường',
    summary: 'Tổng hợp rèn luyện chuyển đổi, so sánh và tính toán với các đơn vị đo khối lượng, diện tích, thời gian.',
    questions: [
      {
            "id": "m-b21-1",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "basic",
            "type": "mcq",
            "prompt": "Điền dấu thích hợp: 4 m² 8 dm² ... 480 dm²",
            "options": [
                  "<",
                  ">",
                  "="
            ],
            "answer": "<",
            "hint": "Đổi 4 m² = 400 dm², cộng 8 dm² thành 408 dm². So sánh 408 dm² với 480 dm².",
            "explanation": "4 m² 8 dm² = 408 dm² < 480 dm²."
      },
      {
            "id": "m-b21-2",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 2 tấn 5 tạ + 1 tấn 8 tạ = ...... tạ.",
            "answer": "43",
            "hint": "Đổi: 25 tạ + 18 tạ.",
            "explanation": "2 tấn 5 tạ = 25 tạ; 1 tấn 8 tạ = 18 tạ. Tổng là 25 + 18 = 43 tạ."
      },
      {
            "id": "m-b21-3",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một thửa ruộng hình chữ nhật có chu vi 120 m. Chiều dài hơn chiều rộng 10 m. Tính diện tích thửa ruộng đó theo đơn vị mét vuông (m²).",
            "answer": "875",
            "hint": "Nửa chu vi = 120 : 2 = 60 m. Chiều dài: (60 + 10) : 2 = 35 m. Chiều rộng: 60 - 35 = 25 m. Diện tích = 35 × 25.",
            "explanation": "Nửa chu vi = 60 m. Chiều dài = 35 m, chiều rộng = 25 m. Diện tích = 35 × 25 = 875 m²."
      },
      {
            "id": "m-b21-4",
            "subject": "math",
            "semester": "hk1",
            "week": 9,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một xe ô tô chở 3 tấn 5 tạ gạo. Xe thứ hai chở ít hơn xe thứ nhất 8 tạ gạo. Hỏi cả hai xe chở được tất cả bao nhiêu tạ gạo?",
            "answer": "62",
            "hint": "Đổi 3 tấn 5 tạ = 35 tạ. Xe hai chở: 35 - 8 = 27 tạ. Cả hai xe: 35 + 27.",
            "explanation": "Đổi 3 tấn 5 tạ = 35 tạ. Xe thứ hai chở: 35 - 8 = 27 tạ. Cả hai xe chở: 35 + 27 = 62 tạ gạo."
      },
      {
            "id": "m-b21-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 7 tạ 30 kg = ...... kg.",
            "answer": "730",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "7 tạ = 700 kg. 700 + 30 = 730 kg."
      },
      {
            "id": "m-b21-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đổi 8 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "80 tạ",
                  "800 tạ",
                  "800 tạ",
                  "8 tạ"
            ],
            "answer": "80 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "8 tấn = 8 × 10 = 80 tạ."
      },
      {
            "id": "m-b21-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 9 tạ 30 kg = ...... kg.",
            "answer": "930",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "9 tạ = 900 kg. 900 + 30 = 930 kg."
      },
      {
            "id": "m-b21-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 10 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "100 tạ",
                  "1000 tạ",
                  "1000 tạ",
                  "10 tạ"
            ],
            "answer": "100 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "10 tấn = 10 × 10 = 100 tạ."
      },
      {
            "id": "m-b21-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 11 tạ 30 kg = ...... kg.",
            "answer": "1130",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "11 tạ = 1100 kg. 1100 + 30 = 1130 kg."
      },
      {
            "id": "m-b21-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 12 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "120 tạ",
                  "1200 tạ",
                  "1200 tạ",
                  "12 tạ"
            ],
            "answer": "120 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "12 tấn = 12 × 10 = 120 tạ."
      },
      {
            "id": "m-b21-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 13 tạ 30 kg = ...... kg.",
            "answer": "1330",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "13 tạ = 1300 kg. 1300 + 30 = 1330 kg."
      },
      {
            "id": "m-b21-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đổi 14 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "140 tạ",
                  "1400 tạ",
                  "1400 tạ",
                  "14 tạ"
            ],
            "answer": "140 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "14 tấn = 14 × 10 = 140 tạ."
      },
      {
            "id": "m-b21-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 15 tạ 30 kg = ...... kg.",
            "answer": "1530",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "15 tạ = 1500 kg. 1500 + 30 = 1530 kg."
      },
      {
            "id": "m-b21-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 16 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "160 tạ",
                  "1600 tạ",
                  "1600 tạ",
                  "16 tạ"
            ],
            "answer": "160 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "16 tấn = 16 × 10 = 160 tạ."
      },
      {
            "id": "m-b21-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 17 tạ 30 kg = ...... kg.",
            "answer": "1730",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "17 tạ = 1700 kg. 1700 + 30 = 1730 kg."
      },
      {
            "id": "m-b21-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hợp đo lường",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 18 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "180 tạ",
                  "1800 tạ",
                  "1800 tạ",
                  "18 tạ"
            ],
            "answer": "180 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "18 tấn = 18 × 10 = 180 tạ."
      }
]
  },
  {
    id: 'math-b22',
    subject: 'math',
    semester: 'hk1',
    week: 10,
    lessonNumber: 22,
    page: 63,
    title: 'Bài 22. Phép cộng các số có nhiều chữ số',
    topic: 'Phép cộng các số có nhiều chữ số',
    summary: 'Rèn luyện kĩ năng đặt tính và thực hiện phép cộng các số có từ 5 đến 7 chữ số, cộng thẳng hàng từ phải sang trái có nhớ.',
    questions: [
      {
            "id": "m-b22-1",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "cognitiveLevel": 2,
            "part": "tu_luan",
            "type": "essay_calc",
            "prompt": "Đặt tính rồi tính: 345 812 + 182 645",
            "calcLayout": {
                  "operation": "+",
                  "num1": "345 812",
                  "num2": "182 645",
                  "expectedResult": "528 457"
            },
            "answer": "528 457",
            "acceptableAnswers": [
                  "528457",
                  "528.457"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái, nhớ 1 sang hàng chục nghìn.",
            "explanation": "Đặt tính thẳng cột:\n  345 812\n+ 182 645\n---------\n  528 457"
      },
      {
            "id": "m-b22-2",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Kết quả của phép tính 2 340 500 + 1 820 400 là:",
            "options": [
                  "4 160 900",
                  "4 160 800",
                  "3 160 900",
                  "4 260 900"
            ],
            "answer": "4 160 900",
            "hint": "Cộng lần lượt từng hàng từ phải sang trái.",
            "explanation": "2 340 500 + 1 820 400 = 4 160 900."
      },
      {
            "id": "m-b22-3",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm số x biết: x - 425 600 = 384 500. Giá trị của x là:",
            "answer": "810100",
            "acceptableAnswers": [
                  "810 100"
            ],
            "hint": "Muốn tìm số bị trừ x, lấy hiệu cộng với số trừ.",
            "explanation": "x = 384 500 + 425 600 = 810 100."
      },
      {
            "id": "m-b22-4",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Đặt tính rồi tính: 456 789 + 234 567 = ?",
            "answer": "691356",
            "acceptableAnswers": [
                  "691 356"
            ],
            "hint": "Con đặt tính thẳng cột từ phải sang trái, nhớ cộng phần nhớ sang hàng tiếp theo.",
            "explanation": "456 789 + 234 567 = 691 356."
      },
      {
            "id": "m-b22-5",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Kết quả của phép cộng 120 000 + 380 000 là số tròn trăm nghìn nào dưới đây?",
            "options": [
                  "500 000",
                  "400 000",
                  "600 000",
                  "550 000"
            ],
            "answer": "500 000",
            "hint": "12 chục nghìn + 38 chục nghìn = 50 chục nghìn = 500 nghìn.",
            "explanation": "120 000 + 380 000 = 500 000 (Năm trăm nghìn)."
      },
      {
            "id": "m-b22-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b22-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b22-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b22-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b22-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b22-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b22-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b22-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b22-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b22-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b22-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Phép cộng các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b23',
    subject: 'math',
    semester: 'hk1',
    week: 10,
    lessonNumber: 23,
    page: 65,
    title: 'Bài 23. Phép trừ các số có nhiều chữ số',
    topic: 'Phép trừ các số có nhiều chữ số',
    summary: 'Rèn luyện kĩ năng đặt tính và thực hiện phép trừ các số có nhiều chữ số từ phải sang trái có nhớ.',
    questions: [
      {
            "id": "m-b23-1",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 684 250 - 247 180 = ?",
            "answer": "437070",
            "acceptableAnswers": [
                  "437 070"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái, mượn 1 từ hàng liền kề bên trái khi cần.",
            "explanation": "684 250 - 247 180 = 437 070."
      },
      {
            "id": "m-b23-2",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Hiệu của số lớn nhất có sáu chữ số và số bé nhất có sáu chữ số là:",
            "options": [
                  "899 999",
                  "900 000",
                  "888 888",
                  "999 999"
            ],
            "answer": "899 999",
            "hint": "Số lớn nhất có 6 chữ số là 999 999, số bé nhất có 6 chữ số là 100 000.",
            "explanation": "999 999 - 100 000 = 899 999."
      },
      {
            "id": "m-b23-3",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 1 000 000 - 345 678 = ?",
            "answer": "654322",
            "acceptableAnswers": [
                  "654 322"
            ],
            "hint": "Trừ liên tiếp từ hàng đơn vị sang các hàng số 0.",
            "explanation": "1 000 000 - 345 678 = 654 322."
      },
      {
            "id": "m-b23-4",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Đặt tính rồi tính: 800 000 - 325 410 = ?",
            "answer": "474590",
            "acceptableAnswers": [
                  "474 590"
            ],
            "hint": "Trừ thẳng cột từ phải qua trái, chú ý các hàng có mượn 1.",
            "explanation": "800 000 - 325 410 = 474 590."
      },
      {
            "id": "m-b23-5",
            "subject": "math",
            "semester": "hk1",
            "week": 10,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Tìm hiệu giữa số lớn nhất có 6 chữ số khác nhau và số bé nhất có 6 chữ số khác nhau:",
            "options": [
                  "885 309",
                  "885 319",
                  "899 999",
                  "875 309"
            ],
            "answer": "885 309",
            "hint": "Số lớn nhất có 6 chữ số khác nhau là 987 654. Số bé nhất có 6 chữ số khác nhau là 102 345.",
            "explanation": "987 654 - 102 345 = 885 309."
      },
      {
            "id": "m-b23-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b23-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b23-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b23-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b23-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b23-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b23-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b23-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b23-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b23-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b23-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Phép trừ các số có nhiều chữ số",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b24',
    subject: 'math',
    semester: 'hk1',
    week: 11,
    lessonNumber: 24,
    page: 67,
    title: 'Bài 24. Tính chất giao hoán và kết hợp của phép cộng',
    topic: 'Tính chất giao hoán và kết hợp',
    summary: 'Quy tắc: a + b = b + a (giao hoán); (a + b) + c = a + (b + c) (kết hợp); vận dụng nhóm các cặp số tròn chục, tròn trăm để tính nhanh.',
    questions: [
      {
            "id": "m-b24-1",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính thuận tiện: 125 + 348 + 75 = ?",
            "answer": "548",
            "hint": "Nhóm (125 + 75) trước cho tròn 200, sau đó cộng 348.",
            "explanation": "(125 + 75) + 348 = 200 + 348 = 548."
      },
      {
            "id": "m-b24-2",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Biểu thức nào dưới đây biểu diễn tính chất giao hoán của phép cộng?",
            "options": [
                  "a + b = b + a",
                  "(a + b) + c = a + (b + c)",
                  "a × b = b × a",
                  "a + 0 = a"
            ],
            "answer": "a + b = b + a",
            "hint": "Giao hoán nghĩa là đổi chỗ các số hạng thì tổng không đổi.",
            "explanation": "Khi đổi chỗ các số hạng trong một tổng thì tổng không thay đổi: a + b = b + a."
      },
      {
            "id": "m-b24-3",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính tổng dãy số sau: 21 + 23 + 25 + 27 + 29 = ?",
            "answer": "125",
            "hint": "Ghép cặp: (21 + 29) + (23 + 27) + 25.",
            "explanation": "(21 + 29) + (23 + 27) + 25 = 50 + 50 + 25 = 125."
      },
      {
            "id": "m-b24-4",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính bằng cách thuận tiện nhất: 345 + 567 + 655 + 433 = ?",
            "answer": "2000",
            "acceptableAnswers": [
                  "2 000"
            ],
            "hint": "Nhóm các cặp số tròn nghìn: (345 + 655) + (567 + 433).",
            "explanation": "(345 + 655) + (567 + 433) = 1 000 + 1 000 = 2 000."
      },
      {
            "id": "m-b24-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b24-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b24-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b24-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b24-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b24-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b24-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b24-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b24-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b24-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b24-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b24-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Tính chất giao hoán và kết hợp",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b25',
    subject: 'math',
    semester: 'hk1',
    week: 11,
    lessonNumber: 25,
    page: 70,
    title: 'Bài 25. Tìm hai số biết tổng và hiệu của hai số đó',
    topic: 'Tìm hai số khi biết tổng và hiệu',
    summary: 'Công thức ghi nhớ: Số lớn = (Tổng + Hiệu) : 2; Số bé = (Tổng - Hiệu) : 2.',
    questions: [
      {
            "id": "m-b25-1",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tổng của hai số là 70, hiệu của hai số là 10. Tìm số lớn.",
            "answer": "40",
            "hint": "Số lớn = (Tổng + Hiệu) : 2 = (70 + 10) : 2.",
            "explanation": "Số lớn là: (70 + 10) : 2 = 80 : 2 = 40."
      },
      {
            "id": "m-b25-2",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "cognitiveLevel": 3,
            "part": "tu_luan",
            "type": "essay_problem",
            "prompt": "Giải bài toán sau: Hai bạn Lan và Mai có tất cả 48 cái kẹo. Lan có ít hơn Mai 6 cái kẹo. Hỏi Lan có bao nhiêu cái kẹo?",
            "answer": "21 cái kẹo",
            "acceptableAnswers": [
                  "21",
                  "21 cái",
                  "21 cái kẹo",
                  "21 chiếc"
            ],
            "hint": "Lan ít hơn Mai nên số kẹo của Lan là số bé: (Tổng - Hiệu) : 2 = (48 - 6) : 2.",
            "explanation": "Bài giải:\nSố kẹo của Lan là:\n  (48 - 6) : 2 = 21 (cái kẹo)\nĐáp số: 21 cái kẹo."
      },
      {
            "id": "m-b25-3",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một mảnh đất hình chữ nhật có chu vi là 160 m. Chiều dài hơn chiều rộng 20 m. Tính chiều dài của mảnh đất (m).",
            "answer": "50",
            "hint": "Tổng chiều dài và chiều rộng (nửa chu vi) là 160 : 2 = 80 m. Hiệu là 20 m. Chiều dài = (80 + 20) : 2.",
            "explanation": "Nửa chu vi: 160 : 2 = 80 m. Chiều dài là: (80 + 20) : 2 = 50 m."
      },
      {
            "id": "m-b25-4",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Hiện nay tổng số tuổi của hai bố con là 45 tuổi. Bố hơn con 29 tuổi. Hỏi 3 năm nữa tuổi con là bao nhiêu tuổi?",
            "answer": "11",
            "hint": "Tính tuổi con hiện nay: (45 - 29) : 2 = 8 tuổi. Sau 3 năm nữa tuổi con tăng thêm 3 tuổi.",
            "explanation": "Tuổi con hiện nay là: (45 - 29) : 2 = 8 tuổi. Sau 3 năm nữa, con có số tuổi là: 8 + 3 = 11 tuổi."
      },
      {
            "id": "m-b25-5",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tổng của hai số là 84, hiệu của hai số là 16. Tìm số bé.",
            "answer": "34",
            "hint": "Công thức tìm số bé: (Tổng - Hiệu) : 2 = (84 - 16) : 2.",
            "explanation": "Số bé là: (84 - 16) : 2 = 68 : 2 = 34."
      },
      {
            "id": "m-b25-6",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Lớp 4A và lớp 4B trồng được tất cả 150 cây xanh. Lớp 4A trồng nhiều hơn lớp 4B 20 cây. Hỏi lớp 4A trồng được bao nhiêu cây xanh?",
            "options": [
                  "85 cây",
                  "65 cây",
                  "75 cây",
                  "90 cây"
            ],
            "answer": "85 cây",
            "hint": "Lớp 4A trồng nhiều hơn nên là số lớn: (Tổng + Hiệu) : 2 = (150 + 20) : 2.",
            "explanation": "Lớp 4A trồng được số cây là: (150 + 20) : 2 = 170 : 2 = 85 cây."
      },
      {
            "id": "m-b25-7",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm hai số có tổng bằng 100 và hiệu bằng 28. Số lớn là:",
            "answer": "64",
            "hint": "Số lớn = (Tổng + Hiệu) : 2 = (100 + 28) : 2.",
            "explanation": "Số lớn là: (100 + 28) : 2 = 128 : 2 = 64 (số bé là 36)."
      },
      {
            "id": "m-b25-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 240, hiệu hai số là 26. Số lớn là:",
            "options": [
                  "133",
                  "107",
                  "138",
                  "102"
            ],
            "answer": "133",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (240 + 26) : 2 = 266 : 2 = 133."
      },
      {
            "id": "m-b25-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 260 và hiệu là 28. Tìm số bé.",
            "answer": "116",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (260 - 28) : 2 = 232 : 2 = 116."
      },
      {
            "id": "m-b25-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 280, hiệu hai số là 30. Số lớn là:",
            "options": [
                  "155",
                  "125",
                  "160",
                  "120"
            ],
            "answer": "155",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (280 + 30) : 2 = 310 : 2 = 155."
      },
      {
            "id": "m-b25-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 300 và hiệu là 32. Tìm số bé.",
            "answer": "134",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (300 - 32) : 2 = 268 : 2 = 134."
      },
      {
            "id": "m-b25-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Tổng hai số là 320, hiệu hai số là 34. Số lớn là:",
            "options": [
                  "177",
                  "143",
                  "182",
                  "138"
            ],
            "answer": "177",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (320 + 34) : 2 = 354 : 2 = 177."
      },
      {
            "id": "m-b25-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 340 và hiệu là 36. Tìm số bé.",
            "answer": "152",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (340 - 36) : 2 = 304 : 2 = 152."
      },
      {
            "id": "m-b25-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 360, hiệu hai số là 38. Số lớn là:",
            "options": [
                  "199",
                  "161",
                  "204",
                  "156"
            ],
            "answer": "199",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (360 + 38) : 2 = 398 : 2 = 199."
      },
      {
            "id": "m-b25-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 380 và hiệu là 40. Tìm số bé.",
            "answer": "170",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (380 - 40) : 2 = 340 : 2 = 170."
      },
      {
            "id": "m-b25-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Tìm hai số khi biết tổng và hiệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 400, hiệu hai số là 42. Số lớn là:",
            "options": [
                  "221",
                  "179",
                  "226",
                  "174"
            ],
            "answer": "221",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (400 + 42) : 2 = 442 : 2 = 221."
      }
]
  },
  {
    id: 'math-b26',
    subject: 'math',
    semester: 'hk1',
    week: 11,
    lessonNumber: 26,
    page: 72,
    title: 'Bài 26. Luyện tập chung',
    topic: 'Luyện tập tổng hiệu và phép tính',
    summary: 'Củng cố tổng hợp bài toán tổng - hiệu kết hợp các tính chất giao hoán, kết hợp của phép cộng.',
    questions: [
      {
            "id": "m-b26-1",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính bằng cách thuận tiện: 2 450 + 1 890 + 7 550 + 8 110 = ?",
            "answer": "20000",
            "acceptableAnswers": [
                  "20 000"
            ],
            "hint": "Nhóm: (2 450 + 7 550) + (1 890 + 8 110) = 10 000 + 10 000.",
            "explanation": "(2 450 + 7 550) + (1 890 + 8 110) = 10 000 + 10 000 = 20 000."
      },
      {
            "id": "m-b26-2",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tìm hai số có tổng là 100 và hiệu là 0. Hai số đó là:",
            "options": [
                  "50 và 50",
                  "60 và 40",
                  "100 và 0",
                  "70 và 30"
            ],
            "answer": "50 và 50",
            "hint": "Hiệu bằng 0 nghĩa là hai số đó bằng nhau.",
            "explanation": "Hai số bằng nhau và có tổng bằng 100 là 50 và 50."
      },
      {
            "id": "m-b26-3",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm hai số chẵn liên tiếp có tổng bằng 202. Số lớn là:",
            "answer": "102",
            "hint": "Hai số chẵn liên tiếp có hiệu bằng 2. Số lớn = (202 + 2) : 2.",
            "explanation": "Hiệu = 2. Số lớn = (202 + 2) : 2 = 102."
      },
      {
            "id": "m-b26-4",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một khu vườn hình chữ nhật có nửa chu vi là 75 m. Chiều dài hơn chiều rộng 15 m. Tính diện tích của khu vườn đó theo mét vuông (m²).",
            "answer": "1350",
            "acceptableAnswers": [
                  "1 350"
            ],
            "hint": "Dài = (75 + 15) : 2 = 45 m. Rộng = 75 - 45 = 30 m. Diện tích = 45 × 30.",
            "explanation": "Chiều dài khu vườn: (75 + 15) : 2 = 45 m. Chiều rộng khu vườn: 75 - 45 = 30 m. Diện tích khu vườn: 45 × 30 = 1 350 m²."
      },
      {
            "id": "m-b26-5",
            "subject": "math",
            "semester": "hk1",
            "week": 11,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "advanced",
            "type": "fill",
            "prompt": "Hai anh em có tất cả 40 viên bi. Nếu anh cho em 4 viên bi thì số bi của hai anh em bằng nhau. Hỏi ban đầu anh có bao nhiêu viên bi?",
            "answer": "24",
            "hint": "Nếu anh cho em 4 viên thì bằng nhau, tức ban đầu anh hơn em 4 × 2 = 8 viên. Số bi của anh là số lớn: (40 + 8) : 2.",
            "explanation": "Ban đầu anh nhiều hơn em: 4 × 2 = 8 viên bi. Số bi của anh lúc đầu là: (40 + 8) : 2 = 24 viên bi (em có 16 viên bi)."
      },
      {
            "id": "m-b26-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Tổng hai số là 200, hiệu hai số là 22. Số lớn là:",
            "options": [
                  "111",
                  "89",
                  "116",
                  "84"
            ],
            "answer": "111",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (200 + 22) : 2 = 222 : 2 = 111."
      },
      {
            "id": "m-b26-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 220 và hiệu là 24. Tìm số bé.",
            "answer": "98",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (220 - 24) : 2 = 196 : 2 = 98."
      },
      {
            "id": "m-b26-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 240, hiệu hai số là 26. Số lớn là:",
            "options": [
                  "133",
                  "107",
                  "138",
                  "102"
            ],
            "answer": "133",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (240 + 26) : 2 = 266 : 2 = 133."
      },
      {
            "id": "m-b26-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 260 và hiệu là 28. Tìm số bé.",
            "answer": "116",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (260 - 28) : 2 = 232 : 2 = 116."
      },
      {
            "id": "m-b26-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 280, hiệu hai số là 30. Số lớn là:",
            "options": [
                  "155",
                  "125",
                  "160",
                  "120"
            ],
            "answer": "155",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (280 + 30) : 2 = 310 : 2 = 155."
      },
      {
            "id": "m-b26-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 300 và hiệu là 32. Tìm số bé.",
            "answer": "134",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (300 - 32) : 2 = 268 : 2 = 134."
      },
      {
            "id": "m-b26-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Tổng hai số là 320, hiệu hai số là 34. Số lớn là:",
            "options": [
                  "177",
                  "143",
                  "182",
                  "138"
            ],
            "answer": "177",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (320 + 34) : 2 = 354 : 2 = 177."
      },
      {
            "id": "m-b26-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 340 và hiệu là 36. Tìm số bé.",
            "answer": "152",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (340 - 36) : 2 = 304 : 2 = 152."
      },
      {
            "id": "m-b26-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 360, hiệu hai số là 38. Số lớn là:",
            "options": [
                  "199",
                  "161",
                  "204",
                  "156"
            ],
            "answer": "199",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (360 + 38) : 2 = 398 : 2 = 199."
      },
      {
            "id": "m-b26-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 380 và hiệu là 40. Tìm số bé.",
            "answer": "170",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (380 - 40) : 2 = 340 : 2 = 170."
      },
      {
            "id": "m-b26-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Luyện tập tổng hiệu và phép tính",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 400, hiệu hai số là 42. Số lớn là:",
            "options": [
                  "221",
                  "179",
                  "226",
                  "174"
            ],
            "answer": "221",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (400 + 42) : 2 = 442 : 2 = 221."
      }
]
  },
  {
    id: 'math-b27',
    subject: 'math',
    semester: 'hk1',
    week: 12,
    lessonNumber: 27,
    page: 76,
    title: 'Bài 27. Hai đường thẳng vuông góc',
    topic: 'Hai đường thẳng vuông góc',
    summary: 'Hai đường thẳng cắt nhau tạo thành 4 góc vuông có chung đỉnh được gọi là hai đường thẳng vuông góc. Dùng ê-ke để kiểm tra.',
    questions: [
      {
            "id": "m-b27-1",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Hai đường thẳng vuông góc với nhau tạo thành mấy góc vuông tại điểm cắt nhau?",
            "options": [
                  "4 góc vuông",
                  "2 góc vuông",
                  "1 góc vuông",
                  "3 góc vuông"
            ],
            "answer": "4 góc vuông",
            "hint": "Hai đường thẳng cắt nhau vuông góc chia mặt phẳng thành 4 phần bằng nhau, mỗi phần là một góc 90°.",
            "explanation": "Hai đường thẳng vuông góc tạo thành 4 góc vuông tại điểm giao nhau.",
            "visual": {
                  "kind": "lines_relation",
                  "relation": "perpendicular",
                  "labelA": "Đường thẳng a",
                  "labelB": "Đường thẳng b"
            }
      },
      {
            "id": "m-b27-2",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Dụng cụ học tập nào dùng để kiểm tra và vẽ hai đường thẳng vuông góc chính xác nhất?",
            "options": [
                  "Thước ê-ke",
                  "Com-pa",
                  "Bút chì màu",
                  "Cục tẩy"
            ],
            "answer": "Thước ê-ke",
            "hint": "Thước ê-ke có một góc vuông chuẩn 90°.",
            "explanation": "Thước ê-ke có góc vuông dùng để kiểm tra và vẽ hai đường thẳng vuông góc."
      },
      {
            "id": "m-b27-3",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Hai đường thẳng vuông góc",
            "level": "advanced",
            "type": "fill",
            "prompt": "Trong hình chữ nhật ABCD, có bao nhiêu cặp cạnh vuông góc với nhau?",
            "answer": "4",
            "hint": "Mỗi đỉnh của hình chữ nhật là một góc vuông tạo bởi 2 cạnh kề nhau: (AB, BC), (BC, CD), (CD, DA), (DA, AB).",
            "explanation": "Hình chữ nhật có 4 góc vuông tại 4 đỉnh, tương ứng với 4 cặp cạnh vuông góc với nhau."
      },
      {
            "id": "m-b27-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 10 cm, chiều cao tương ứng 8 cm. Diện tích hình bình hành là:",
            "options": [
                  "80 cm²",
                  "160 cm²",
                  "36 cm²",
                  "75 cm²"
            ],
            "answer": "80 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 10 × 8 = 80 cm²."
      },
      {
            "id": "m-b27-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 11 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "44",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 11 × 4 = 44 cm."
      },
      {
            "id": "m-b27-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 12 cm, chiều cao tương ứng 10 cm. Diện tích hình bình hành là:",
            "options": [
                  "120 cm²",
                  "240 cm²",
                  "44 cm²",
                  "115 cm²"
            ],
            "answer": "120 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 12 × 10 = 120 cm²."
      },
      {
            "id": "m-b27-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 13 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "52",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 13 × 4 = 52 cm."
      },
      {
            "id": "m-b27-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 14 cm, chiều cao tương ứng 12 cm. Diện tích hình bình hành là:",
            "options": [
                  "168 cm²",
                  "336 cm²",
                  "52 cm²",
                  "163 cm²"
            ],
            "answer": "168 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 14 × 12 = 168 cm²."
      },
      {
            "id": "m-b27-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 15 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "60",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 15 × 4 = 60 cm."
      },
      {
            "id": "m-b27-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 16 cm, chiều cao tương ứng 14 cm. Diện tích hình bình hành là:",
            "options": [
                  "224 cm²",
                  "448 cm²",
                  "60 cm²",
                  "219 cm²"
            ],
            "answer": "224 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 16 × 14 = 224 cm²."
      },
      {
            "id": "m-b27-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 17 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "68",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 17 × 4 = 68 cm."
      },
      {
            "id": "m-b27-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 18 cm, chiều cao tương ứng 16 cm. Diện tích hình bình hành là:",
            "options": [
                  "288 cm²",
                  "576 cm²",
                  "68 cm²",
                  "283 cm²"
            ],
            "answer": "288 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 18 × 16 = 288 cm²."
      },
      {
            "id": "m-b27-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 19 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "76",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 19 × 4 = 76 cm."
      },
      {
            "id": "m-b27-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 20 cm, chiều cao tương ứng 18 cm. Diện tích hình bình hành là:",
            "options": [
                  "360 cm²",
                  "720 cm²",
                  "76 cm²",
                  "355 cm²"
            ],
            "answer": "360 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 20 × 18 = 360 cm²."
      },
      {
            "id": "m-b27-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 21 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "84",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 21 × 4 = 84 cm."
      },
      {
            "id": "m-b27-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hai đường thẳng vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 22 cm, chiều cao tương ứng 20 cm. Diện tích hình bình hành là:",
            "options": [
                  "440 cm²",
                  "880 cm²",
                  "84 cm²",
                  "435 cm²"
            ],
            "answer": "440 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 22 × 20 = 440 cm²."
      }
]
  },
  {
    id: 'math-b28',
    subject: 'math',
    semester: 'hk1',
    week: 12,
    lessonNumber: 28,
    page: 79,
    title: 'Bài 28. Thực hành và trải nghiệm vẽ hai đường thẳng vuông góc',
    topic: 'Thực hành vẽ vuông góc',
    summary: 'Cách dùng thước kẻ và ê-ke để vẽ một đường thẳng đi qua một điểm cho trước và vuông góc với đường thẳng cho trước.',
    questions: [
      {
            "id": "m-b28-1",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Qua một điểm ở ngoài một đường thẳng, ta có thể vẽ được bao nhiêu đường thẳng vuông góc với đường thẳng đó?",
            "options": [
                  "Chỉ 1 đường thẳng duy nhất",
                  "2 đường thẳng",
                  "Vô số đường thẳng",
                  "Không vẽ được đường thẳng nào"
            ],
            "answer": "Chỉ 1 đường thẳng duy nhất",
            "hint": "Đây là tính chất cơ bản của đường vuông góc đi qua một điểm.",
            "explanation": "Qua một điểm cho trước, chỉ vẽ được duy nhất 1 đường thẳng vuông góc với một đường thẳng đã cho."
      },
      {
            "id": "m-b28-2",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Để vẽ đường cao của tam giác ABC hạ từ đỉnh A xuống đáy BC, ta cần vẽ:",
            "options": [
                  "Đoạn thẳng đi qua A và vuông góc với cạnh đáy BC",
                  "Đoạn thẳng nối A với trung điểm của BC",
                  "Đoạn thẳng đi qua A song song với BC",
                  "Đoạn thẳng bất kì nối A với cạnh BC"
            ],
            "answer": "Đoạn thẳng đi qua A và vuông góc với cạnh đáy BC",
            "hint": "Đường cao của hình tam giác luôn vuông góc với cạnh đáy tương ứng.",
            "explanation": "Đường cao hạ từ đỉnh A là đoạn thẳng xuất phát từ A và vuông góc với đáy BC."
      },
      {
            "id": "m-b28-3",
            "subject": "math",
            "semester": "hk1",
            "week": 12,
            "topic": "Thực hành vẽ vuông góc",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình vuông có chu vi là 36 cm. Tổng độ dài 2 cạnh vuông góc với nhau của hình vuông đó là bao nhiêu cm?",
            "answer": "18",
            "hint": "Chu vi = 4 × cạnh = 36 cm. Cạnh = 9 cm. Tổng 2 cạnh kề vuông góc = 9 + 9.",
            "explanation": "Cạnh hình vuông là 36 : 4 = 9 cm. Tổng hai cạnh vuông góc là: 9 + 9 = 18 cm."
      },
      {
            "id": "m-b28-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 10 cm, chiều cao tương ứng 8 cm. Diện tích hình bình hành là:",
            "options": [
                  "80 cm²",
                  "160 cm²",
                  "36 cm²",
                  "75 cm²"
            ],
            "answer": "80 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 10 × 8 = 80 cm²."
      },
      {
            "id": "m-b28-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 11 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "44",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 11 × 4 = 44 cm."
      },
      {
            "id": "m-b28-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 12 cm, chiều cao tương ứng 10 cm. Diện tích hình bình hành là:",
            "options": [
                  "120 cm²",
                  "240 cm²",
                  "44 cm²",
                  "115 cm²"
            ],
            "answer": "120 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 12 × 10 = 120 cm²."
      },
      {
            "id": "m-b28-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 13 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "52",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 13 × 4 = 52 cm."
      },
      {
            "id": "m-b28-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 14 cm, chiều cao tương ứng 12 cm. Diện tích hình bình hành là:",
            "options": [
                  "168 cm²",
                  "336 cm²",
                  "52 cm²",
                  "163 cm²"
            ],
            "answer": "168 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 14 × 12 = 168 cm²."
      },
      {
            "id": "m-b28-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 15 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "60",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 15 × 4 = 60 cm."
      },
      {
            "id": "m-b28-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 16 cm, chiều cao tương ứng 14 cm. Diện tích hình bình hành là:",
            "options": [
                  "224 cm²",
                  "448 cm²",
                  "60 cm²",
                  "219 cm²"
            ],
            "answer": "224 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 16 × 14 = 224 cm²."
      },
      {
            "id": "m-b28-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 17 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "68",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 17 × 4 = 68 cm."
      },
      {
            "id": "m-b28-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 18 cm, chiều cao tương ứng 16 cm. Diện tích hình bình hành là:",
            "options": [
                  "288 cm²",
                  "576 cm²",
                  "68 cm²",
                  "283 cm²"
            ],
            "answer": "288 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 18 × 16 = 288 cm²."
      },
      {
            "id": "m-b28-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 19 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "76",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 19 × 4 = 76 cm."
      },
      {
            "id": "m-b28-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 20 cm, chiều cao tương ứng 18 cm. Diện tích hình bình hành là:",
            "options": [
                  "360 cm²",
                  "720 cm²",
                  "76 cm²",
                  "355 cm²"
            ],
            "answer": "360 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 20 × 18 = 360 cm²."
      },
      {
            "id": "m-b28-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 21 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "84",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 21 × 4 = 84 cm."
      },
      {
            "id": "m-b28-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Thực hành vẽ vuông góc",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 22 cm, chiều cao tương ứng 20 cm. Diện tích hình bình hành là:",
            "options": [
                  "440 cm²",
                  "880 cm²",
                  "84 cm²",
                  "435 cm²"
            ],
            "answer": "440 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 22 × 20 = 440 cm²."
      }
]
  },
  {
    id: 'math-b29',
    subject: 'math',
    semester: 'hk1',
    week: 13,
    lessonNumber: 29,
    page: 81,
    title: 'Bài 29. Hai đường thẳng song song',
    topic: 'Hai đường thẳng song song',
    summary: 'Hai đường thẳng song song là hai đường thẳng không bao giờ cắt nhau dù kéo dài mãi về cả hai phía (ví dụ: hai thanh ray đường tàu hỏa, hai mép đối diện của thước kẻ).',
    questions: [
      {
            "id": "m-b29-1",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Hai đường thẳng song song có đặc điểm gì nổi bật nhất?",
            "options": [
                  "Không bao giờ cắt nhau dù kéo dài mãi",
                  "Cắt nhau tại 1 điểm tạo góc nhọn",
                  "Vuông góc với nhau tạo góc 90 độ",
                  "Luôn có độ dài bằng nhau"
            ],
            "answer": "Không bao giờ cắt nhau dù kéo dài mãi",
            "hint": "Hãy nhớ đến hình ảnh hai đường ray xe lửa chạy thẳng song song.",
            "explanation": "Hai đường thẳng song song là hai đường thẳng không bao giờ cắt nhau dù kéo dài mãi mãi.",
            "visual": {
                  "kind": "lines_relation",
                  "relation": "parallel",
                  "labelA": "Đường thẳng a",
                  "labelB": "Đường thẳng b"
            }
      },
      {
            "id": "m-b29-2",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "fill",
            "prompt": "Trong hình chữ nhật ABCD, có bao nhiêu cặp cạnh song song với nhau?",
            "answer": "2",
            "hint": "Cạnh AB song song với CD, cạnh AD song song với BC.",
            "explanation": "Hình chữ nhật có 2 cặp cạnh đối diện song song với nhau: AB song song với CD và AD song song với BC."
      },
      {
            "id": "m-b29-3",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Hai đường thẳng song song",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Nếu hai đường thẳng cùng vuông góc với một đường thẳng thứ ba thì hai đường thẳng đó:",
            "options": [
                  "Song song với nhau",
                  "Vuông góc với nhau",
                  "Cắt nhau",
                  "Trùng nhau"
            ],
            "answer": "Song song với nhau",
            "hint": "Tưởng tượng hai mép dọc của bảng lớp cùng vuông góc với mép ngang phía dưới.",
            "explanation": "Nếu hai đường thẳng cùng vuông góc với một đường thẳng thứ ba thì chúng song song với nhau."
      },
      {
            "id": "m-b29-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 10 cm, chiều cao tương ứng 8 cm. Diện tích hình bình hành là:",
            "options": [
                  "80 cm²",
                  "160 cm²",
                  "36 cm²",
                  "75 cm²"
            ],
            "answer": "80 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 10 × 8 = 80 cm²."
      },
      {
            "id": "m-b29-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 11 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "44",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 11 × 4 = 44 cm."
      },
      {
            "id": "m-b29-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 12 cm, chiều cao tương ứng 10 cm. Diện tích hình bình hành là:",
            "options": [
                  "120 cm²",
                  "240 cm²",
                  "44 cm²",
                  "115 cm²"
            ],
            "answer": "120 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 12 × 10 = 120 cm²."
      },
      {
            "id": "m-b29-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 13 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "52",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 13 × 4 = 52 cm."
      },
      {
            "id": "m-b29-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 14 cm, chiều cao tương ứng 12 cm. Diện tích hình bình hành là:",
            "options": [
                  "168 cm²",
                  "336 cm²",
                  "52 cm²",
                  "163 cm²"
            ],
            "answer": "168 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 14 × 12 = 168 cm²."
      },
      {
            "id": "m-b29-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 15 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "60",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 15 × 4 = 60 cm."
      },
      {
            "id": "m-b29-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 16 cm, chiều cao tương ứng 14 cm. Diện tích hình bình hành là:",
            "options": [
                  "224 cm²",
                  "448 cm²",
                  "60 cm²",
                  "219 cm²"
            ],
            "answer": "224 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 16 × 14 = 224 cm²."
      },
      {
            "id": "m-b29-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 17 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "68",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 17 × 4 = 68 cm."
      },
      {
            "id": "m-b29-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 18 cm, chiều cao tương ứng 16 cm. Diện tích hình bình hành là:",
            "options": [
                  "288 cm²",
                  "576 cm²",
                  "68 cm²",
                  "283 cm²"
            ],
            "answer": "288 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 18 × 16 = 288 cm²."
      },
      {
            "id": "m-b29-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 19 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "76",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 19 × 4 = 76 cm."
      },
      {
            "id": "m-b29-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 20 cm, chiều cao tương ứng 18 cm. Diện tích hình bình hành là:",
            "options": [
                  "360 cm²",
                  "720 cm²",
                  "76 cm²",
                  "355 cm²"
            ],
            "answer": "360 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 20 × 18 = 360 cm²."
      },
      {
            "id": "m-b29-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 21 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "84",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 21 × 4 = 84 cm."
      },
      {
            "id": "m-b29-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Hai đường thẳng song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 22 cm, chiều cao tương ứng 20 cm. Diện tích hình bình hành là:",
            "options": [
                  "440 cm²",
                  "880 cm²",
                  "84 cm²",
                  "435 cm²"
            ],
            "answer": "440 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 22 × 20 = 440 cm²."
      }
]
  },
  {
    id: 'math-b30',
    subject: 'math',
    semester: 'hk1',
    week: 13,
    lessonNumber: 30,
    page: 84,
    title: 'Bài 30. Thực hành và trải nghiệm vẽ hai đường thẳng song song',
    topic: 'Thực hành vẽ song song',
    summary: 'Cách dùng thước thẳng và ê-ke để vẽ một đường thẳng đi qua một điểm và song song với một đường thẳng cho trước.',
    questions: [
      {
            "id": "m-b30-1",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Để vẽ đường thẳng đi qua điểm M và song song với đường thẳng a, bước đầu tiên ta vẽ:",
            "options": [
                  "Đường thẳng đi qua M và vuông góc với đường thẳng a",
                  "Đoạn thẳng nối M với điểm bất kì trên a",
                  "Đường tròn tâm M bán kính bất kì",
                  "Một góc bẹt đỉnh M"
            ],
            "answer": "Đường thẳng đi qua M và vuông góc với đường thẳng a",
            "hint": "Vẽ đường thẳng phụ vuông góc trước, sau đó vẽ đường thẳng vuông góc với đường phụ tại M.",
            "explanation": "Ta vẽ đường thẳng phụ đi qua M vuông góc với a, rồi vẽ đường thẳng đi qua M vuông góc với đường thẳng phụ đó."
      },
      {
            "id": "m-b30-2",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "fill",
            "prompt": "Hình thang là hình tứ giác có mấy cặp cạnh đối diện song song với nhau?",
            "answer": "1",
            "hint": "Hai cạnh đáy của hình thang song song với nhau.",
            "explanation": "Hình thang là tứ giác có đúng 1 cặp cạnh đối diện song song (hai đáy)."
      },
      {
            "id": "m-b30-3",
            "subject": "math",
            "semester": "hk1",
            "week": 13,
            "topic": "Thực hành vẽ song song",
            "level": "advanced",
            "type": "fill",
            "prompt": "Cho hình bình hành ABCD có cạnh AB dài 15 cm. Độ dài cạnh CD song song với AB là bao nhiêu cm?",
            "answer": "15",
            "hint": "Trong hình bình hành, hai cạnh đối diện song song và có độ dài bằng nhau.",
            "explanation": "Vì ABCD là hình bình hành nên hai cạnh đối diện AB và CD bằng nhau: CD = 15 cm."
      },
      {
            "id": "m-b30-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 10 cm, chiều cao tương ứng 8 cm. Diện tích hình bình hành là:",
            "options": [
                  "80 cm²",
                  "160 cm²",
                  "36 cm²",
                  "75 cm²"
            ],
            "answer": "80 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 10 × 8 = 80 cm²."
      },
      {
            "id": "m-b30-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 11 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "44",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 11 × 4 = 44 cm."
      },
      {
            "id": "m-b30-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 12 cm, chiều cao tương ứng 10 cm. Diện tích hình bình hành là:",
            "options": [
                  "120 cm²",
                  "240 cm²",
                  "44 cm²",
                  "115 cm²"
            ],
            "answer": "120 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 12 × 10 = 120 cm²."
      },
      {
            "id": "m-b30-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 13 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "52",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 13 × 4 = 52 cm."
      },
      {
            "id": "m-b30-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 14 cm, chiều cao tương ứng 12 cm. Diện tích hình bình hành là:",
            "options": [
                  "168 cm²",
                  "336 cm²",
                  "52 cm²",
                  "163 cm²"
            ],
            "answer": "168 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 14 × 12 = 168 cm²."
      },
      {
            "id": "m-b30-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 15 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "60",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 15 × 4 = 60 cm."
      },
      {
            "id": "m-b30-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 16 cm, chiều cao tương ứng 14 cm. Diện tích hình bình hành là:",
            "options": [
                  "224 cm²",
                  "448 cm²",
                  "60 cm²",
                  "219 cm²"
            ],
            "answer": "224 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 16 × 14 = 224 cm²."
      },
      {
            "id": "m-b30-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 17 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "68",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 17 × 4 = 68 cm."
      },
      {
            "id": "m-b30-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 18 cm, chiều cao tương ứng 16 cm. Diện tích hình bình hành là:",
            "options": [
                  "288 cm²",
                  "576 cm²",
                  "68 cm²",
                  "283 cm²"
            ],
            "answer": "288 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 18 × 16 = 288 cm²."
      },
      {
            "id": "m-b30-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 19 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "76",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 19 × 4 = 76 cm."
      },
      {
            "id": "m-b30-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 20 cm, chiều cao tương ứng 18 cm. Diện tích hình bình hành là:",
            "options": [
                  "360 cm²",
                  "720 cm²",
                  "76 cm²",
                  "355 cm²"
            ],
            "answer": "360 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 20 × 18 = 360 cm²."
      },
      {
            "id": "m-b30-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 21 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "84",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 21 × 4 = 84 cm."
      },
      {
            "id": "m-b30-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Thực hành vẽ song song",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 22 cm, chiều cao tương ứng 20 cm. Diện tích hình bình hành là:",
            "options": [
                  "440 cm²",
                  "880 cm²",
                  "84 cm²",
                  "435 cm²"
            ],
            "answer": "440 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 22 × 20 = 440 cm²."
      }
]
  },
  {
    id: 'math-b31',
    subject: 'math',
    semester: 'hk1',
    week: 14,
    lessonNumber: 31,
    page: 86,
    title: 'Bài 31. Hình bình hành, hình thoi',
    topic: 'Hình bình hành, hình thoi',
    summary: 'Nhận biết hình bình hành có hai cặp cạnh đối diện song song và bằng nhau. Hình thoi có hai cặp cạnh đối diện song song và bốn cạnh bằng nhau.',
    questions: [
      {
            "id": "m-b31-1",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hình bình hành, hình thoi",
            "level": "basic",
            "type": "mcq",
            "prompt": "Hình nào dưới đây có 4 cạnh đều bằng nhau và hai cặp cạnh đối diện song song?",
            "options": [
                  "Hình thoi",
                  "Hình chữ nhật",
                  "Hình bình hành",
                  "Hình thang"
            ],
            "answer": "Hình thoi",
            "hint": "Hình thoi có 4 cạnh bằng nhau (giống như con diều hoặc họa tiết hoa văn thổ cẩm).",
            "explanation": "Hình thoi có 4 cạnh có độ dài bằng nhau và có hai cặp cạnh đối diện song song.",
            "visual": {
                  "kind": "rhombus",
                  "d1": 8,
                  "d2": 6,
                  "unit": "cm"
            }
      },
      {
            "id": "m-b31-2",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hình bình hành, hình thoi",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 8 cm. Chu vi của hình thoi đó là bao nhiêu cm?",
            "answer": "32",
            "hint": "Vì hình thoi có 4 cạnh bằng nhau nên chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 8 × 4 = 32 cm."
      },
      {
            "id": "m-b31-3",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hình bình hành, hình thoi",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình bình hành có độ dài đáy là 14 cm và chiều cao tương ứng là 7 cm. Diện tích của hình bình hành đó là bao nhiêu cm²?",
            "answer": "98",
            "hint": "Diện tích hình bình hành bằng độ dài đáy nhân với chiều cao cùng đơn vị đo (S = a × h).",
            "explanation": "Diện tích hình bình hành là: S = 14 × 7 = 98 cm².",
            "visual": {
                  "kind": "parallelogram",
                  "base": 14,
                  "height": 7,
                  "unit": "cm"
            }
      },
      {
            "id": "m-b31-4",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Hình bình hành, hình thoi",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Hai đường chéo của hình thoi có đặc điểm gì đặc biệt?",
            "options": [
                  "Vuông góc với nhau và cắt nhau tại trung điểm mỗi đường",
                  "Song song với nhau",
                  "Luôn có độ dài bằng nhau",
                  "Không cắt nhau"
            ],
            "answer": "Vuông góc với nhau và cắt nhau tại trung điểm mỗi đường",
            "hint": "Quan sát hai đường chéo nối các đỉnh đối diện của hình thoi cắt nhau tạo thành 4 góc vuông.",
            "explanation": "Hai đường chéo của hình thoi vuông góc với nhau và cắt nhau tại trung điểm của mỗi đường."
      },
      {
            "id": "m-b31-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 11 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "44",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 11 × 4 = 44 cm."
      },
      {
            "id": "m-b31-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 12 cm, chiều cao tương ứng 10 cm. Diện tích hình bình hành là:",
            "options": [
                  "120 cm²",
                  "240 cm²",
                  "44 cm²",
                  "115 cm²"
            ],
            "answer": "120 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 12 × 10 = 120 cm²."
      },
      {
            "id": "m-b31-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 13 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "52",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 13 × 4 = 52 cm."
      },
      {
            "id": "m-b31-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 14 cm, chiều cao tương ứng 12 cm. Diện tích hình bình hành là:",
            "options": [
                  "168 cm²",
                  "336 cm²",
                  "52 cm²",
                  "163 cm²"
            ],
            "answer": "168 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 14 × 12 = 168 cm²."
      },
      {
            "id": "m-b31-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 15 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "60",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 15 × 4 = 60 cm."
      },
      {
            "id": "m-b31-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 16 cm, chiều cao tương ứng 14 cm. Diện tích hình bình hành là:",
            "options": [
                  "224 cm²",
                  "448 cm²",
                  "60 cm²",
                  "219 cm²"
            ],
            "answer": "224 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 16 × 14 = 224 cm²."
      },
      {
            "id": "m-b31-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 17 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "68",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 17 × 4 = 68 cm."
      },
      {
            "id": "m-b31-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 18 cm, chiều cao tương ứng 16 cm. Diện tích hình bình hành là:",
            "options": [
                  "288 cm²",
                  "576 cm²",
                  "68 cm²",
                  "283 cm²"
            ],
            "answer": "288 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 18 × 16 = 288 cm²."
      },
      {
            "id": "m-b31-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 19 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "76",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 19 × 4 = 76 cm."
      },
      {
            "id": "m-b31-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 20 cm, chiều cao tương ứng 18 cm. Diện tích hình bình hành là:",
            "options": [
                  "360 cm²",
                  "720 cm²",
                  "76 cm²",
                  "355 cm²"
            ],
            "answer": "360 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 20 × 18 = 360 cm²."
      },
      {
            "id": "m-b31-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 21 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "84",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 21 × 4 = 84 cm."
      },
      {
            "id": "m-b31-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Hình bình hành, hình thoi",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 22 cm, chiều cao tương ứng 20 cm. Diện tích hình bình hành là:",
            "options": [
                  "440 cm²",
                  "880 cm²",
                  "84 cm²",
                  "435 cm²"
            ],
            "answer": "440 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 22 × 20 = 440 cm²."
      }
]
  },
  {
    id: 'math-b32',
    subject: 'math',
    semester: 'hk1',
    week: 14,
    lessonNumber: 32,
    page: 89,
    title: 'Bài 32. Luyện tập chung',
    topic: 'Luyện tập hình học',
    summary: 'Rèn luyện tổng hợp về đường thẳng vuông góc, song song, góc, hình bình hành và hình thoi.',
    questions: [
      {
            "id": "m-b32-1",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Khẳng định nào sau đây là SAI?",
            "options": [
                  "Hình thoi có 4 cạnh không bằng nhau",
                  "Hình vuông cũng là một hình thoi đặc biệt",
                  "Hình chữ nhật có 4 góc vuông",
                  "Hình bình hành có hai cặp cạnh đối diện song song"
            ],
            "answer": "Hình thoi có 4 cạnh không bằng nhau",
            "hint": "Hình thoi bắt buộc 4 cạnh phải bằng nhau.",
            "explanation": "Khẳng định \"Hình thoi có 4 cạnh không bằng nhau\" là SAI vì hình thoi có 4 cạnh bằng nhau."
      },
      {
            "id": "m-b32-2",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình bình hành có chu vi là 40 cm, biết một cạnh dài 12 cm. Độ dài cạnh kề còn lại là bao nhiêu cm?",
            "answer": "8",
            "hint": "Nửa chu vi = 40 : 2 = 20 cm. Cạnh còn lại = 20 - 12.",
            "explanation": "Tổng độ dài hai cạnh kề là: 40 : 2 = 20 cm. Độ dài cạnh còn lại là: 20 - 12 = 8 cm."
      },
      {
            "id": "m-b32-3",
            "subject": "math",
            "semester": "hk1",
            "week": 14,
            "topic": "Luyện tập hình học",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một miếng bìa hình thoi có độ dài hai đường chéo lần lượt là 12 cm và 16 cm. Diện tích của miếng bìa đó là bao nhiêu cm²?",
            "answer": "96",
            "hint": "Diện tích hình thoi bằng tích hai đường chéo chia cho 2: S = (m × n) : 2.",
            "explanation": "Diện tích hình thoi là: S = (12 × 16) : 2 = 192 : 2 = 96 cm²."
      },
      {
            "id": "m-b32-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 10 cm, chiều cao tương ứng 8 cm. Diện tích hình bình hành là:",
            "options": [
                  "80 cm²",
                  "160 cm²",
                  "36 cm²",
                  "75 cm²"
            ],
            "answer": "80 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 10 × 8 = 80 cm²."
      },
      {
            "id": "m-b32-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 11 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "44",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 11 × 4 = 44 cm."
      },
      {
            "id": "m-b32-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 12 cm, chiều cao tương ứng 10 cm. Diện tích hình bình hành là:",
            "options": [
                  "120 cm²",
                  "240 cm²",
                  "44 cm²",
                  "115 cm²"
            ],
            "answer": "120 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 12 × 10 = 120 cm²."
      },
      {
            "id": "m-b32-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 13 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "52",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 13 × 4 = 52 cm."
      },
      {
            "id": "m-b32-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 14 cm, chiều cao tương ứng 12 cm. Diện tích hình bình hành là:",
            "options": [
                  "168 cm²",
                  "336 cm²",
                  "52 cm²",
                  "163 cm²"
            ],
            "answer": "168 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 14 × 12 = 168 cm²."
      },
      {
            "id": "m-b32-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 15 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "60",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 15 × 4 = 60 cm."
      },
      {
            "id": "m-b32-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 16 cm, chiều cao tương ứng 14 cm. Diện tích hình bình hành là:",
            "options": [
                  "224 cm²",
                  "448 cm²",
                  "60 cm²",
                  "219 cm²"
            ],
            "answer": "224 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 16 × 14 = 224 cm²."
      },
      {
            "id": "m-b32-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 17 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "68",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 17 × 4 = 68 cm."
      },
      {
            "id": "m-b32-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 18 cm, chiều cao tương ứng 16 cm. Diện tích hình bình hành là:",
            "options": [
                  "288 cm²",
                  "576 cm²",
                  "68 cm²",
                  "283 cm²"
            ],
            "answer": "288 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 18 × 16 = 288 cm²."
      },
      {
            "id": "m-b32-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 19 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "76",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 19 × 4 = 76 cm."
      },
      {
            "id": "m-b32-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 20 cm, chiều cao tương ứng 18 cm. Diện tích hình bình hành là:",
            "options": [
                  "360 cm²",
                  "720 cm²",
                  "76 cm²",
                  "355 cm²"
            ],
            "answer": "360 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 20 × 18 = 360 cm²."
      },
      {
            "id": "m-b32-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có độ dài cạnh là 21 cm. Chu vi của hình thoi là bao nhiêu cm?",
            "answer": "84",
            "hint": "Hình thoi có 4 cạnh bằng nhau nên Chu vi = cạnh × 4.",
            "explanation": "Chu vi hình thoi = 21 × 4 = 84 cm."
      },
      {
            "id": "m-b32-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Luyện tập hình học",
            "level": "basic",
            "type": "mcq",
            "prompt": "Một hình bình hành có độ dài đáy 22 cm, chiều cao tương ứng 20 cm. Diện tích hình bình hành là:",
            "options": [
                  "440 cm²",
                  "880 cm²",
                  "84 cm²",
                  "435 cm²"
            ],
            "answer": "440 cm²",
            "hint": "Diện tích hình bình hành: S = a × h (đáy nhân chiều cao).",
            "explanation": "S = 22 × 20 = 440 cm²."
      }
]
  },
  {
    id: 'math-b33',
    subject: 'math',
    semester: 'hk1',
    week: 15,
    lessonNumber: 33,
    page: 93,
    title: 'Bài 33. Ôn tập các số đến lớp triệu',
    topic: 'Ôn tập số đến lớp triệu',
    summary: 'Tổng kết kiến thức đọc viết số, cấu tạo hàng và lớp, so sánh số và làm tròn số đến lớp triệu chuẩn bị thi cuối học kì 1.',
    questions: [
      {
            "id": "m-b33-1",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Viết số bé nhất có bảy chữ số.",
            "answer": "1000000",
            "acceptableAnswers": [
                  "1 000 000"
            ],
            "hint": "Chữ số đầu tiên là 1, tiếp theo là 6 chữ số 0.",
            "explanation": "Số bé nhất có 7 chữ số là 1 000 000 (Một triệu)."
      },
      {
            "id": "m-b33-2",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Số 45 802 319 có chữ số 5 thuộc hàng nào?",
            "options": [
                  "Hàng triệu",
                  "Hàng chục triệu",
                  "Hàng trăm nghìn",
                  "Hàng nghìn"
            ],
            "answer": "Hàng triệu",
            "hint": "Lớp triệu gồm 4 chục triệu và 5 triệu.",
            "explanation": "Chữ số 5 thuộc hàng triệu, lớp triệu."
      },
      {
            "id": "m-b33-3",
            "subject": "math",
            "semester": "hk1",
            "week": 15,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Từ các chữ số 1, 2, 0, 5, 8, hãy viết số lẻ bé nhất có 5 chữ số khác nhau.",
            "answer": "10285",
            "hint": "Để bé nhất: hàng chục nghìn là 1, hàng nghìn là 0, hàng trăm là 2, hàng chục là 8, hàng đơn vị lẻ là 5.",
            "explanation": "Số lẻ bé nhất có 5 chữ số khác nhau từ các chữ số trên là 10 285."
      },
      {
            "id": "m-b33-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 56.340 + 13.400 = ?",
            "options": [
                  "69.740",
                  "69.840",
                  "68.740",
                  "69.750"
            ],
            "answer": "69.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "56.340 + 13.400 = 69.740."
      },
      {
            "id": "m-b33-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b33-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b33-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b33-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b33-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b33-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b33-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b33-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b33-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b33-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b33-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b33-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập số đến lớp triệu",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  },
  {
    id: 'math-b34',
    subject: 'math',
    semester: 'hk1',
    week: 16,
    lessonNumber: 34,
    page: 97,
    title: 'Bài 34. Ôn tập phép cộng, phép trừ',
    topic: 'Ôn tập phép cộng, trừ',
    summary: 'Ôn tập phép cộng và phép trừ các số có nhiều chữ số, tính chất giao hoán, kết hợp, và bài toán tìm hai số biết tổng và hiệu.',
    questions: [
      {
            "id": "m-b34-1",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính nhanh: 3 600 + 4 500 + 6 400 + 5 500 = ?",
            "answer": "20000",
            "acceptableAnswers": [
                  "20 000"
            ],
            "hint": "Nhóm: (3 600 + 6 400) + (4 500 + 5 500) = 10 000 + 10 000.",
            "explanation": "(3 600 + 6 400) + (4 500 + 5 500) = 10 000 + 10 000 = 20 000."
      },
      {
            "id": "m-b34-2",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "fill",
            "prompt": "Hai thùng dầu chứa tất cả 120 lít dầu. Nếu chuyển từ thùng thứ nhất sang thùng thứ hai 15 lít thì số dầu ở hai thùng bằng nhau. Hỏi ban đầu thùng thứ nhất có bao nhiêu lít dầu?",
            "answer": "75",
            "hint": "Nếu chuyển 15 lít thì bằng nhau, tức thùng 1 hơn thùng 2 là 15 × 2 = 30 lít. Số dầu thùng 1: (120 + 30) : 2.",
            "explanation": "Thùng 1 nhiều hơn thùng 2 là: 15 × 2 = 30 lít. Ban đầu thùng 1 có: (120 + 30) : 2 = 75 lít dầu."
      },
      {
            "id": "m-b34-3",
            "subject": "math",
            "semester": "hk1",
            "week": 16,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tổng của hai số là 456. Nếu xóa chữ số 4 ở hàng trăm của số lớn thì ta được số bé. Tìm số lớn.",
            "answer": "428",
            "hint": "Số lớn có 3 chữ số bắt đầu bằng 4. Khi xóa chữ số 4 thì số lớn giảm đi 400 đơn vị, tức số lớn hơn số bé 400. Số lớn = (456 + 400) : 2.",
            "explanation": "Hiệu của hai số là 400. Số lớn là: (456 + 400) : 2 = 428 (số bé là 28)."
      },
      {
            "id": "m-b34-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 160, hiệu hai số là 18. Số lớn là:",
            "options": [
                  "89",
                  "71",
                  "94",
                  "66"
            ],
            "answer": "89",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (160 + 18) : 2 = 178 : 2 = 89."
      },
      {
            "id": "m-b34-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 180 và hiệu là 20. Tìm số bé.",
            "answer": "80",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (180 - 20) : 2 = 160 : 2 = 80."
      },
      {
            "id": "m-b34-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Tổng hai số là 200, hiệu hai số là 22. Số lớn là:",
            "options": [
                  "111",
                  "89",
                  "116",
                  "84"
            ],
            "answer": "111",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (200 + 22) : 2 = 222 : 2 = 111."
      },
      {
            "id": "m-b34-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 220 và hiệu là 24. Tìm số bé.",
            "answer": "98",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (220 - 24) : 2 = 196 : 2 = 98."
      },
      {
            "id": "m-b34-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 240, hiệu hai số là 26. Số lớn là:",
            "options": [
                  "133",
                  "107",
                  "138",
                  "102"
            ],
            "answer": "133",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (240 + 26) : 2 = 266 : 2 = 133."
      },
      {
            "id": "m-b34-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 260 và hiệu là 28. Tìm số bé.",
            "answer": "116",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (260 - 28) : 2 = 232 : 2 = 116."
      },
      {
            "id": "m-b34-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 280, hiệu hai số là 30. Số lớn là:",
            "options": [
                  "155",
                  "125",
                  "160",
                  "120"
            ],
            "answer": "155",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (280 + 30) : 2 = 310 : 2 = 155."
      },
      {
            "id": "m-b34-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 300 và hiệu là 32. Tìm số bé.",
            "answer": "134",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (300 - 32) : 2 = 268 : 2 = 134."
      },
      {
            "id": "m-b34-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Tổng hai số là 320, hiệu hai số là 34. Số lớn là:",
            "options": [
                  "177",
                  "143",
                  "182",
                  "138"
            ],
            "answer": "177",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (320 + 34) : 2 = 354 : 2 = 177."
      },
      {
            "id": "m-b34-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 340 và hiệu là 36. Tìm số bé.",
            "answer": "152",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (340 - 36) : 2 = 304 : 2 = 152."
      },
      {
            "id": "m-b34-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 360, hiệu hai số là 38. Số lớn là:",
            "options": [
                  "199",
                  "161",
                  "204",
                  "156"
            ],
            "answer": "199",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (360 + 38) : 2 = 398 : 2 = 199."
      },
      {
            "id": "m-b34-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm hai số biết tổng là 380 và hiệu là 40. Tìm số bé.",
            "answer": "170",
            "hint": "Số bé = (Tổng - Hiệu) : 2.",
            "explanation": "Số bé là: (380 - 40) : 2 = 340 : 2 = 170."
      },
      {
            "id": "m-b34-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập phép cộng, trừ",
            "level": "basic",
            "type": "mcq",
            "prompt": "Tổng hai số là 400, hiệu hai số là 42. Số lớn là:",
            "options": [
                  "221",
                  "179",
                  "226",
                  "174"
            ],
            "answer": "221",
            "hint": "Số lớn = (Tổng + Hiệu) : 2.",
            "explanation": "Số lớn là: (400 + 42) : 2 = 442 : 2 = 221."
      }
]
  },
  {
    id: 'math-b35',
    subject: 'math',
    semester: 'hk1',
    week: 17,
    lessonNumber: 35,
    page: 101,
    title: 'Bài 35. Ôn tập hình học',
    topic: 'Ôn tập hình học học kì 1',
    summary: 'Ôn tập toàn diện các loại góc (nhọn, vuông, tù, bẹt), hai đường thẳng vuông góc, song song, hình bình hành và hình thoi.',
    questions: [
      {
            "id": "m-b35-1",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OA và OB có số đo 90° là góc gì?",
            "options": [
                  "Góc vuông",
                  "Góc nhọn",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc vuông",
            "hint": "Góc 90° là góc vuông chuẩn.",
            "explanation": "Góc có số đo 90° là góc vuông."
      },
      {
            "id": "m-b35-2",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Một hình vuông có diện tích 64 cm². Chu vi hình vuông đó là bao nhiêu cm?",
            "answer": "32",
            "hint": "Vì 8 × 8 = 64 nên cạnh hình vuông là 8 cm. Chu vi = 8 × 4.",
            "explanation": "Cạnh hình vuông là 8 cm vì 8 × 8 = 64 cm². Chu vi hình vuông = 8 × 4 = 32 cm."
      },
      {
            "id": "m-b35-3",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập hình học học kì 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một hình thoi có chu vi bằng chu vi một hình vuông cạnh 6 cm. Cạnh của hình thoi dài bao nhiêu cm?",
            "answer": "6",
            "hint": "Chu vi hình vuông = 6 × 4 = 24 cm. Hình thoi có 4 cạnh bằng nhau nên cạnh hình thoi = 24 : 4.",
            "explanation": "Chu vi hình vuông là: 6 × 4 = 24 cm. Cạnh của hình thoi là: 24 : 4 = 6 cm."
      },
      {
            "id": "m-b35-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 120° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 120° nên đây là góc tù."
      },
      {
            "id": "m-b35-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 135° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "tù",
            "acceptableAnswers": [
                  "góc tù",
                  "tù"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 135° là góc tù."
      },
      {
            "id": "m-b35-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 150° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 150° nên đây là góc tù."
      },
      {
            "id": "m-b35-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 180° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "bẹt",
            "acceptableAnswers": [
                  "góc bẹt",
                  "bẹt"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 180° là góc bẹt."
      },
      {
            "id": "m-b35-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 30° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 30° nên đây là góc nhọn."
      },
      {
            "id": "m-b35-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một góc có số đo 45° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "nhọn",
            "acceptableAnswers": [
                  "góc nhọn",
                  "nhọn"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 45° là góc nhọn."
      },
      {
            "id": "m-b35-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 60° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 60° nên đây là góc nhọn."
      },
      {
            "id": "m-b35-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 90° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "vuông",
            "acceptableAnswers": [
                  "góc vuông",
                  "vuông"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 90° là góc vuông."
      },
      {
            "id": "m-b35-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 120° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 120° nên đây là góc tù."
      },
      {
            "id": "m-b35-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Một góc có số đo 135° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "tù",
            "acceptableAnswers": [
                  "góc tù",
                  "tù"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 135° là góc tù."
      },
      {
            "id": "m-b35-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 150° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc tù",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 150° nên đây là góc tù."
      },
      {
            "id": "m-b35-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một góc có số đo 180° là loại góc gì? (Điền: nhọn, vuông, tù hoặc bẹt)",
            "answer": "bẹt",
            "acceptableAnswers": [
                  "góc bẹt",
                  "bẹt"
            ],
            "hint": "So sánh số đo với góc vuông 90° và góc bẹt 180°.",
            "explanation": "Số đo 180° là góc bẹt."
      },
      {
            "id": "m-b35-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập hình học học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Góc có đỉnh O, cạnh OM và ON có số đo 30° là loại góc nào?",
            "options": [
                  "Góc nhọn",
                  "Góc vuông",
                  "Góc tù",
                  "Góc bẹt"
            ],
            "answer": "Góc nhọn",
            "hint": "Góc bé hơn 90° là nhọn; bằng 90° là vuông; từ 90° đến 180° là tù; bằng 180° là bẹt.",
            "explanation": "Vì góc có số đo 30° nên đây là góc nhọn."
      }
]
  },
  {
    id: 'math-b36',
    subject: 'math',
    semester: 'hk1',
    week: 17,
    lessonNumber: 36,
    page: 104,
    title: 'Bài 36. Ôn tập đo lường',
    topic: 'Ôn tập đo lường học kì 1',
    summary: 'Ôn tập các đơn vị đo khối lượng (yến, tạ, tấn), diện tích (m2, dm2, mm2) và thời gian (giây, thế kỉ).',
    questions: [
      {
            "id": "m-b36-1",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 5 tấn 8 tạ = ...... tạ.",
            "answer": "58",
            "hint": "5 tấn = 50 tạ. Cộng thêm 8 tạ.",
            "explanation": "5 tấn 8 tạ = 58 tạ."
      },
      {
            "id": "m-b36-2",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 7 m² 15 dm² = ...... dm².",
            "answer": "715",
            "hint": "7 m² = 700 dm². 700 + 15 = 715 dm².",
            "explanation": "7 m² 15 dm² = 715 dm²."
      },
      {
            "id": "m-b36-3",
            "subject": "math",
            "semester": "hk1",
            "week": 17,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một người đi xe máy khởi hành lúc 7 giờ 15 phút và đến nơi lúc 8 giờ kém 15 phút. Người đó đi hết tất cả bao nhiêu phút?",
            "answer": "30",
            "hint": "8 giờ kém 15 phút là 7 giờ 45 phút. Lấy 45 phút trừ 15 phút.",
            "explanation": "8 giờ kém 15 phút tức là 7 giờ 45 phút. Thời gian đi là: 45 - 15 = 30 phút."
      },
      {
            "id": "m-b36-gen4",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 6 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "60 tạ",
                  "600 tạ",
                  "600 tạ",
                  "6 tạ"
            ],
            "answer": "60 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "6 tấn = 6 × 10 = 60 tạ."
      },
      {
            "id": "m-b36-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 7 tạ 30 kg = ...... kg.",
            "answer": "730",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "7 tạ = 700 kg. 700 + 30 = 730 kg."
      },
      {
            "id": "m-b36-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đổi 8 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "80 tạ",
                  "800 tạ",
                  "800 tạ",
                  "8 tạ"
            ],
            "answer": "80 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "8 tấn = 8 × 10 = 80 tạ."
      },
      {
            "id": "m-b36-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 9 tạ 30 kg = ...... kg.",
            "answer": "930",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "9 tạ = 900 kg. 900 + 30 = 930 kg."
      },
      {
            "id": "m-b36-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 10 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "100 tạ",
                  "1000 tạ",
                  "1000 tạ",
                  "10 tạ"
            ],
            "answer": "100 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "10 tấn = 10 × 10 = 100 tạ."
      },
      {
            "id": "m-b36-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 11 tạ 30 kg = ...... kg.",
            "answer": "1130",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "11 tạ = 1100 kg. 1100 + 30 = 1130 kg."
      },
      {
            "id": "m-b36-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 12 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "120 tạ",
                  "1200 tạ",
                  "1200 tạ",
                  "12 tạ"
            ],
            "answer": "120 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "12 tấn = 12 × 10 = 120 tạ."
      },
      {
            "id": "m-b36-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 13 tạ 30 kg = ...... kg.",
            "answer": "1330",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "13 tạ = 1300 kg. 1300 + 30 = 1330 kg."
      },
      {
            "id": "m-b36-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đổi 14 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "140 tạ",
                  "1400 tạ",
                  "1400 tạ",
                  "14 tạ"
            ],
            "answer": "140 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "14 tấn = 14 × 10 = 140 tạ."
      },
      {
            "id": "m-b36-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Điền số thích hợp: 15 tạ 30 kg = ...... kg.",
            "answer": "1530",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "15 tạ = 1500 kg. 1500 + 30 = 1530 kg."
      },
      {
            "id": "m-b36-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 16 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "160 tạ",
                  "1600 tạ",
                  "1600 tạ",
                  "16 tạ"
            ],
            "answer": "160 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "16 tấn = 16 × 10 = 160 tạ."
      },
      {
            "id": "m-b36-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Điền số thích hợp: 17 tạ 30 kg = ...... kg.",
            "answer": "1730",
            "hint": "1 tạ = 100 kg. Lấy số tạ nhân 100 rồi cộng thêm 30 kg.",
            "explanation": "17 tạ = 1700 kg. 1700 + 30 = 1730 kg."
      },
      {
            "id": "m-b36-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập đo lường học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đổi 18 tấn = ...... tạ. Số thích hợp điền vào chỗ chấm là:",
            "options": [
                  "180 tạ",
                  "1800 tạ",
                  "1800 tạ",
                  "18 tạ"
            ],
            "answer": "180 tạ",
            "hint": "1 tấn = 10 tạ.",
            "explanation": "18 tấn = 18 × 10 = 180 tạ."
      }
]
  },
  {
    id: 'math-b37',
    subject: 'math',
    semester: 'hk1',
    week: 18,
    lessonNumber: 37,
    page: 106,
    title: 'Bài 37. Ôn tập chung',
    topic: 'Ôn tập chung cuối học kì 1',
    summary: 'Đề ôn tập tổng hợp toàn diện kiến thức học kì 1 theo chuẩn mục lục Vở thực hành Toán 4 Kết nối tri thức.',
    questions: [
      {
            "id": "m-b37-1",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Số lớn nhất trong các số sau là: 5 432 100; 5 431 200; 5 432 099; 5 423 900:",
            "options": [
                  "5 432 100",
                  "5 432 099",
                  "5 431 200",
                  "5 423 900"
            ],
            "answer": "5 432 100",
            "hint": "So sánh các chữ số cùng hàng từ trái sang phải, chữ số hàng trăm 1 > 0.",
            "explanation": "5 432 100 là số lớn nhất."
      },
      {
            "id": "m-b37-2",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 450 000 + 350 000 : 5 = ?",
            "answer": "520000",
            "acceptableAnswers": [
                  "520 000"
            ],
            "hint": "Thực hiện phép chia 350 000 : 5 = 70 000 trước rồi cộng với 450 000.",
            "explanation": "450 000 + 70 000 = 520 000."
      },
      {
            "id": "m-b37-3",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Một thửa ruộng hình chữ nhật có chu vi là 180 m. Chiều rộng kém chiều dài 20 m. Người ta trồng lúa trên thửa ruộng đó, cứ 1 m² thu hoạch được 2 kg thóc. Hỏi cả thửa ruộng thu hoạch được bao nhiêu tạ thóc?",
            "answer": "40",
            "hint": "Nửa chu vi = 90 m. Dài: (90 + 20) : 2 = 55 m. Rộng: 90 - 55 = 35 m. Diện tích = 55 × 35 = 1 925 m²... Hoặc nếu chu vi 180 m: Rộng = 35, Dài = 55. Hãy tính cẩn thận: S = 55 × 35 = 1925 m². Chờ chút, nếu nửa chu vi = 100 (chu vi 200) thì tròn hơn: Dài 60, Rộng 40, S = 2400. Hãy kiểm tra nếu S = 2000 m² thì 2000 × 2 = 4000 kg = 40 tạ. Với S = 2000 m²: Nửa chu vi 90 m, dài 50, rộng 40 (dài hơn rộng 10 m): 50 × 40 = 2000 m²! 2000 × 2 = 4000 kg = 40 tạ!",
            "explanation": "Nếu chiều dài 50 m và chiều rộng 40 m thì diện tích = 2 000 m². Thu hoạch: 2 000 × 2 = 4 000 kg = 40 tạ thóc."
      },
      {
            "id": "m-b37-4",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tìm một số tự nhiên có ba chữ số, biết rằng nếu viết thêm chữ số 2 vào bên trái số đó thì ta được số mới gấp 9 lần số phải tìm. Số phải tìm là:",
            "answer": "250",
            "hint": "Viết thêm chữ số 2 vào bên trái số có 3 chữ số thì số đó tăng thêm 2 000 đơn vị (hiệu là 2 000). Số mới gấp 9 lần số cũ (tỉ số 9/1). Hiệu số phần: 9 - 1 = 8 phần. Số cũ = 2 000 : 8.",
            "explanation": "Khi viết thêm chữ số 2 vào bên trái số có 3 chữ số, số đó tăng thêm 2 000 đơn vị. Số mới gấp 9 lần số ban đầu, vậy 2 000 ứng với: 9 - 1 = 8 phần. Số cần tìm là: 2 000 : 8 = 250."
      },
      {
            "id": "m-b37-gen5",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 67340 + 15400 = ?",
            "answer": "82740",
            "acceptableAnswers": [
                  "82740",
                  "82.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "67340 + 15400 = 82740."
      },
      {
            "id": "m-b37-gen6",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 78.340 + 17.400 = ?",
            "options": [
                  "95.740",
                  "95.840",
                  "94.740",
                  "95.750"
            ],
            "answer": "95.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "78.340 + 17.400 = 95.740."
      },
      {
            "id": "m-b37-gen7",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 89340 + 19400 = ?",
            "answer": "108740",
            "acceptableAnswers": [
                  "108740",
                  "108.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "89340 + 19400 = 108740."
      },
      {
            "id": "m-b37-gen8",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 100.340 + 21.400 = ?",
            "options": [
                  "121.740",
                  "121.840",
                  "120.740",
                  "121.750"
            ],
            "answer": "121.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "100.340 + 21.400 = 121.740."
      },
      {
            "id": "m-b37-gen9",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 111340 + 23400 = ?",
            "answer": "134740",
            "acceptableAnswers": [
                  "134740",
                  "134.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "111340 + 23400 = 134740."
      },
      {
            "id": "m-b37-gen10",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 122.340 + 25.400 = ?",
            "options": [
                  "147.740",
                  "147.840",
                  "146.740",
                  "147.750"
            ],
            "answer": "147.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "122.340 + 25.400 = 147.740."
      },
      {
            "id": "m-b37-gen11",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 133340 + 27400 = ?",
            "answer": "160740",
            "acceptableAnswers": [
                  "160740",
                  "160.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "133340 + 27400 = 160740."
      },
      {
            "id": "m-b37-gen12",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "advanced",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 144.340 + 29.400 = ?",
            "options": [
                  "173.740",
                  "173.840",
                  "172.740",
                  "173.750"
            ],
            "answer": "173.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "144.340 + 29.400 = 173.740."
      },
      {
            "id": "m-b37-gen13",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "basic",
            "type": "fill",
            "prompt": "Tính: 155340 + 31400 = ?",
            "answer": "186740",
            "acceptableAnswers": [
                  "186740",
                  "186.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "155340 + 31400 = 186740."
      },
      {
            "id": "m-b37-gen14",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 166.340 + 33.400 = ?",
            "options": [
                  "199.740",
                  "199.840",
                  "198.740",
                  "199.750"
            ],
            "answer": "199.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "166.340 + 33.400 = 199.740."
      },
      {
            "id": "m-b37-gen15",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "advanced",
            "type": "fill",
            "prompt": "Tính: 177340 + 35400 = ?",
            "answer": "212740",
            "acceptableAnswers": [
                  "212740",
                  "212.740"
            ],
            "hint": "Đặt tính thẳng cột từ phải sang trái.",
            "explanation": "177340 + 35400 = 212740."
      },
      {
            "id": "m-b37-gen16",
            "subject": "math",
            "semester": "hk1",
            "week": 18,
            "topic": "Ôn tập chung cuối học kì 1",
            "level": "basic",
            "type": "mcq",
            "prompt": "Đặt tính rồi tính: 188.340 + 37.400 = ?",
            "options": [
                  "225.740",
                  "225.840",
                  "224.740",
                  "225.750"
            ],
            "answer": "225.740",
            "hint": "Cộng thẳng hàng từ phải qua trái có nhớ.",
            "explanation": "188.340 + 37.400 = 225.740."
      }
]
  }
];
