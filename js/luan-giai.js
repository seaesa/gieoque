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
    return `Năm ${h.nam} bạn ${h.tuoiMu} tuổi mụ, ${pham.length ? `phạm ${pham.join(', ')} theo cách tính truyền thống` : 'không phạm Kim Lâu, Hoang Ốc hay Tam Tai'}. <a href="/phong-thuy">Xem năm và hướng làm nhà</a>`;
  }
  if (!hoSo.gioi) return 'Muốn biết hướng ngồi hợp tuổi để suy nghĩ và làm việc? <a href="/phong-thuy">Xem hướng của bạn</a>';
  const h = batTrach(namAmLich(hoSo.ngaySinh), hoSo.gioi).huong.find((x) => x.bac === (r.linhVuc === 'tinhcam' || r.linhVuc === 'cuoi' ? 3 : 1));
  return `Khi ngồi nghĩ về việc này, thử quay mặt về hướng <b>${h.ten}</b> (${h.sao} của bạn). <a href="/phong-thuy">Xem đủ tám hướng</a>`;
}

// Vai trò của từng hào trong quẻ, tính từ dưới lên
const VI_TRI = ['lúc việc mới nhen, còn dễ đổi', 'phần nội lực và người đứng cùng bạn', 'ngưỡng cửa, dễ nóng vội', 'sát người có quyền quyết, cần khéo', 'chỗ cầm lái, tiếng nói nặng nhất', 'lúc việc đã đi quá, nên biết dừng'];

function docThem(q, dong, r) {
  const t = tinhThanSo(hoSo.ten, hoSo.ngaySinh), dinh = t.dinh.find((d) => d.den === null || t.tuoi < d.den);
  const [duoi, tren] = [layQuai(q.hao.slice(0, 3)), layQuai(q.hao.slice(3))];
  const quai = (k, vai) => `<li>${veHao(BAT_QUAI[k].hao)}<p><b>${vai}: ${k}</b><br>${BAT_QUAI[k].y}</p></li>`;
  return `<section class="doc-them">
      <h2>Đọc kỹ hơn về quẻ này</h2>
      <div class="hai-cot">
        <div>
          <h3>Hai nửa của quẻ</h3>
          <ul class="hai-quai">${quai(tren, 'Phía ngoài, hoàn cảnh')}${quai(duoi, 'Phía trong, chính bạn')}</ul>
          ${dong.some(Boolean) ? `<h3>Hào đang động</h3><ul class="gach">${dong.map((d, i) => (d ? `<li><b>Hào ${i + 1}:</b> ${VI_TRI[i]}.</li>` : '')).join('')}</ul>` : ''}
        </div>
        <div>
          <h3>Bạn đang ở chặng nào</h3>
          <ul class="gach">
            <li><b>Vận mệnh ${t.vanMenh}:</b> ${SO[t.vanMenh].vm}</li>
            <li><b>Đỉnh cao số ${dinh.so}, từ ${dinh.tu} tuổi:</b> ${SO[dinh.so].gd}.</li>
            <li><b>Năm cá nhân ${r.namCaNhan}:</b> ${NAM_CA_NHAN[r.namCaNhan][1]}</li>
          </ul>
        </div>
      </div>
      <details><summary>Quẻ này nói gì về những chuyện khác?</summary><dl class="linh-vuc">${Object.entries(LINH_VUC).filter(([k]) => k !== r.linhVuc).map(([k, v]) => `<div><dt>${v}</dt><dd>${q.linhVuc[k]}</dd></div>`).join('')}</dl></details>
    </section>`;
}

function veLuanGiai() {
  veLichSu();
  const o = $('#kq-que'), r = queHienTai;
  $('#chua-co').hidden = !!(r && hoSo?.ten);
  if (!r || !hoSo?.ten) {
    o.innerHTML = '';
    $('#nut-bat-dau').href = hoSo?.ten ? '/gieo-que' : '/';
    $('#nut-bat-dau').textContent = hoSo?.ten ? 'Gieo quẻ' : 'Điền hồ sơ trước';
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
          ? `${veHao(bien.hao)}<span>Hào động: ${haoDong.join(', ')} (tính từ dưới lên). Tình thế đang chuyển dần sang <a href="/64-que?so=${bien.so}">${bien.ten}</a>: ${bien.loiKhuyen}</span>`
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
      <a class="nut nut-phu" href="/gieo-que">Gieo quẻ khác</a>
      <span class="loi" id="loi-luu" role="alert"></span>
    </div>
    ${docThem(q, dong, r)}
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
  nen.src = '/images/nen-the.webp';
  await Promise.all([nen.decode(), document.fonts.load('800 100px Alegreya', q.ten), document.fonts.load('500 56px Alegreya', q.trietLy),
    document.fonts.load('500 38px "Alegreya Sans"', 'Đường đời Năm cá nhân'), document.fonts.load('700 100px "WenKai Han"', q.han)]);
  const troi = 'rgb(200,204,208)', muc = '#1b2628';
  c.fillStyle = troi; c.fillRect(0, 0, 1080, 1350);
  c.drawImage(nen, 0, 430);
  let g = c.createLinearGradient(0, 430, 0, 640);
  g.addColorStop(0, troi); g.addColorStop(1, 'rgba(200,204,208,0)');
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

const veTrang = veLuanGiai;
veTrang();
