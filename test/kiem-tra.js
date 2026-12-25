// Chạy: node test/kiem-tra.js
const assert = require('node:assert/strict');
const { QUE, timQue, LINH_VUC, BUOC_DAU, THE } = require('../js/que.js');
const T = require('../js/tinh-toan.js');

// 64 quẻ: đủ, không trùng, không ô trống
assert.equal(QUE.length, 64);
assert.equal(new Set(QUE.map((q) => q.hao)).size, 64);
assert.equal(new Set(QUE.map((q) => q.ten)).size, 64);
for (const q of QUE) {
  assert.match(q.hao, /^[01]{6}$/, q.ten);
  assert.ok(THE[q.the] && [1, 2, 3].includes(q.muc), q.ten);
  for (const k of ['han', 'tuong', 'banChat', 'loiKhuyen', 'trietLy']) assert.ok(q[k], `${q.ten} thiếu ${k}`);
  for (const k in LINH_VUC) assert.ok(q.linhVuc[k]?.length > 20, `${q.ten} thiếu ${k}`);
}
// Trật tự Văn Vương: mỗi cặp là quẻ đảo ngược của nhau, quẻ đối xứng thì đổi toàn bộ âm dương
for (let i = 0; i < 64; i += 2) {
  const [a, b] = [QUE[i].hao, QUE[i + 1].hao];
  const dao = [...a].reverse().join('');
  assert.equal(b, dao !== a ? dao : [...a].map((c) => 1 - c).join(''), `${QUE[i].ten} / ${QUE[i + 1].ten}`);
}
assert.equal(timQue('111000').ten, 'Địa Thiên Thái');
assert.equal(timQue('101010').ten, 'Thủy Hỏa Ký Tế');
for (const k in LINH_VUC) for (const t in THE) assert.equal(BUOC_DAU[k][t].length, 2);

// Thần số học
const d = new Date(2026, 11, 25);
let s = T.tinhThanSo('Nguyễn Văn Đức', '1990-05-15', d);
assert.equal(s.duongDoi, 3); // 5 + 6 + 1 = 12
assert.equal(s.namCaNhan, 3); // 5 + 6 + 10 = 21
assert.equal(s.tuoi, 36);
assert.deepEqual(s.dinh.map((x) => [x.so, x.den]), [[11, 33], [7, 42], [9, 51], [6, null]]);
assert.deepEqual(s.chuKy.map((x) => x.so), [5, 6, 1]);
assert.equal(T.tinhThanSo('A', '1992-11-29', d).duongDoi, 7); // 11 + 11 + 3 = 25
// Số Master không bị rút tiếp
assert.equal(T.tinhThanSo('A', '1980-01-01', d).duongDoi, 11); // 1 + 1 + 9
assert.equal(T.tinhThanSo('A', '1980-02-29', d).duongDoi, 22); // 2 + 11 + 9
assert.equal(T.tinhThanSo('A', '2009-11-29', d).duongDoi, 33); // 11 + 11 + 11
// Dấu tiếng Việt không làm đổi kết quả
assert.equal(s.vanMenh, 7); // 32 + 10 + 10 = 52
assert.equal(T.tinhThanSo('nguyen van duc', '1990-05-15', d).vanMenh, 7);
for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33]) assert.ok(T.SO[n].bayRo && T.SO[n].buoc);

// Tuổi âm lịch, kể cả năm 1985 khi Tết Việt Nam sớm hơn Trung Quốc một tháng
assert.equal(T.namAmLich('1990-01-15'), 1989);
assert.equal(T.namAmLich('1990-05-15'), 1990);
assert.equal(T.namAmLich('1985-01-20'), 1984);
assert.equal(T.namAmLich('1985-01-21'), 1985);
assert.equal(T.namAmLich('1985-02-20'), 1985);
assert.equal(T.canChi(1990), 'Canh Ngọ');
assert.equal(T.napAm(1990), 'Lộ Bàng Thổ');
assert.equal(T.napAm(1975), 'Đại Khê Thủy');

// Bát trạch
assert.equal(T.batTrach(1990, 'nam').cung, 'Khảm');
assert.equal(T.batTrach(1990, 'nu').cung, 'Cấn');
assert.equal(T.batTrach(2000, 'nam').cung, 'Ly');
assert.equal(T.batTrach(2000, 'nu').cung, 'Càn');
const huong = (nam, gioi) => T.batTrach(nam, gioi).huong.slice().sort((x, y) => x.bac - y.bac).map((h) => h.ten).join(', ');
assert.equal(huong(1990, 'nam'), 'Đông Nam, Đông, Nam, Bắc, Tây, Tây Bắc, Đông Bắc, Tây Nam');
assert.equal(huong(2000, 'nu'), 'Tây, Đông Bắc, Tây Nam, Tây Bắc, Đông Nam, Bắc, Đông, Nam');

// Tuổi làm nhà: sinh 1990, năm 2026 là 37 tuổi mụ
assert.deepEqual(T.tuoiLamNha(1990, 2026), { nam: 2026, tuoiMu: 37, kimLau: true, hoangOc: false, tamTai: false });
assert.equal(T.tuoiLamNha(1990, 2028).tamTai, true); // Ngọ gặp Thân

// Số điện thoại
assert.equal(T.chuanSoDT('+84 912 345 678'), '0912345678');
assert.equal(T.chuanSoDT('091234567'), null);
const p = T.luanSo('0912345678', 7, 'Thổ');
assert.equal(p.que.ten, 'Sơn Thủy Mông');
assert.equal(p.soChu, 9);
assert.ok(p.tongDiem <= 100);
console.log('Đạt tất cả kiểm tra.');
