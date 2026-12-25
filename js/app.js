const $ = (s, g = document) => g.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const itChuyenDong = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Lưu trữ ---------- */
const kho = {
  doc(k, macDinh) { try { return JSON.parse(localStorage.getItem('gieoque.' + k)) ?? macDinh; } catch { return macDinh; } },
  ghi(k, v) { try { localStorage.setItem('gieoque.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
let hoSo = kho.doc('hoSo', null); // { ten, ngaySinh, gioi? }
let queHienTai = kho.doc('que', null); // { id, linhVuc, cauHoi, tung: [6..9] × 6, duongDoi, namCaNhan }
let lichSu = kho.doc('lichSu', []);

/* ---------- Chuyển màn ---------- */
const MAN = [...document.querySelectorAll('[data-man]')];
function moMan(doiTieuDiem) {
  const ma = MAN.some((m) => m.dataset.man === location.hash.slice(1)) ? location.hash.slice(1) : (hoSo ? 'gieo-que' : 'ho-so');
  const doi = () => {
    for (const m of MAN) m.hidden = m.dataset.man !== ma;
    for (const a of document.querySelectorAll('.dau nav a')) {
      a.hash === '#' + ma ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    }
    ({ 'ho-so': veHomNay, 'gieo-que': veNhacHoSo, 'luan-giai': veLuanGiai, 'phong-thuy': vePhongThuy }[ma] || (() => {}))();
    scrollTo(0, 0);
    if (doiTieuDiem) $('#noi-dung').focus({ preventScroll: true });
  };
  if (!document.startViewTransition || itChuyenDong.matches) return doi();
  document.startViewTransition(doi).ready.catch(() => {}); // bị bỏ qua khi chuyển màn liên tiếp
}
addEventListener('hashchange', () => MAN.some((m) => '#' + m.dataset.man === location.hash) && moMan(true));

const veHao = (hao, dong = []) => `<span class="que-hinh" role="img" aria-label="Sáu hào từ dưới lên: ${[...hao].map((h) => (h === '1' ? 'dương' : 'âm')).join(', ')}">${
  [...hao].map((h, i) => `<i class="${h === '1' ? 'duong' : 'am'}${dong[i] ? ' dong' : ''}"></i>`).join('')}</span>`;

/* ---------- Màn 1: Hồ sơ ---------- */
const homNayISO = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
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
    const so = ngayCaNhan(tinhThanSo(hoSo.ten, hoSo.ngaySinh).namCaNhan, m, n);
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
  if (!hoSo) {
    $('#canh-chu').innerHTML = `<h1>Gieo một quẻ, nhìn rõ một việc.</h1>
      <p>Kinh Dịch cho bạn một góc nhìn. Thần số học chỉ ra thói quen khi bạn quyết định. Phần chọn vẫn là của bạn.</p>`;
    return;
  }
  f.ten.value = hoSo.ten; f.ngaySinh.value = hoSo.ngaySinh;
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
    <div class="khung"><a class="nut" href="#gieo-que">Sang bước gieo quẻ</a></div>`;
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

/* ---------- Màn 2: Gieo quẻ ---------- */
let dangGieo = false;
$('#chon-linh-vuc').innerHTML = Object.entries(LINH_VUC).map(([k, v], i) =>
  `<label><input type="radio" name="linhVuc" value="${k}"${i ? '' : ' checked'}><span>${v}</span></label>`).join('');
function veNhacHoSo() { $('#nhac-ho-so').hidden = !!hoSo; }

// Câu gợi ý theo lĩnh vực. Câu đầu tiên cũng hiện ở trang Hồ sơ.
const CAU_HOI = {
  congviec: ['Có nên nhận dự án mới này không?', 'Có nên nộp đơn nghỉ việc trong ba tháng tới không?', 'Có nên nhận vai trò quản lý lúc này không?'],
  taichinh: ['Có nên xuống tiền cho khoản đầu tư này không?', 'Có nên vay thêm để mở rộng trong quý này không?', 'Có nên giữ tiền mặt thêm sáu tháng không?'],
  nhansu: ['Có nên nói thẳng với đồng nghiệp về chuyện này không?', 'Có nên tuyển người này vào nhóm không?', 'Có nên đứng ra hòa giải lúc này không?'],
  tinhcam: ['Có nên ngỏ lời với người ấy lúc này không?', 'Có nên nối lại liên lạc sau thời gian im lặng không?', 'Tôi nên làm gì để nhà bớt căng thẳng trong tháng này?'],
  cuoi: ['Có nên cưới trong năm tới không?', 'Có nên ra mắt hai gia đình lúc này không?', 'Có nên dọn về ở chung trước khi cưới không?'],
  nha: ['Có nên khởi công xây nhà trong năm tới không?', 'Có nên mua căn nhà đang xem không?', 'Có nên sửa nhà cũ thay vì xây mới không?'],
};
const formGieo = $('#form-gieo');
function veGoiY() {
  $('#goi-y').innerHTML = CAU_HOI[formGieo.linhVuc.value].map((c) => `<li><button type="button">${c}</button></li>`).join('');
}
formGieo.addEventListener('change', (e) => e.target.name === 'linhVuc' && veGoiY());
$('#goi-y').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) { formGieo.cauHoi.value = b.textContent; formGieo.cauHoi.focus(); }
});
$('#mo-dau').innerHTML = Object.entries(CAU_HOI).map(([k, [c]]) => `<li><a href="#gieo-que" data-hoi="${k}"><span>${LINH_VUC[k]}</span> ${c}</a></li>`).join('');
$('#mo-dau').addEventListener('click', (e) => {
  const a = e.target.closest('[data-hoi]');
  if (!a || dangGieo) return;
  formGieo.linhVuc.value = a.dataset.hoi; formGieo.cauHoi.value = CAU_HOI[a.dataset.hoi][0]; veGoiY();
});

const TEN_HAO = { 6: 'Lão âm', 7: 'Thiếu dương', 8: 'Thiếu âm', 9: 'Lão dương' };
const nghi = (ms) => new Promise((r) => setTimeout(r, ms));

// Ngẫu nhiên của trình duyệt trộn với băm FNV-1a từ câu hỏi và thời điểm gieo. Mặt chữ = 3, mặt trơn = 2.
function tungXu(cauHoi) {
  let h = 2166136261;
  for (const c of cauHoi + Date.now()) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  const r = crypto.getRandomValues(new Uint32Array(1))[0] ^ h;
  return [r & 1, (r >>> 1) & 1, (r >>> 2) & 1].map((b) => (b ? 3 : 2));
}

const goc = [0, 0, 0];
function xoayXu(mat) {
  return Promise.all([...document.querySelectorAll('.xu-xoay')].map((el, i) => {
    const tu = goc[i];
    goc[i] = Math.ceil(tu / 360) * 360 + 1440 + (mat[i] === 2 ? 180 : 0);
    const xoay = (y, g, z) => `translateY(${y}) rotateX(${g}deg) rotateZ(${z}deg)`;
    el.style.transform = xoay('0', goc[i], 0);
    if (itChuyenDong.matches) return null;
    return el.animate([
      { transform: xoay('0', tu, 0), easing: 'cubic-bezier(.2,.7,.4,1)' },
      { transform: xoay('-85%', (tu + goc[i]) / 2, 14 - i * 14), offset: 0.48, easing: 'cubic-bezier(.6,0,.8,.5)' },
      { transform: xoay('0', goc[i] - 24, 0), offset: 0.88 },
      { transform: xoay('0', goc[i], 0) },
    ], { duration: 820 + i * 90 }).finished;
  }));
}

$('#form-gieo').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (dangGieo) return;
  if (!hoSo) { $('#nhac-ho-so').hidden = false; $('#nhac-ho-so a').focus(); return; }
  const f = e.target, nut = $('#nut-gieo');
  const cauHoi = f.cauHoi.value.trim();
  if (!cauHoi) { f.cauHoi.value = ''; f.reportValidity(); return; }
  const linhVuc = f.linhVuc.value;
  dangGieo = true; nut.setAttribute('aria-disabled', 'true'); nut.classList.remove('nut-phu');
  $('#lap-hao').innerHTML = ''; $('#lap-ket').innerHTML = '';
  $('#san').classList.add('dang');
  if (innerWidth < 900) $('#san').scrollIntoView({ behavior: itChuyenDong.matches ? 'auto' : 'smooth', block: 'center' });
  const tung = [];
  for (let i = 1; i <= 6; i++) {
    nut.textContent = `Đang gieo hào ${i} trên 6`;
    const mat = tungXu(cauHoi + i);
    await xoayXu(mat);
    const v = mat[0] + mat[1] + mat[2];
    tung.push(v);
    const chu = mat.filter((m) => m === 3).length;
    $('#lap-hao').insertAdjacentHTML('beforeend', `<li><i class="${v % 2 ? 'duong' : 'am'}${v === 6 || v === 9 ? ' dong' : ''}"></i><span>Hào ${i}: ${TEN_HAO[v]} <small>${chu} chữ, ${3 - chu} trơn</small></span></li>`);
    await nghi(itChuyenDong.matches ? 120 : 260);
  }
  const t = tinhThanSo(hoSo.ten, hoSo.ngaySinh);
  queHienTai = { id: Date.now(), linhVuc, cauHoi, tung, duongDoi: t.duongDoi, namCaNhan: t.namCaNhan };
  kho.ghi('que', queHienTai);
  const q = docQue(tung).que;
  $('#lap-ket').innerHTML = `<p class="han" lang="zh-Hant">${q.han}</p><p class="ten-que">${q.ten}</p><a class="nut" href="#luan-giai">Đọc luận giải</a>`;
  $('#san').classList.remove('dang');
  nut.removeAttribute('aria-disabled'); nut.textContent = 'Gieo việc khác'; nut.classList.add('nut-phu');
  dangGieo = false;
});

$('#bon-hao').innerHTML = [[7, '3 trên 8', 'Dương đang vững, giữ nguyên.'], [8, '3 trên 8', 'Âm đang vững, giữ nguyên.'], [9, '1 trên 8', 'Dương tới hạn, sắp thành âm.'], [6, '1 trên 8', 'Âm tới hạn, sắp thành dương.']]
  .map(([v, xs, y]) => `<li><i class="${v % 2 ? 'duong' : 'am'}${v === 6 || v === 9 ? ' dong' : ''}"></i><p><b>${v}, ${TEN_HAO[v].toLowerCase()}</b><br>${y} <span>Xác suất ${xs}.</span></p></li>`).join('');
$('#tra-que').innerHTML = QUE.map((q) => `<li><button type="button" data-so="${q.so}">${veHao(q.hao).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"')}<span>${q.so}. ${q.ten}</span></button></li>`).join('');
$('#tra-que').addEventListener('click', (e) => {
  const b = e.target.closest('[data-so]');
  if (!b) return;
  const q = QUE[b.dataset.so - 1];
  $('#xem-que').innerHTML = `<div class="xq-dau">${veHao(q.hao)}<div><h2 id="xq-ten">${q.ten} <span class="han" lang="zh-Hant">${q.han}</span></h2><p>${q.tuong}</p></div></div>
    <p class="lon">${q.banChat}</p>
    <p><b>Lời khuyên cốt lõi:</b> ${q.loiKhuyen} ${THE[q.the].nghia}</p>
    <dl>${Object.entries(LINH_VUC).map(([k, v]) => `<div><dt>${v}</dt><dd>${q.linhVuc[k]}</dd></div>`).join('')}</dl>
    <form method="dialog"><button class="nut">Đóng</button></form>`;
  $('#xem-que').showModal();
  $('#xem-que').scrollTop = 0;
});

/* ---------- Màn 3: Luận giải ---------- */
const docQue = (tung) => ({
  que: timQue(tung.map((v) => v % 2).join('')),
  dong: tung.map((v) => v === 6 || v === 9),
  bien: timQue(tung.map((v) => (v === 6 ? 1 : v === 9 ? 0 : v % 2)).join('')),
});

const THE_NHIP = {
  nhanh: {
    tien: 'Quẻ này thuận với tính quyết nhanh của bạn, nên rủi ro nằm ở chỗ chạy quá đà. Đặt điểm dừng trước khi xuất phát.',
    cho: 'Quẻ khuyên chờ, còn bản năng của bạn là làm ngay. Cơn sốt ruột sắp tới là dấu hiệu của bẫy, chưa phải của cơ hội.',
    lui: 'Với bạn, lui dễ có cảm giác như thua. Hãy gọi nó đúng tên: giữ lực cho ván đáng chơi hơn.',
    sua: 'Sửa cái cũ kém hấp dẫn hơn mở cái mới, nên bạn sẽ muốn bỏ qua. Đó chính là chỗ cần ở lại.',
  },
  cham: {
    tien: 'Quẻ khuyên tiến, còn bạn quen xem thêm chút nữa. Khi đã có khoảng bảy phần dữ kiện thì nên đi.',
    cho: 'Quẻ này hợp với tính cẩn trọng của bạn. Coi chừng mượn quẻ để trì hoãn: chờ thì phải có ngày hết hạn.',
    lui: 'Bạn dễ ở lại thêm vì ngại làm ai thất vọng. Lui sớm và nói rõ thường tử tế hơn cố rồi kiệt sức.',
    sua: 'Bạn làm tốt việc chỉnh sửa. Chỉ cần tránh sửa mãi mà không chốt.',
  },
};
const CHOT = {
  tien: 'Chốt câu trả lời và nói nó ra với một người.',
  cho: 'Ghi ngày xem lại và điều kiện để bạn tiến, rồi thôi nghĩ về nó đến ngày đó.',
  lui: 'Báo quyết định dừng hoặc giảm cho người liên quan, ngắn gọn và tử tế.',
  sua: 'Hoàn tất một chỗ sửa nhỏ và xem điều gì thay đổi.',
};

function gocPhongThuy(r) {
  if (r.linhVuc === 'nha') {
    const h = tuoiLamNha(namAmLich(hoSo.ngaySinh), new Date().getFullYear());
    const pham = [h.kimLau && 'Kim Lâu', h.hoangOc && 'Hoang Ốc', h.tamTai && 'Tam Tai'].filter(Boolean);
    return `Năm ${h.nam} bạn ${h.tuoiMu} tuổi mụ, ${pham.length ? `phạm ${pham.join(', ')} theo cách tính truyền thống` : 'không phạm Kim Lâu, Hoang Ốc hay Tam Tai'}. <a href="#phong-thuy">Xem năm và hướng làm nhà</a>`;
  }
  if (!hoSo.gioi) return 'Muốn biết hướng ngồi hợp tuổi để suy nghĩ và làm việc? <a href="#phong-thuy">Xem hướng của bạn</a>';
  const h = batTrach(namAmLich(hoSo.ngaySinh), hoSo.gioi).huong.find((x) => x.bac === (r.linhVuc === 'tinhcam' || r.linhVuc === 'cuoi' ? 3 : 1));
  return `Khi ngồi nghĩ về việc này, thử quay mặt về hướng <b>${h.ten}</b> (${h.sao} của bạn). <a href="#phong-thuy">Xem đủ tám hướng</a>`;
}

function veLuanGiai() {
  veLichSu();
  const o = $('#kq-que'), r = queHienTai;
  if (!r || !hoSo) {
    o.innerHTML = `<div class="khung trong"><h1>Chưa có quẻ nào để luận</h1><p class="dan">Gieo một quẻ cho việc bạn đang phân vân, kết quả sẽ hiện ở đây.</p>
      <a class="nut" href="${hoSo ? '#gieo-que' : '#ho-so'}">${hoSo ? 'Gieo quẻ' : 'Điền hồ sơ trước'}</a></div>`;
    return;
  }
  const { que: q, dong, bien } = docQue(r.tung);
  const s = SO[r.duongDoi], nam = NAM_CA_NHAN[r.namCaNhan], [buoc1, hoi] = BUOC_DAU[r.linhVuc][q.the];
  const haoDong = dong.flatMap((d, i) => (d ? [i + 1] : []));
  const daLuu = lichSu.some((x) => x.id === r.id);
  o.innerHTML = `
  <article class="khung luan">
    <header class="luan-dau">
      <div class="luan-hinh">${veHao(q.hao, dong)}</div>
      <div>
        <h1>${q.ten} <span class="han" lang="zh-Hant">${q.han}</span></h1>
        <p class="tuong">${q.tuong}</p>
        <p class="ba-so"><span>Quẻ số <b>${q.so}</b></span><span>Đường đời <b>${r.duongDoi}</b></span><span>Năm cá nhân <b>${r.namCaNhan}</b></span></p>
      </div>
      <blockquote><p>${esc(r.cauHoi)}</p><footer>${LINH_VUC[r.linhVuc]}</footer></blockquote>
    </header>

    <section class="khoi ban-chat">
      <h2>Bản chất tình huống <small>Góc nhìn Kinh Dịch</small></h2>
      <div>
        <p class="lon">${q.banChat}</p>
        <p><b>Lời khuyên cốt lõi:</b> ${q.loiKhuyen} ${THE[q.the].nghia}</p>
        <p><b>${LINH_VUC[r.linhVuc]}:</b> ${q.linhVuc[r.linhVuc]}</p>
        <p class="bien">${haoDong.length
          ? `${veHao(bien.hao)}<span>Hào động: ${haoDong.join(', ')} (tính từ dưới lên). Tình thế đang chuyển dần sang <b>${bien.ten}</b>: ${bien.loiKhuyen}</span>`
          : '<span>Không có hào động: tình thế đang ổn định, lời quẻ chính là đủ.</span>'}</p>
      </div>
    </section>

    <section class="khoi bay">
      <h2>Bẫy tâm lý cần tránh <small>Góc nhìn tâm lý hành vi, theo Đường đời ${r.duongDoi} của bạn</small></h2>
      <div>
        <p class="lon">${s.bay}</p>
        <p>${s.bayRo}</p>
        <p>${THE_NHIP[s.nhip][q.the]}</p>
      </div>
    </section>

    <section class="khoi">
      <h2>Ba bước trong 72 giờ tới</h2>
      <ol class="buoc">
        <li><b>Trong 24 giờ</b><p>${buoc1}</p></li>
        <li><b>Đến giờ thứ 48</b><p>${s.buoc}</p></li>
        <li><b>Đến giờ thứ 72</b><p>${CHOT[q.the]} Hợp với năm cá nhân ${r.namCaNhan}: ${nam[2][0].toLowerCase() + nam[2].slice(1)}</p></li>
      </ol>
    </section>

    <section class="khoi phan-tu">
      <h2>Câu hỏi để bạn tự quyết</h2>
      <p class="cau-hoi">${hoi}</p>
    </section>

    <p class="goc-pt">${gocPhongThuy(r)}</p>

    <div class="hang-nut">
      <button class="nut" type="button" id="nut-the">Chia sẻ Thẻ Kết Quả</button>
      <button class="nut nut-phu" type="button" id="nut-luu"${daLuu ? ' disabled' : ''}>${daLuu ? 'Đã lưu' : 'Lưu lịch sử'}</button>
      <a class="nut nut-phu" href="#gieo-que">Gieo quẻ khác</a>
      <span class="loi" id="loi-luu" role="alert"></span>
    </div>
  </article>`;
  $('#nut-the').onclick = () => moThe(q, dong, r);
  $('#nut-luu').onclick = (e) => {
    if (!kho.ghi('lichSu', [r, ...lichSu])) { $('#loi-luu').textContent = 'Không lưu được: trình duyệt đang chặn hoặc hết chỗ lưu trữ.'; return; }
    lichSu = [r, ...lichSu];
    e.target.textContent = 'Đã lưu'; e.target.disabled = true;
    veLichSu();
  };
}

function veLichSu() {
  $('#lich-su').innerHTML = !lichSu.length ? '' : `<h2>Quẻ đã lưu</h2><ul>${lichSu.map((r) => {
    const { que, dong } = docQue(r.tung);
    return `<li><button type="button" class="mo" data-id="${r.id}">${veHao(que.hao, dong)}<span><b>${que.ten}</b> ${esc(r.cauHoi)}<small>${new Date(r.id).toLocaleDateString('vi-VN')}, ${LINH_VUC[r.linhVuc]}</small></span></button>
      <button type="button" class="xoa" data-xoa="${r.id}" aria-label="Xóa quẻ ${que.ten}, ${esc(r.cauHoi)}">Xóa</button></li>`;
  }).join('')}</ul>`;
}
$('#lich-su').addEventListener('click', (e) => {
  const mo = e.target.closest('[data-id]'), xoa = e.target.closest('[data-xoa]');
  if (mo) { queHienTai = lichSu.find((r) => r.id === Number(mo.dataset.id)); kho.ghi('que', queHienTai); veLuanGiai(); scrollTo({ top: 0, behavior: itChuyenDong.matches ? 'auto' : 'smooth' }); }
  if (xoa) { lichSu = lichSu.filter((r) => r.id !== Number(xoa.dataset.xoa)); kho.ghi('lichSu', lichSu); veLuanGiai(); }
});

/* ---------- Thẻ chia sẻ ---------- */
function xuongDong(c, chu, rong) {
  const dong = [];
  let d = '';
  for (const tu of chu.split(' ')) {
    if (d && c.measureText(d + ' ' + tu).width > rong) { dong.push(d); d = tu; } else d = d ? d + ' ' + tu : tu;
  }
  return [...dong, d];
}

async function moThe(q, dong, r) {
  const cv = $('#the-ve'), c = cv.getContext('2d'), nen = new Image();
  nen.src = NEN_THE;
  await Promise.all([nen.decode(), document.fonts.load('800 100px Alegreya', q.ten), document.fonts.load('500 56px Alegreya', q.trietLy),
    document.fonts.load('500 38px "Alegreya Sans"', 'Đường đời Năm cá nhân'), document.fonts.load('700 100px "WenKai Han"', q.han)]);
  const troi = 'rgb(218,224,228)', muc = '#1b2628';
  c.fillStyle = troi; c.fillRect(0, 0, 1080, 1350);
  c.drawImage(nen, 0, 430);
  let g = c.createLinearGradient(0, 430, 0, 640);
  g.addColorStop(0, troi); g.addColorStop(1, 'rgba(218,224,228,0)');
  c.fillStyle = g; c.fillRect(0, 428, 1080, 214);
  g = c.createLinearGradient(0, 1130, 0, 1350);
  g.addColorStop(0, 'rgba(20,28,28,0)'); g.addColorStop(1, 'rgba(20,28,28,.82)');
  c.fillStyle = g; c.fillRect(0, 1130, 1080, 220);

  // Sáu hào, vẽ từ dưới lên
  [...q.hao].forEach((h, i) => {
    const y = 296 - i * 40;
    c.fillStyle = dong[i] ? '#a32a1c' : muc;
    if (h === '1') c.fillRect(810, y, 198, 20);
    else { c.fillRect(810, y, 86, 20); c.fillRect(922, y, 86, 20); }
  });
  c.fillStyle = muc; c.textBaseline = 'alphabetic';
  c.font = '700 104px "WenKai Han", serif'; c.fillText(q.han, 72, 186);
  let co = 92;
  do { c.font = `800 ${co}px Alegreya, serif`; co -= 4; } while (c.measureText(q.ten).width > 700);
  c.fillText(q.ten, 72, 312);
  let cau;
  for (co of [82, 70, 58]) {
    c.font = `500 ${co}px Alegreya, serif`;
    cau = xuongDong(c, q.trietLy, 936);
    if (cau.length < 3) break;
  }
  cau.forEach((d, i) => c.fillText(d, 72, 440 + i * co * 1.17));
  c.fillStyle = '#fff'; c.font = '500 40px "Alegreya Sans", sans-serif';
  c.fillText(`Đường đời ${r.duongDoi}, năm cá nhân ${r.namCaNhan}`, 72, 1290);
  c.textAlign = 'right'; c.font = '800 44px Alegreya, serif'; c.fillText('Gieo Quẻ', 1008, 1290); c.textAlign = 'left';

  cv.setAttribute('aria-label', `Thẻ quẻ ${q.ten}: ${q.trietLy}`);
  const tep = new File([await new Promise((ok) => cv.toBlob(ok, 'image/png'))], `que-${q.so}.png`, { type: 'image/png' });
  $('#the-tai').onclick = () => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(tep), download: tep.name });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
  };
  $('#the-gui').hidden = !navigator.canShare?.({ files: [tep] });
  $('#the-gui').onclick = () => navigator.share({ files: [tep] }).catch(() => {}); // người dùng bấm hủy
  $('#the').showModal();
}
$('#the-dong').onclick = () => $('#the').close();

/* ---------- Phong thủy ---------- */
const DO = {
  ban: { ten: 'Bàn làm việc', hoi: 'Mặt người ngồi quay', the: 'Lưng nên có tường. Ngồi thấy được cửa ra vào nhưng tránh đối thẳng cửa, bạn sẽ bớt giật mình và tập trung lâu hơn.' },
  giuong: { ten: 'Giường ngủ', hoi: 'Đầu giường chỉ', the: 'Đầu giường tựa tường kín, tránh thẳng cửa ra vào, tránh gương chiếu thẳng và xà ngang trên đầu.' },
  cua: { ten: 'Cửa chính', hoi: 'Từ trong nhìn ra cửa là', the: 'Giữ lối vào sáng, gọn. Cửa trước thẳng cửa sau thì đặt bình phong hoặc kệ cây ở giữa.' },
  bep: { ten: 'Bếp nấu', hoi: 'Mặt bếp (phía núm bật) quay', the: 'Tránh đặt bếp sát chậu rửa hoặc đối thẳng cửa. Sau bếp nên là tường chắc.' },
  tho: { ten: 'Bàn thờ', hoi: 'Mặt bàn thờ nhìn', the: 'Đặt nơi cao, yên tĩnh, lưng tựa tường. Tránh kề phòng vệ sinh hoặc dưới gầm cầu thang.' },
  sofa: { ten: 'Sofa', hoi: 'Mặt người ngồi quay', the: 'Lưng ghế có tường thì ngồi vững dạ hơn. Chừa lối đi thoáng trước mặt.' },
};
const QUAY = ['vào sâu trong ảnh', 'sang phải ảnh', 'về phía người chụp', 'sang trái ảnh'];
let doVat = [{ loai: 'ban', x: 54, y: 52, quay: 0 }, { loai: 'giuong', x: 18, y: 66, quay: 3 }];
let dangChon = 0;

$('#huong-chup').innerHTML = HUONG.map((h, i) => `<option value="${i}">${h}</option>`).join('');
$('#them-do').innerHTML = Object.entries(DO).map(([k, d]) => `<button type="button" data-them="${k}">${d.ten}</button>`).join('');

const menhCuaToi = () => (hoSo?.ngaySinh && hoSo.gioi ? batTrach(namAmLich(hoSo.ngaySinh), hoSo.gioi) : null);

function vePhongThuy() {
  const f = $('#form-tuoi'), m = menhCuaToi(), lb = $('#la-ban');
  f.ngaySinh.max = homNayISO();
  if (hoSo) { f.ngaySinh.value = hoSo.ngaySinh; f.gioi.value = hoSo.gioi || ''; }
  lb.querySelectorAll('span').forEach((e) => e.remove());
  lb.insertAdjacentHTML('beforeend', HUONG.map((h, i) => {
    const a = i * Math.PI / 4, x = m?.huong[i];
    return `<span class="${x ? (x.tot ? 'tot' : 'xau') : ''}" style="left:${50 + 41 * Math.sin(a)}%;top:${50 - 41 * Math.cos(a)}%"><b>${h}</b>${x ? x.sao : ''}</span>`;
  }).join(''));
  if (!m) { $('#kq-tuoi').innerHTML = ''; $('#tuoi-nha').innerHTML = ''; veDoVat(); return; }
  const y = namAmLich(hoSo.ngaySinh), na = napAm(y), hanh = na.split(' ').pop();
  const liet = (tot) => m.huong.filter((h) => h.tot === tot).sort((a, b) => a.bac - b.bac)
    .map((h) => `<li><b>${h.ten}</b>, ${h.sao}. ${h.y}</li>`).join('');
  $('#kq-tuoi').innerHTML = `<p class="lon">Tuổi ${canChi(y)}, cung ${m.cung}, ${m.nhom}.</p>
    <p>Mệnh ${na}. Màu hợp: ${HANH[hanh].mau}.</p>
    <div class="hai-cot huong"><div><h2>Bốn hướng tốt</h2><ul>${liet(true)}</ul></div><div><h2>Bốn hướng nên tránh</h2><ul>${liet(false)}</ul></div></div>`;
  const nay = new Date().getFullYear(), co = (v) => (v ? '<td class="pham">Phạm</td>' : '<td>Không</td>');
  $('#tuoi-nha').innerHTML = `<h2>Năm nào hợp tuổi làm nhà?</h2>
    <p class="dan">Ba hạn truyền thống, tính theo tuổi mụ của người đứng tên. Nhiều gia đình mượn tuổi người thân khi vướng hạn.</p>
    <div class="cuon" tabindex="0" role="region" aria-label="Bảng tuổi làm nhà"><table><thead><tr><th scope="col">Năm</th><th scope="col">Tuổi mụ</th><th scope="col">Kim Lâu</th><th scope="col">Hoang Ốc</th><th scope="col">Tam Tai</th><th scope="col">Kết luận</th></tr></thead><tbody>${
    Array.from({ length: 7 }, (_, i) => tuoiLamNha(y, nay + i)).map((h) => {
      const n = h.kimLau + h.hoangOc + h.tamTai;
      return `<tr${n ? '' : ' class="hop"'}><th scope="row">${h.nam} ${canChi(h.nam)}</th><td>${h.tuoiMu}</td>${co(h.kimLau)}${co(h.hoangOc)}${co(h.tamTai)}<td><b>${n ? (n === 1 ? 'Cân nhắc' : 'Nên tránh') : 'Hợp tuổi'}</b></td></tr>`;
    }).join('')}</tbody></table></div>`;
  veDoVat();
}

function veDoVat() {
  const m = menhCuaToi(), chup = Number($('#huong-chup').value);
  $('#cac-moc').innerHTML = doVat.map((d, i) => `<span class="moc${i === dangChon ? ' dang-chon' : ''}" style="left:${d.x}%;top:${d.y}%">${DO[d.loai].ten}</span>`).join('');
  $('#ds-do').innerHTML = !doVat.length ? '<p class="ghi-chu">Chưa có món nào. Bấm một món ở trên để thêm.</p>' : doVat.map((d, i) => {
    const D = DO[d.loai], huong = (q) => m.huong[(chup + q * 2) % 8];
    let kq = '';
    if (m) {
      const h = huong(d.quay);
      const tot = [0, 1, 2, 3].filter((q) => huong(q).tot).sort((a, b) => huong(a).bac - huong(b).bac)[0];
      const doi = d.loai === 'cua' ? (h.tot ? '' : 'Cửa khó đổi: ưu tiên đặt giường và bàn về hướng tốt để bù lại. ')
        : tot === undefined ? 'Bốn chiều vuông góc của phòng này đều không hợp, thử kê chéo 45 độ. '
        : tot === d.quay ? 'Đây đã là chiều tốt nhất trong phòng. '
        : `Chiều tốt nhất trong phòng: quay ${QUAY[tot]}, về ${huong(tot).ten} (${huong(tot).sao}). `;
      kq = `<p class="${h.tot ? 'tot' : 'xau'}"><b>Hướng ${h.ten}, ${h.sao}.</b> ${h.y}</p><p>${doi}${D.the}</p>`;
    } else kq = `<p>${D.the}</p>`;
    return `<div class="do${i === dangChon ? ' dang-chon' : ''}"><div class="do-dau"><button type="button" class="do-ten" data-chon="${i}" aria-pressed="${i === dangChon}">${D.ten}</button><button type="button" class="xoa" data-bo="${i}" aria-label="Bỏ ${D.ten}">Bỏ</button></div>
      <label>${D.hoi} <select data-quay="${i}">${QUAY.map((q, k) => `<option value="${k}"${k === d.quay ? ' selected' : ''}>${q}</option>`).join('')}</select></label>${kq}</div>`;
  }).join('') + (m ? '' : '<p class="nhac">Chọn ngày sinh và giới tính ở đầu trang để biết từng hướng tốt hay xấu với bạn.</p>');
}

$('#form-tuoi').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  hoSo = { ten: 'Bạn', ...hoSo, ngaySinh: f.ngaySinh.value, gioi: f.gioi.value };
  kho.ghi('hoSo', hoSo);
  veHoSo(); vePhongThuy();
});
$('#huong-chup').addEventListener('change', veDoVat);
$('#them-do').addEventListener('click', (e) => {
  const k = e.target.dataset.them;
  if (!k) return;
  doVat.push({ loai: k, x: 50, y: 30 + (doVat.length * 9) % 45, quay: 0 });
  dangChon = doVat.length - 1;
  veDoVat();
});
$('#anh-phong').addEventListener('click', (e) => {
  if (!doVat[dangChon]) return;
  const o = e.currentTarget.getBoundingClientRect();
  doVat[dangChon].x = (e.clientX - o.left) / o.width * 100;
  doVat[dangChon].y = (e.clientY - o.top) / o.height * 100;
  veDoVat();
});
$('#ds-do').addEventListener('click', (e) => {
  const { chon, bo } = e.target.dataset;
  if (chon) { dangChon = Number(chon); veDoVat(); $(`[data-chon="${chon}"]`).focus(); }
  if (bo) { doVat.splice(Number(bo), 1); dangChon = Math.max(0, doVat.length - 1); veDoVat(); ($('[data-chon]') || $('[data-them]')).focus(); }
});
$('#ds-do').addEventListener('change', (e) => {
  const i = e.target.dataset.quay;
  if (i === undefined) return;
  doVat[i].quay = Number(e.target.value); dangChon = Number(i); veDoVat(); $(`[data-quay="${i}"]`).focus();
});
$('#tep-anh').addEventListener('change', (e) => {
  const tep = e.target.files[0];
  if (!tep) return;
  const anh = $('#anh-goc'), cu = anh.src, url = URL.createObjectURL(tep);
  anh.onload = () => { if (cu.startsWith('blob:')) URL.revokeObjectURL(cu); doVat = []; $('#ten-anh').textContent = `Đang xem: ${tep.name}`; veDoVat(); };
  anh.onerror = () => { anh.onload = anh.onerror = null; anh.src = cu; $('#ten-anh').textContent = 'Không đọc được ảnh này. Hãy thử ảnh JPG hoặc PNG.'; };
  anh.src = url;
});

/* ---------- Chọn sim ---------- */
$('#form-sim').addEventListener('submit', (e) => {
  e.preventDefault();
  const dong = e.target.so.value.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
  const hong = dong.filter((s) => !chuanSoDT(s));
  const so = [...new Set(dong.map(chuanSoDT).filter(Boolean))];
  $('#loi-sim').textContent = hong.length ? `Chưa đọc được: ${hong.join(', ')}. Số di động Việt Nam có 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.` : '';
  const dd = hoSo && tinhThanSo(hoSo.ten, hoSo.ngaySinh).duongDoi;
  const hanh = hoSo && napAm(namAmLich(hoSo.ngaySinh)).split(' ').pop();
  const kq = so.map((s) => luanSo(s, dd, hanh)).sort((a, b) => b.tongDiem - a.tongDiem);
  $('#kq-sim').innerHTML = !kq.length ? '' : `<h2>${kq.length > 1 ? `Hợp nhất: ${kq[0].so.replace(/(\d{4})(\d{3})/, '$1 $2 ')}` : 'Kết quả'}</h2>
    ${hoSo ? '' : '<p class="nhac">Chưa có hồ sơ nên điểm hợp tuổi chỉ là tạm tính. <a href="#ho-so">Điền hồ sơ</a></p>'}
    <ol>${kq.map((k) => `<li>
      <div class="sim-dau">${veHao(k.que.hao)}<div><p class="sim-so">${k.so.replace(/(\d{4})(\d{3})/, '$1 $2 ')}</p><p>${k.que.ten}. ${k.que.loiKhuyen}</p></div><p class="diem"><b>${k.tongDiem}</b>/100</p></div>
      <dl>${k.diem.map((d) => `<div><dt>${d.ten}</dt><dd class="d">${d.d}/${d.toiDa}</dd><dd>${d.ro}</dd></div>`).join('')}</dl></li>`).join('')}</ol>
    <p class="ghi-chu">Điểm là cách trang này gộp bốn yếu tố để dễ so sánh, không phải thang đo chuẩn. Số dễ nhớ và có giấy tờ chính chủ vẫn quan trọng hơn.</p>`;
});

/* ---------- Phần giới thiệu ở trang Hồ sơ ---------- */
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

veGoiY();
veHoSo();
moMan(false);
