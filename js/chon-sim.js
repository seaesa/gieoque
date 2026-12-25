$('#form-sim').addEventListener('submit', (e) => {
  e.preventDefault();
  const dong = e.target.so.value.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
  const hong = dong.filter((s) => !chuanSoDT(s));
  const so = [...new Set(dong.map(chuanSoDT).filter(Boolean))];
  $('#loi-sim').textContent = hong.length ? `Chưa đọc được: ${hong.join(', ')}. Số di động Việt Nam có 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.` : '';
  const dd = hoSo && tinhThanSo(hoSo.ten || '', hoSo.ngaySinh).duongDoi;
  const hanh = hoSo && napAm(namAmLich(hoSo.ngaySinh)).split(' ').pop();
  const kq = so.map((s) => luanSo(s, dd, hanh)).sort((a, b) => b.tongDiem - a.tongDiem);
  $('#kq-sim').innerHTML = !kq.length ? '' : `<h2>${kq.length > 1 ? `Hợp nhất: ${kq[0].so.replace(/(\d{4})(\d{3})/, '$1 $2 ')}` : 'Kết quả'}</h2>
    ${hoSo ? '' : '<p class="nhac">Chưa có hồ sơ nên điểm hợp tuổi chỉ là tạm tính. <a href="/">Điền hồ sơ</a></p>'}
    <ol>${kq.map((k) => `<li>
      <div class="sim-dau">${veHao(k.que.hao)}<div><p class="sim-so">${k.so.replace(/(\d{4})(\d{3})/, '$1 $2 ')}</p><p>${k.que.ten}. ${k.que.loiKhuyen}</p></div><p class="diem"><b>${k.tongDiem}</b>/100</p></div>
      <dl>${k.diem.map((d) => `<div><dt>${d.ten}</dt><dd class="d">${d.d}/${d.toiDa}</dd><dd>${d.ro}</dd></div>`).join('')}</dl></li>`).join('')}</ol>
    <p class="ghi-chu">Điểm là cách trang này gộp bốn yếu tố để dễ so sánh, không phải thang đo chuẩn. Số dễ nhớ và có giấy tờ chính chủ vẫn quan trọng hơn.</p>`;
});

$('#bang-so').innerHTML = HANH_SO.map((h, i) => `<tr><th scope="row">${i}</th><td>${i ? SO[i].ten : 'Khoảng trống'}</td><td>${i ? SO[i].gd : 'để ngỏ, làm mạnh thêm số đứng cạnh'}</td><td>${h}</td><td>${i % 2 ? 'Dương' : 'Âm'}</td></tr>`).join('');

// Điểm tính theo hồ sơ lúc bấm nút, nên quay lại trang không cần vẽ gì.
const veTrang = null;
