// Dùng chung cho mọi trang: lưu trữ, vẽ hào, đọc quẻ.
const $ = (s, g = document) => g.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const itChuyenDong = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Lưu trữ ---------- */
const kho = {
  doc(k, macDinh) { try { return JSON.parse(localStorage.getItem('gieoque.' + k)) ?? macDinh; } catch { return macDinh; } },
  ghi(k, v) { try { localStorage.setItem('gieoque.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
let hoSo, queHienTai, lichSu;
function docKho() {
  hoSo = kho.doc('hoSo', null); // { ten?, ngaySinh, gioi? }; chưa có tên khi mới điền ở trang Phong thủy
  queHienTai = kho.doc('que', null); // { id, linhVuc, cauHoi, tung: [6..9] × 6, duongDoi, namCaNhan }
  lichSu = kho.doc('lichSu', []);
}
docKho();
// Bấm Back có thể hiện lại trang cũ còn trong bộ nhớ: đọc lại dữ liệu rồi vẽ lại.
addEventListener('pageshow', (e) => { if (e.persisted) { docKho(); veTrang?.(); } });
// Tab khác vừa lưu hoặc xóa lịch sử: cập nhật để không ghi đè lên nhau.
addEventListener('storage', () => { hoSo = kho.doc('hoSo', null); lichSu = kho.doc('lichSu', []); });

const veHao = (hao, dong = []) => `<span class="que-hinh" role="img" aria-label="Sáu hào từ dưới lên: ${[...hao].map((h) => (h === '1' ? 'dương' : 'âm')).join(', ')}">${
  [...hao].map((h, i) => `<i class="${h === '1' ? 'duong' : 'am'}${dong[i] ? ' dong' : ''}"></i>`).join('')}</span>`;
const docQue = (tung) => ({
  que: timQue(tung.map((v) => v % 2).join('')),
  dong: tung.map((v) => v === 6 || v === 9),
  bien: timQue(tung.map((v) => (v === 6 ? 1 : v === 9 ? 0 : v % 2)).join('')),
});
const homNayISO = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const TEN_HAO = { 6: 'Lão âm', 7: 'Thiếu dương', 8: 'Thiếu âm', 9: 'Lão dương' };
const layQuai = (ba) => Object.keys(BAT_QUAI).find((k) => BAT_QUAI[k].hao === ba);
const thuong = (s) => s[0].toLowerCase() + s.slice(1);
