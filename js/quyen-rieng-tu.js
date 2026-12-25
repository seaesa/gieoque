// Xóa cần hai lần bấm vì không khôi phục được.
$('#nut-xoa').addEventListener('click', (e) => {
  const nut = e.target;
  if (!nut.dataset.chac) { nut.dataset.chac = 1; nut.textContent = 'Bấm lần nữa để xóa hẳn'; return; }
  for (const k of ['hoSo', 'que', 'lichSu']) localStorage.removeItem('gieoque.' + k);
  nut.disabled = true; nut.textContent = 'Đã xóa';
  $('#kq-xoa').textContent = 'Hồ sơ, quẻ gần nhất và lịch sử đã được xóa khỏi trình duyệt này.';
});
const veTrang = null;
