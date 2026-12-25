$('#tra-que').innerHTML = QUE.map((q) => `<li><button type="button" data-so="${q.so}">${veHao(q.hao).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"')}<span>${q.so}. ${q.ten}</span></button></li>`).join('');
function moQue(q) {
  $('#xem-que').innerHTML = `<div class="xq-dau">${veHao(q.hao)}<div><h2 id="xq-ten">${q.ten} <span class="han" lang="zh-Hant">${q.han}</span></h2><p>${q.tuong}</p></div></div>
    <p class="lon">${q.banChat}</p>
    <p><b>Lời khuyên cốt lõi:</b> ${q.loiKhuyen} ${THE[q.the].nghia}</p>
    <dl class="linh-vuc">${Object.entries(LINH_VUC).map(([k, v]) => `<div><dt>${v}</dt><dd>${q.linhVuc[k]}</dd></div>`).join('')}</dl>
    <form method="dialog"><button class="nut">Đóng</button></form>`;
  $('#xem-que').showModal();
  $('#xem-que').scrollTop = 0;
}
$('#tra-que').addEventListener('click', (e) => {
  const b = e.target.closest('[data-so]');
  if (b) moQue(QUE[b.dataset.so - 1]);
});

const boDau = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
$('#tim-que').addEventListener('input', (e) => {
  const tim = boDau(e.target.value.trim());
  let con = 0;
  document.querySelectorAll('#tra-que li').forEach((li, i) => {
    li.hidden = /^\d+$/.test(tim) ? QUE[i].so !== Number(tim) : !boDau(QUE[i].ten).includes(tim);
    con += !li.hidden;
  });
  $('#tim-kq').textContent = con ? (tim ? `${con} quẻ khớp` : '') : 'Không có quẻ nào khớp. Thử một chữ như “thủy” hoặc số từ 1 đến 64.';
});

$('#tam-quai').innerHTML = Object.entries(BAT_QUAI).map(([k, b]) => `<li>${veHao(b.hao)}<p><b>${b.ten}, ${k}</b> <span>hành ${b.hanh}</span><br>${b.y}</p></li>`).join('');

// Đi từ luận giải: /64-que?so=27
const queMo = QUE[new URLSearchParams(location.search).get('so') - 1];
if (queMo) { history.replaceState(null, '', location.pathname); moQue(queMo); }
const veTrang = null;
