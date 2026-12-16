// scripts/build_huge_math_bank.mjs
import fs from 'fs';
import path from 'path';

const lessonsMeta = [
  { num: 1, title: 'Bài 1. Ôn tập các số đến 100 000', page: 4, week: 1, topic: 'Số có nhiều chữ số', summary: 'Đọc, viết, xác định cấu tạo số đến 100 000, số liền trước, số liền sau và so sánh các số.' },
  { num: 2, title: 'Bài 2. Ôn tập các phép tính trong phạm vi 100 000', page: 7, week: 1, topic: 'Phép tính phạm vi 100 000', summary: 'Rèn luyện đặt tính rồi tính phép cộng, trừ, nhân với số có một chữ số và phép chia trong phạm vi 100 000.' },
  { num: 3, title: 'Bài 3. Số chẵn, số lẻ', page: 10, week: 2, topic: 'Số chẵn, số lẻ', summary: 'Nhận biết số chẵn có chữ số tận cùng là 0, 2, 4, 6, 8 và số lẻ có tận cùng là 1, 3, 5, 7, 9; tính chất chẵn lẻ.' },
  { num: 4, title: 'Bài 4. Biểu thức chứa chữ', page: 12, week: 2, topic: 'Biểu thức chứa chữ', summary: 'Làm quen với biểu thức chứa một chữ và cách tính giá trị biểu thức khi thay chữ bằng số cụ thể.' },
  { num: 5, title: 'Bài 5. Giải bài toán có ba bước tính', page: 15, week: 3, topic: 'Bài toán ba bước tính', summary: 'Rèn luyện kĩ năng đọc hiểu đề bài toán thực tế, phân tích các đại lượng và giải bài toán bằng 3 phép tính liên tiếp.' },
  { num: 6, title: 'Bài 6. Luyện tập chung', page: 18, week: 3, topic: 'Luyện tập chung chủ đề 1', summary: 'Củng cố toàn bộ kiến thức về cấu tạo số đến 100 000, số chẵn lẻ, biểu thức chứa chữ và giải toán ba bước tính.' },
  { num: 7, title: 'Bài 7. Đo góc, đơn vị đo góc', page: 21, week: 4, topic: 'Đo góc', summary: 'Làm quen với đơn vị đo góc là độ (°), cách đặt thước đo góc có tâm trùng đỉnh góc và đọc số đo góc.' },
  { num: 8, title: 'Bài 8. Góc nhọn, góc tù, góc bẹt', page: 23, week: 4, topic: 'Góc nhọn, góc tù, góc bẹt', summary: 'Nhận biết góc nhọn bé hơn góc vuông (dưới 90°), góc tù (90° đến 180°), góc bẹt bằng 2 góc vuông (180°).' },
  { num: 9, title: 'Bài 9. Luyện tập chung', page: 27, week: 4, topic: 'Luyện tập góc và hình học', summary: 'Rèn luyện đo góc bằng thước đo độ, nhận dạng các loại góc trên các hình tứ giác, tam giác thực tế.' },
  { num: 10, title: 'Bài 10. Số có sáu chữ số. Số 1 000 000', page: 29, week: 5, topic: 'Số có sáu chữ số và 1 000 000', summary: 'Đọc, viết các số có sáu chữ số và số 1 000 000 (một triệu = mười trăm nghìn).' },
  { num: 11, title: 'Bài 11. Hàng và lớp', page: 32, week: 5, topic: 'Hàng và lớp', summary: 'Phân biệt lớp đơn vị và lớp nghìn; xác định giá trị chữ số theo hàng và lớp.' },
  { num: 12, title: 'Bài 12. Các số trong phạm vi lớp triệu', page: 36, week: 6, topic: 'Lớp triệu', summary: 'Nhận biết lớp triệu gồm hàng triệu, hàng chục triệu, hàng trăm triệu. Đọc và viết các số lớn đến hàng trăm triệu.' },
  { num: 13, title: 'Bài 13. Làm tròn số đến hàng trăm nghìn', page: 39, week: 6, topic: 'Làm tròn số', summary: 'Quy tắc làm tròn số đến hàng trăm nghìn: quan sát chữ số hàng chục nghìn để làm tròn tăng hay giữ nguyên.' },
  { num: 14, title: 'Bài 14. So sánh các số có nhiều chữ số', page: 40, week: 7, topic: 'So sánh số có nhiều chữ số', summary: 'So sánh số lượng chữ số và so sánh từng hàng từ trái sang phải giữa các số có nhiều chữ số.' },
  { num: 15, title: 'Bài 15. Làm quen với dãy số tự nhiên', page: 42, week: 7, topic: 'Dãy số tự nhiên', summary: 'Dãy số tự nhiên 0, 1, 2, 3... có số 0 bé nhất, không có số lớn nhất, hai số liên tiếp hơn kém nhau 1 đơn vị.' },
  { num: 16, title: 'Bài 16. Luyện tập chung', page: 44, week: 7, topic: 'Luyện tập số tự nhiên và lớp triệu', summary: 'Ôn tập tổng hợp về đọc viết số lớp triệu, so sánh số, làm tròn số và dãy số tự nhiên.' },
  { num: 17, title: 'Bài 17. Yến, tạ, tấn', page: 47, week: 8, topic: 'Yến, tạ, tấn', summary: 'Nắm vững các đơn vị đo khối lượng: 1 yến = 10 kg; 1 tạ = 100 kg; 1 tấn = 1 000 kg và cách chuyển đổi giữa chúng.' },
  { num: 18, title: 'Bài 18. Đề-xi-mét vuông, mét vuông, mi-li-mét vuông', page: 51, week: 8, topic: 'Diện tích dm2, m2, mm2', summary: 'Nhận biết các đơn vị đo diện tích dm², m², mm² và cách chuyển đổi, giải toán diện tích phòng, gạch lát nền.' },
  { num: 19, title: 'Bài 19. Giây, thế kỉ', page: 55, week: 9, topic: 'Giây, thế kỉ', summary: 'Nhận biết 1 phút = 60 giây; 1 thế kỉ = 100 năm. Cách xác định năm thuộc thế kỉ nào theo lịch sử.' },
  { num: 20, title: 'Bài 20. Thực hành và trải nghiệm sử dụng một số đơn vị đo đại lượng', page: 57, week: 9, topic: 'Thực hành đo đại lượng', summary: 'Áp dụng các đơn vị khối lượng (yến, tạ, tấn), diện tích (m², dm²) và thời gian vào đời sống.' },
  { num: 21, title: 'Bài 21. Luyện tập chung', page: 61, week: 9, topic: 'Luyện tập tổng hợp đo lường', summary: 'Tổng hợp rèn luyện chuyển đổi, so sánh và tính toán với các đơn vị đo khối lượng, diện tích, thời gian.' },
  { num: 22, title: 'Bài 22. Phép cộng các số có nhiều chữ số', page: 63, week: 10, topic: 'Phép cộng các số có nhiều chữ số', summary: 'Rèn luyện kĩ năng đặt tính và thực hiện phép cộng các số có từ 5 đến 7 chữ số từ phải sang trái có nhớ.' },
  { num: 23, title: 'Bài 23. Phép trừ các số có nhiều chữ số', page: 65, week: 10, topic: 'Phép trừ các số có nhiều chữ số', summary: 'Rèn luyện kĩ năng đặt tính và thực hiện phép trừ các số có nhiều chữ số từ phải sang trái có nhớ.' },
  { num: 24, title: 'Bài 24. Tính chất giao hoán và kết hợp của phép cộng', page: 67, week: 11, topic: 'Tính chất giao hoán và kết hợp', summary: 'Quy tắc a + b = b + a; (a + b) + c = a + (b + c); vận dụng nhóm các cặp số tròn chục, tròn trăm để tính nhanh.' },
  { num: 25, title: 'Bài 25. Tìm hai số biết tổng và hiệu của hai số đó', page: 70, week: 11, topic: 'Tìm hai số khi biết tổng và hiệu', summary: 'Công thức ghi nhớ: Số lớn = (Tổng + Hiệu) : 2; Số bé = (Tổng - Hiệu) : 2.' },
  { num: 26, title: 'Bài 26. Luyện tập chung', page: 72, week: 11, topic: 'Luyện tập tổng hiệu và phép tính', summary: 'Củng cố tổng hợp bài toán tổng - hiệu kết hợp các tính chất giao hoán, kết hợp của phép cộng.' },
  { num: 27, title: 'Bài 27. Hai đường thẳng vuông góc', page: 76, week: 12, topic: 'Hai đường thẳng vuông góc', summary: 'Hai đường thẳng cắt nhau tạo thành 4 góc vuông có chung đỉnh. Dùng ê-ke để kiểm tra và vẽ vuông góc.' },
  { num: 28, title: 'Bài 28. Thực hành và trải nghiệm vẽ hai đường thẳng vuông góc', page: 79, week: 12, topic: 'Thực hành vẽ vuông góc', summary: 'Dùng thước kẻ và ê-ke để vẽ đường vuông góc đi qua một điểm cho trước.' },
  { num: 29, title: 'Bài 29. Hai đường thẳng song song', page: 81, week: 13, topic: 'Hai đường thẳng song song', summary: 'Hai đường thẳng song song là hai đường thẳng không bao giờ cắt nhau dù kéo dài mãi về cả hai phía.' },
  { num: 30, title: 'Bài 30. Thực hành và trải nghiệm vẽ hai đường thẳng song song', page: 84, week: 13, topic: 'Thực hành vẽ song song', summary: 'Dùng thước thẳng và ê-ke vẽ đường thẳng đi qua một điểm và song song với đường thẳng cho trước.' },
  { num: 31, title: 'Bài 31. Hình bình hành, hình thoi', page: 86, week: 14, topic: 'Hình bình hành, hình thoi', summary: 'Nhận biết hình bình hành có 2 cặp cạnh đối diện song song và bằng nhau; hình thoi có 4 cạnh bằng nhau.' },
  { num: 32, title: 'Bài 32. Luyện tập chung', page: 89, week: 14, topic: 'Luyện tập hình học', summary: 'Rèn luyện tổng hợp về đường thẳng vuông góc, song song, góc, hình bình hành và hình thoi.' },
  { num: 33, title: 'Bài 33. Ôn tập các số đến lớp triệu', page: 93, week: 15, topic: 'Ôn tập số đến lớp triệu', summary: 'Tổng kết kiến thức đọc viết số, cấu tạo hàng và lớp, so sánh và làm tròn số đến lớp triệu.' },
  { num: 34, title: 'Bài 34. Ôn tập phép cộng, phép trừ', page: 97, week: 16, topic: 'Ôn tập phép cộng, trừ', summary: 'Ôn tập phép cộng và phép trừ các số có nhiều chữ số, tính chất phép tính và bài toán tổng - hiệu.' },
  { num: 35, title: 'Bài 35. Ôn tập hình học', page: 101, week: 17, topic: 'Ôn tập hình học học kì 1', summary: 'Ôn tập toàn diện các loại góc, hai đường thẳng vuông góc, song song, hình bình hành và hình thoi.' },
  { num: 36, title: 'Bài 36. Ôn tập đo lường', page: 104, week: 17, topic: 'Ôn tập đo lường học kì 1', summary: 'Ôn tập các đơn vị đo khối lượng (yến, tạ, tấn), diện tích (m², dm², mm²) và thời gian (giây, thế kỉ).' },
  { num: 37, title: 'Bài 37. Ôn tập chung', page: 106, week: 18, topic: 'Ôn tập chung cuối học kì 1', summary: 'Đề ôn tập tổng hợp toàn diện kiến thức học kì 1 theo chuẩn mục lục Vở thực hành Toán 4 Kết nối tri thức.' }
];

console.log(`Loaded ${lessonsMeta.length} lesson metadata records.`);
