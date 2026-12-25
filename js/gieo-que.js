let dangGieo = false;
$('#chon-linh-vuc').innerHTML = Object.entries(LINH_VUC).map(([k, v], i) =>
  `<label><input type="radio" name="linhVuc" value="${k}"${i ? '' : ' checked'}><span>${v}</span></label>`).join('');
function veNhacHoSo() { $('#nhac-ho-so').hidden = !!hoSo?.ten; }

const formGieo = $('#form-gieo');
function veGoiY() {
  $('#goi-y').innerHTML = CAU_HOI[formGieo.linhVuc.value].map((c) => `<li><button type="button">${c}</button></li>`).join('');
}
formGieo.addEventListener('change', (e) => e.target.name === 'linhVuc' && veGoiY());
$('#goi-y').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) { formGieo.cauHoi.value = b.textContent; formGieo.cauHoi.focus(); }
});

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
  if (!hoSo?.ten) { $('#nhac-ho-so').hidden = false; $('#nhac-ho-so a').focus(); return; }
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
  const daGhi = kho.ghi('que', queHienTai);
  const q = docQue(tung).que;
  $('#lap-ket').innerHTML = `<p class="han" lang="zh-Hant">${q.han}</p><p class="ten-que">${q.ten}</p>${daGhi ? '<a class="nut" href="/luan-giai">Đọc luận giải</a>' : '<p class="loi">Trình duyệt đang chặn lưu trữ nên chưa mở được luận giải. Hãy cho phép lưu dữ liệu rồi gieo lại.</p>'}`;
  $('#san').classList.remove('dang');
  nut.removeAttribute('aria-disabled'); nut.textContent = 'Gieo việc khác'; nut.classList.add('nut-phu');
  dangGieo = false;
});

$('#bon-hao').innerHTML = [[7, '3 trên 8', 'Dương đang vững, giữ nguyên.'], [8, '3 trên 8', 'Âm đang vững, giữ nguyên.'], [9, '1 trên 8', 'Dương tới hạn, sắp thành âm.'], [6, '1 trên 8', 'Âm tới hạn, sắp thành dương.']]
  .map(([v, xs, y]) => `<li><i class="${v % 2 ? 'duong' : 'am'}${v === 6 || v === 9 ? ' dong' : ''}"></i><p><b>${v}, ${TEN_HAO[v].toLowerCase()}</b><br>${y} <span>Xác suất ${xs}.</span></p></li>`).join('');

// Đi từ câu mẫu ở trang chủ: /gieo-que?linh-vuc=congviec
const linhVucMau = new URLSearchParams(location.search).get('linh-vuc');
if (Object.hasOwn(CAU_HOI, linhVucMau)) {
  formGieo.linhVuc.value = linhVucMau; formGieo.cauHoi.value = CAU_HOI[linhVucMau][0];
  history.replaceState(null, '', location.pathname);
}
const veTrang = veNhacHoSo;
veTrang();
veGoiY();
