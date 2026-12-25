const cuaToi = () => hoSo && tinhThanSo(hoSo.ten || '', hoSo.ngaySinh);
function veTrang() {
  const t = cuaToi();
  $('#ds-so').innerHTML = Object.entries(SO).map(([n, s]) => `<li${t?.duongDoi === Number(n) ? ' class="cua-toi"' : ''}>
    <p class="so-vua">${n}</p>
    <div><h3>${s.ten}${t?.duongDoi === Number(n) ? ' <small>Đường đời của bạn</small>' : ''}</h3><p>${s.manh}</p><p><b>Điểm mù:</b> ${s.mu}</p><p><b>Bẫy hay gặp:</b> ${thuong(s.bay)}.</p></div></li>`).join('');
  $('#ds-nam').innerHTML = Object.entries(NAM_CA_NHAN).map(([n, x]) => `<tr${t?.namCaNhan === Number(n) ? ' class="hop"' : ''}><th scope="row">${n}</th><td><b>${x[0]}</b>${t?.namCaNhan === Number(n) ? ` (năm ${t.namNay} của bạn)` : ''}</td><td>${x[1]}</td></tr>`).join('');
}
$('#bang-chu').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<tr><th scope="row">${n}</th><td>${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter((c) => giaTriChu(c.toLowerCase()) === n).join('  ')}</td></tr>`).join('');
veTrang();
