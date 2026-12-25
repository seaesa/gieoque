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

const VAT_LIEU = { Kim: 'kim loại, đá sáng màu, kính', Mộc: 'gỗ, mây tre, vải lanh, cây xanh', Thủy: 'kính, gương, bề mặt bóng', Hỏa: 'đèn ấm, da, gỗ sẫm đỏ', Thổ: 'gốm, gạch nung, đá tự nhiên' };
function veBangHanh(cua) {
  $('#bang-hanh').innerHTML = Object.entries(HANH).map(([k, h]) => `<tr${k === cua ? ' class="hop"' : ''}><th scope="row">${k}${k === cua ? ' (mệnh của bạn)' : ''}</th><td>${h.mau}</td><td>${VAT_LIEU[k]}</td><td>${h.sinhBoi} sinh ${k}</td></tr>`).join('');
}

function vePhongThuy() {
  const f = $('#form-tuoi'), m = menhCuaToi(), lb = $('#la-ban');
  f.ngaySinh.max = homNayISO();
  if (hoSo) { f.ngaySinh.value = hoSo.ngaySinh; f.gioi.value = hoSo.gioi || ''; }
  lb.querySelectorAll('span').forEach((e) => e.remove());
  lb.insertAdjacentHTML('beforeend', HUONG.map((h, i) => {
    const a = i * Math.PI / 4, x = m?.huong[i];
    return `<span class="${x ? (x.tot ? 'tot' : 'xau') : ''}" style="left:${50 + 41 * Math.sin(a)}%;top:${50 - 41 * Math.cos(a)}%"><b>${h}</b>${x ? x.sao : ''}</span>`;
  }).join(''));
  if (!m) { $('#kq-tuoi').innerHTML = ''; $('#tuoi-nha').innerHTML = ''; veBangHanh(); veDoVat(); return; }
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
  veBangHanh(hanh);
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
  hoSo = { ...hoSo, ngaySinh: f.ngaySinh.value, gioi: f.gioi.value };
  kho.ghi('hoSo', hoSo);
  vePhongThuy();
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

const veTrang = vePhongThuy;
veTrang();
