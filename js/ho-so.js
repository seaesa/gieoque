const nhipChu = { nhanh: 'quyết nhanh, làm trước rồi chỉnh sau', cham: 'cân nhắc lâu, muốn chắc rồi mới đi' };

function ketHop(t) {
  const [a, b] = [SO[t.duongDoi], SO[t.vanMenh]];
  const nam = `Năm cá nhân ${t.namCaNhan} là thời tiết của năm nay: ${NAM_CA_NHAN[t.namCaNhan][0].toLowerCase()}.`;
  if (t.duongDoi === t.vanMenh) return `Hai con số trùng nhau, nên điểm mạnh của bạn rõ gấp đôi và điểm mù cũng vậy. ${nam}`;
  if (a.nhip === b.nhip) return `Cả hai con số cùng khiến bạn ${nhipChu[a.nhip]}. Đó là thế mạnh ổn định, và cũng là chỗ bạn ít khi tự nghi ngờ. ${nam}`;
  return `Đường đời khiến bạn ${nhipChu[a.nhip]}, còn vận mệnh lại kéo về phía ${nhipChu[b.nhip]}. Cảm giác giằng co đó là bình thường: dùng nhịp chậm để chọn, nhịp nhanh để làm. ${nam}`;
}

function veDongDoi(t) {
  const het = Math.max(82, t.tuoi + 6);
  const nay = (x) => t.tuoi >= x.tu && (x.den === null || t.tuoi < x.den);
  const tuoiChu = (x) => (x.den === null ? `(từ ${x.tu} tuổi)` : `(${x.tu} đến ${x.den} tuổi)`);
  const hang = (ds) => ds.map((x) => `<span class="doan${nay(x) ? ' nay' : ''}" style="flex-grow:${(x.den ?? het) - x.tu}">${x.so}</span>`).join('');
  const list = (ds, ten) => ds.map((x, i) => `<li${nay(x) ? ' class="nay"' : ''}><b>${ten[i]}, số ${x.so}</b> <span>${tuoiChu(x)}</span><br>${SO[x.so].gd[0].toUpperCase() + SO[x.so].gd.slice(1)}.</li>`).join('');
  return `<section class="khung dong-doi">
    <h2>Bốn đỉnh cao và ba chu kỳ lớn</h2>
    <p class="dan">Đỉnh cao là bài học và cơ hội của từng chặng. Chu kỳ lớn là bối cảnh nền phía sau. Phần tô đậm là chặng bạn đang đi, ở tuổi ${t.tuoi}.</p>
    <div class="truc" aria-hidden="true">
      <div class="truc-ten">Đỉnh cao</div><div class="truc-hang">${hang(t.dinh)}</div>
      <div class="truc-ten">Chu kỳ</div><div class="truc-hang thap">${hang(t.chuKy)}</div>
      <div class="truc-ten"></div><div class="truc-moc">
        ${[...new Set([0, t.dinh[0].den, t.dinh[1].den, t.dinh[2].den, t.chuKy[1].den])].filter((m) => Math.abs(m - t.tuoi) > 3).map((m) => `<span style="left:${m / het * 100}%">${m}</span>`).join('')}
        <span class="toi" style="left:${t.tuoi / het * 100}%">${t.tuoi} tuổi</span></div>
    </div>
    <div class="hai-cot">
      <ol class="chang">${list(t.dinh, ['Đỉnh thứ nhất', 'Đỉnh thứ hai', 'Đỉnh thứ ba', 'Đỉnh thứ tư'])}</ol>
      <ol class="chang">${list(t.chuKy, ['Chu kỳ gieo hạt', 'Chu kỳ lớn lên', 'Chu kỳ gặt hái'])}</ol>
    </div>
  </section>`;
}

function veHomNay() {
  const d = new Date(), [y, m, n] = [d.getFullYear(), d.getMonth() + 1, d.getDate()];
  const { am, canChi: ngay, gioTot } = lichNgay(y, m, n), gio = d.getHours();
  const dangLa = (g) => (g.tu > g.den ? gio >= g.tu || gio < g.den : gio >= g.tu && gio < g.den);
  let rieng = '<h2>Ngày của riêng bạn</h2><p class="lon">Điền ngày sinh ở trên để biết ngày cá nhân, tức là hôm nay hợp mở việc mới, lắng nghe hay khép lại.</p>';
  if (hoSo) {
    const so = ngayCaNhan(tinhThanSo(hoSo.ten || '', hoSo.ngaySinh).namCaNhan, m, n);
    rieng = `<h2>Ngày cá nhân ${so}: ${NAM_CA_NHAN[so][0].toLowerCase()}</h2><p class="lon">${NGAY_CA_NHAN[so]}</p>`;
  }
  $('#hom-nay').innerHTML = `
    <div class="to-lich">
      <p class="tl-thang">Tháng ${m} năm ${y}</p>
      <p class="tl-ngay">${n}</p>
      <p class="tl-thu">${d.toLocaleDateString('vi-VN', { weekday: 'long' })}</p>
      <p class="tl-am"><b>${am.ngay} tháng ${am.thang}${am.nhuan ? ' nhuận' : ''}</b> âm lịch<br>Ngày ${ngay}, năm ${canChi(am.nam)}</p>
    </div>
    <div>${rieng}
      <h3>Giờ hoàng đạo hôm nay</h3>
      <ul class="gio">${gioTot.map((g) => `<li${dangLa(g) ? ' class="nay"' : ''}><b>${g.ten}</b> ${g.tu} đến ${g.den} giờ${dangLa(g) ? ', đang là giờ này' : ''}</li>`).join('')}</ul>
    </div>`;
}

function veHoSo() {
  veHomNay();
  const f = $('#form-ho-so');
  f.ngaySinh.max = homNayISO();
  if (hoSo) f.ngaySinh.value = hoSo.ngaySinh;
  if (!hoSo?.ten) {
    $('#canh-chu').innerHTML = `<h1>Gieo một quẻ, nhìn rõ một việc.</h1>
      <p>Kinh Dịch cho bạn một góc nhìn. Thần số học chỉ ra thói quen khi bạn quyết định. Phần chọn vẫn là của bạn.</p>`;
    return;
  }
  f.ten.value = hoSo.ten;
  f.querySelector('button').textContent = 'Cập nhật hồ sơ';
  const t = tinhThanSo(hoSo.ten, hoSo.ngaySinh);
  const s = SO[t.duongDoi];
  $('#canh-chu').innerHTML = `<p class="chao">Chào ${esc(hoSo.ten)}</p>
    <h1>Đường đời ${t.duongDoi}: ${s.ten}</h1>`;
  const nho = [['Linh hồn', t.linhHon, 'điều bạn khao khát bên trong'], ['Nhân cách', t.nhanCach, 'điều người khác thấy đầu tiên'], ['Ngày sinh', t.ngaySinh, 'món quà mang theo']];
  $('#kq-ho-so').innerHTML = `
    <section class="khung chu-dao">
      <div class="so-lon">${t.duongDoi}</div>
      <div><h2>Điểm mạnh</h2><p>${s.manh}</p></div>
      <div><h2>Điểm mù hành vi</h2><p>${s.mu}</p><p>Bẫy hay gặp: <b>${s.bay.toLowerCase()}</b>.</p></div>
    </section>
    <section class="khung bo-ba">
      <h2>Khi ba con số đi cùng nhau</h2>
      <p class="dan">${ketHop(t)}</p>
      <dl>
        <div><dt>Vận mệnh</dt><dd class="so-vua">${t.vanMenh}</dd><dd><b>${SO[t.vanMenh].ten}.</b> ${SO[t.vanMenh].vm}</dd></div>
        <div><dt>Năm cá nhân ${t.namNay}</dt><dd class="so-vua">${t.namCaNhan}</dd><dd><b>${NAM_CA_NHAN[t.namCaNhan][0]}.</b> ${NAM_CA_NHAN[t.namCaNhan][1]}</dd></div>
      </dl>
      <ul class="so-nho">${nho.filter((x) => x[1]).map(([ten, so, y]) => `<li><b>${ten} ${so}</b>, ${y}: ${SO[so].ten.toLowerCase()}.</li>`).join('')}</ul>
    </section>
    ${veDongDoi(t)}
    <div class="khung"><a class="nut" href="/gieo-que">Sang bước gieo quẻ</a></div>`;
}

$('#form-ho-so').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target, ten = f.ten.value.trim();
  if (!chuCai(ten).length) { $('#loi-ho-so').textContent = 'Tên cần có ít nhất một chữ cái.'; f.ten.focus(); return; }
  $('#loi-ho-so').textContent = '';
  hoSo = { ...hoSo, ten, ngaySinh: f.ngaySinh.value };
  if (!kho.ghi('hoSo', hoSo)) $('#loi-ho-so').textContent = 'Trình duyệt đang chặn lưu trữ, lần sau bạn sẽ phải nhập lại.';
  veHoSo();
  $('#kq-ho-so').scrollIntoView({ behavior: itChuyenDong.matches ? 'auto' : 'smooth' });
});

$('#mo-dau').innerHTML = Object.entries(CAU_HOI).map(([k, [c]]) => `<li><a href="/gieo-que?linh-vuc=${k}"><span>${LINH_VUC[k]}</span> ${c}</a></li>`).join('');

/* ---------- Ví dụ mẫu ---------- */
{
  const q = QUE[26], s = SO[4], [buoc, hoi] = BUOC_DAU.congviec[q.the];
  $('#vi-du').innerHTML = `<div class="vd-hinh">${veHao(q.hao)}<p class="ten-que">${q.ten}</p><p>${q.tuong}</p></div>
    <dl>
      <div><dt>Kinh Dịch nhìn tình huống</dt><dd>${q.linhVuc.congviec}</dd></div>
      <div><dt>Thần số học nhìn người hỏi</dt><dd>${s.ten}. ${s.manh} Điểm mù: ${s.mu[0].toLowerCase() + s.mu.slice(1)}</dd></div>
      <div><dt>Tâm lý hành vi gọi tên cái bẫy</dt><dd>${s.bay}. ${s.bayRo}</dd></div>
      <div><dt>Phong thủy chọn chỗ ngồi nghĩ</dt><dd>Quay mặt về hướng hợp tuổi, lưng có tường, tránh ngồi đối thẳng cửa.</dd></div>
      <div class="vd-chot"><dt>Rồi bạn làm và tự quyết</dt><dd>${buoc} Câu hỏi để lại: “${hoi}”</dd></div>
    </dl>`;
  const vd = luanSo('0912345678', 4, 'Thổ').que;
  $('#cc-so').innerHTML = `<p>0912 345 678</p>${veHao(vd.hao)}<p class="ten-que">${vd.ten}</p>`;
}

const veTrang = veHoSo;
veTrang();
