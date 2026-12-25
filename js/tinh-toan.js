// Thần số học Pythagoras, Bát trạch theo tuổi và luận số điện thoại. Chỉ có phép tính, không đụng tới giao diện.
if (typeof require !== 'undefined') Object.assign(globalThis, require('./que.js'));

/* ---------- Thần số học ---------- */

const MASTER = [11, 22, 33];
const tongChuSo = (n) => [...String(n)].reduce((t, c) => t + Number(c), 0);
const rutGon = (n, giuMaster = true) => {
  while (n > 9 && !(giuMaster && MASTER.includes(n))) n = tongChuSo(n);
  return n;
};

// a, j, s = 1 ... i, r = 9. Bỏ dấu tiếng Việt trước khi quy đổi.
const giaTriChu = (c) => ((c.charCodeAt(0) - 97) % 9) + 1;
const chuCai = (ten) => [...ten.toLowerCase().normalize('NFD').replace(/đ/g, 'd').replace(/[^a-z]/g, '')];
const tongTen = (ds) => (ds.length ? rutGon(ds.reduce((t, c) => t + giaTriChu(c), 0)) : null);

// ngaySinh: 'YYYY-MM-DD'
function tinhThanSo(hoTen, ngaySinh, homNay = new Date()) {
  const [nam, thang, ngay] = ngaySinh.split('-').map(Number);
  const [t, n, y] = [rutGon(thang), rutGon(ngay), rutGon(nam)];
  const duongDoi = rutGon(t + n + y);
  const chu = chuCai(hoTen);
  const namNay = homNay.getFullYear();
  const daSinhNhat = homNay.getMonth() + 1 > thang || (homNay.getMonth() + 1 === thang && homNay.getDate() >= ngay);
  const d1 = rutGon(t + n), d2 = rutGon(n + y);
  // Đỉnh đầu kết thúc ở tuổi 36 trừ số chủ đạo (đã rút về một chữ số), mỗi đỉnh sau dài 9 năm.
  const moc = 36 - rutGon(duongDoi, false);
  return {
    duongDoi,
    vanMenh: tongTen(chu),
    linhHon: tongTen(chu.filter((c) => 'aeiouy'.includes(c))),
    nhanCach: tongTen(chu.filter((c) => !'aeiouy'.includes(c))),
    ngaySinh: n,
    namCaNhan: rutGon(tongChuSo(thang) + tongChuSo(ngay) + tongChuSo(namNay), false),
    namNay,
    tuoi: namNay - nam - (daSinhNhat ? 0 : 1),
    dinh: [
      { so: d1, tu: 0, den: moc },
      { so: d2, tu: moc, den: moc + 9 },
      { so: rutGon(d1 + d2), tu: moc + 9, den: moc + 18 },
      { so: rutGon(t + y), tu: moc + 18, den: null },
    ],
    chuKy: [
      { so: t, tu: 0, den: moc },
      { so: n, tu: moc, den: moc + 27 },
      { so: y, tu: moc + 27, den: null },
    ],
  };
}

// nhip: người hành động nhanh hay cân nhắc lâu, dùng để đối chiếu với thế của quẻ.
const SO = {
  1: { ten: 'Người mở đường', manh: 'Quyết nhanh, dám đi trước, tự chịu trách nhiệm.', mu: 'Khó nhờ giúp, dễ coi góp ý là cản đường.', nhip: 'nhanh',
    bay: 'Thiên kiến tự tin thái quá', bayRo: 'Bạn quen đúng nhờ quyết nhanh, nên dễ nhầm tốc độ với độ chính xác. Khi có người phản đối, bạn càng muốn làm cho bằng được.',
    buoc: 'Nhờ một người hay phản biện chỉ ra ba lý do kế hoạch này có thể hỏng. Nghe hết rồi mới trả lời.',
    vm: 'Bạn sinh ra để khởi xướng và đứng mũi chịu sào.', gd: 'tự lập, khởi đầu, học cách đứng một mình' },
  2: { ten: 'Người kết nối', manh: 'Tinh tế, biết lắng nghe, giữ hòa khí rất giỏi.', mu: 'Nhường quá mức rồi âm thầm tủi thân.', nhip: 'cham',
    bay: 'Thiên kiến làm vừa lòng', bayRo: 'Bạn có thể đang chọn phương án ít làm ai buồn nhất, không phải phương án tốt nhất. Sự im lặng của bạn dễ bị hiểu là đồng ý.',
    buoc: 'Nói ra mong muốn thật của mình bằng một câu, trước khi hỏi người khác nghĩ gì.',
    vm: 'Bạn tỏa sáng khi làm cầu nối và giúp người khác hiểu nhau.', gd: 'hợp tác, kiên nhẫn, học cách sống cùng người khác' },
  3: { ten: 'Người truyền cảm hứng', manh: 'Diễn đạt hay, lạc quan, nhiều ý tưởng.', mu: 'Bắt đầu nhiều, kết thúc ít, né chuyện nặng nề bằng câu đùa.', nhip: 'nhanh',
    bay: 'Thiên kiến lạc quan', bayRo: 'Bạn hình dung kết quả đẹp rất sinh động nên đánh giá thấp phần việc nhàm chán ở giữa. Hứng thú lúc này chưa nói được gì về tuần thứ ba.',
    buoc: 'Chọn đúng một ý tưởng và làm xong phần nhỏ nhất của nó trong 45 phút không điện thoại.',
    vm: 'Bạn đến để biểu đạt, dùng lời nói và sáng tạo nâng tinh thần người khác.', gd: 'sáng tạo, giao du, học cách biểu đạt mình' },
  4: { ten: 'Người xây nền', manh: 'Kỷ luật, đáng tin, làm đến nơi đến chốn.', mu: 'Cứng nhắc, sợ thay đổi khi chưa có đủ quy trình.', nhip: 'cham',
    bay: 'Thiên kiến giữ nguyên hiện trạng', bayRo: 'Cách cũ quen tay nên có vẻ an toàn hơn thực tế. Bạn thấy rõ rủi ro của việc đổi, nhưng ít khi tính rủi ro của việc đứng yên.',
    buoc: 'Viết hai cột: rủi ro nếu đổi và rủi ro nếu giữ nguyên. Hai cột phải dài bằng nhau.',
    vm: 'Bạn biến ý tưởng thành thứ đứng vững được, từng viên gạch một.', gd: 'lao động bền bỉ, tổ chức, học kỷ luật' },
  5: { ten: 'Người tự do', manh: 'Thích nghi nhanh, tò mò, xoay xở tốt khi có biến.', mu: 'Chóng chán, hay đổi hướng ngay trước lúc có kết quả.', nhip: 'nhanh',
    bay: 'Thiên kiến chuộng cái mới', bayRo: 'Lựa chọn mới hấp dẫn một phần chỉ vì nó mới. Bạn có thể đang chạy khỏi sự nhàm chán thay vì chạy tới một điều tốt hơn.',
    buoc: 'Giữ nguyên lựa chọn hiện tại đủ 72 giờ, ghi lại mỗi lần muốn bỏ và lý do lúc đó.',
    vm: 'Bạn học qua trải nghiệm và mang sự thay đổi đến nơi trì trệ.', gd: 'thay đổi, dịch chuyển, học cách dùng tự do' },
  6: { ten: 'Người vun vén', manh: 'Trách nhiệm, ấm áp, chăm lo cho người thân rất tốt.', mu: 'Ôm việc của người khác, kỳ vọng rồi thất vọng.', nhip: 'cham',
    bay: 'Bẫy người giải cứu', bayRo: 'Bạn dễ quyết định dựa trên việc ai sẽ cần mình. Lo cho mọi người khiến câu hỏi "mình muốn gì" bị đẩy xuống cuối.',
    buoc: 'Trả lại một việc vốn thuộc về người khác, bằng lời nhẹ nhàng và rõ ràng.',
    vm: 'Bạn tạo ra mái ấm và sự hài hòa ở bất cứ đâu bạn đến.', gd: 'gia đình, trách nhiệm, học cách yêu mà không kiểm soát' },
  7: { ten: 'Người tìm hiểu', manh: 'Phân tích sâu, trực giác tốt, độc lập trong suy nghĩ.', mu: 'Nghĩ quá lâu, giữ khoảng cách, ít nói ra điều mình lo.', nhip: 'cham',
    bay: 'Tê liệt vì phân tích', bayRo: 'Thêm thông tin cho bạn cảm giác an toàn, nhưng qua một ngưỡng thì nó chỉ trì hoãn quyết định. Bạn cũng dễ chỉ tìm dữ kiện ủng hộ điều mình đã nghi.',
    buoc: 'Đặt hạn chót cho việc tìm hiểu, rồi kể cho một người tin cậy nghe điều bạn đang lo.',
    vm: 'Bạn đi tìm sự thật phía sau bề mặt và chia sẻ điều mình ngộ ra.', gd: 'chiêm nghiệm, học sâu, học cách tin' },
  8: { ten: 'Người điều hành', manh: 'Tầm nhìn thực tế, giỏi tổ chức nguồn lực và chịu áp lực.', mu: 'Đo giá trị bản thân bằng kết quả, dễ áp đặt.', nhip: 'nhanh',
    bay: 'Chi phí chìm', bayRo: 'Đã bỏ nhiều tiền, công sức hay thể diện, bạn khó chấp nhận dừng. Phần đã mất không quay lại, chỉ phần sắp bỏ ra mới đáng cân nhắc.',
    buoc: 'Che đi mọi khoản đã bỏ ra, chỉ nhìn chi phí và lợi ích từ hôm nay trở đi rồi quyết lại.',
    vm: 'Bạn được trao khả năng quản trị vật chất và tạo ảnh hưởng lớn.', gd: 'thành tựu, tiền bạc, học dùng quyền lực công bằng' },
  9: { ten: 'Người cống hiến', manh: 'Rộng lượng, nhìn xa, quan tâm điều lớn hơn mình.', mu: 'Lý tưởng hóa, khó buông người và chuyện đã xong.', nhip: 'cham',
    bay: 'Lý tưởng hóa', bayRo: 'Bạn quyết theo điều nên có thay vì điều đang có. Khi thực tế không như mong, bạn dễ tự trách hoặc buông hết một lượt.',
    buoc: 'Viết lại tình huống chỉ bằng những điều máy quay ghi được, không có chữ "đáng lẽ".',
    vm: 'Bạn sống trọn vẹn nhất khi việc mình làm có ích cho nhiều người.', gd: 'cho đi, hoàn tất, học cách buông' },
  11: { ten: 'Người dẫn sáng', manh: 'Trực giác mạnh, nhạy cảm, khơi dậy niềm tin ở người khác.', mu: 'Căng thẳng thần kinh, tự nghi ngờ, dao động.', nhip: 'cham',
    bay: 'Suy luận theo cảm xúc', bayRo: 'Bạn cảm nhận rất mạnh nên dễ coi cảm giác là bằng chứng. Trực giác đáng nghe, nhưng nỗi lo cũng có giọng nói y hệt nó.',
    buoc: 'Ghi lại linh cảm của bạn, rồi tìm một dữ kiện kiểm chứng được cho nó trước khi hành động.',
    vm: 'Bạn mang tần số của người truyền cảm hứng và nhìn thấy điều người khác chưa thấy.', gd: 'trực giác, cảm hứng, học đứng vững giữa cảm xúc' },
  22: { ten: 'Người kiến tạo lớn', manh: 'Mơ lớn và biết cách dựng giấc mơ thành hệ thống.', mu: 'Tự gây áp lực, thấy việc nhỏ không xứng tầm.', nhip: 'nhanh',
    bay: 'Tất cả hoặc không gì cả', bayRo: 'Nếu chưa thể làm thật lớn, bạn có xu hướng chưa làm gì. Quy mô trong đầu đang che mất bước đầu tiên ngay trước mặt.',
    buoc: 'Làm phiên bản nhỏ bằng một phần mười của kế hoạch và cho một người thật dùng thử.',
    vm: 'Bạn có khả năng xây những thứ còn lại sau khi mình rời đi.', gd: 'kiến tạo quy mô lớn, học đặt từng viên gạch' },
  33: { ten: 'Người chữa lành', manh: 'Yêu thương vô điều kiện, là chỗ dựa tinh thần cho nhiều người.', mu: 'Quên bản thân, gánh nỗi đau không phải của mình.', nhip: 'cham',
    bay: 'Kiệt sức vì đồng cảm', bayRo: 'Bạn thấy đau thay người khác nên dễ chọn hy sinh như một phản xạ. Giúp khi đã cạn thì người nhận cũng không nhận được phần tốt nhất.',
    buoc: 'Dành trọn hai giờ cho mình trước khi trả lời bất kỳ lời nhờ vả nào.',
    vm: 'Bạn dạy người khác về tình thương bằng chính cách bạn sống.', gd: 'phụng sự, chữa lành, học chăm mình trước' },
};

const NAM_CA_NHAN = {
  1: ['Khởi đầu', 'Năm gieo hạt cho chu kỳ 9 năm mới. Việc bắt đầu lúc này ảnh hưởng rất dài.', 'Chọn một việc mới và làm bước đầu tiên thật nhỏ.'],
  2: ['Hợp tác', 'Năm của kiên nhẫn và các mối quan hệ. Kết quả đến chậm và đến qua người khác.', 'Hẹn một người có thể đồng hành và hỏi họ cần gì.'],
  3: ['Biểu đạt', 'Năm của giao tiếp, sáng tạo, niềm vui. Coi chừng phân tán.', 'Kể kế hoạch của bạn cho ba người và ghi lại câu họ hỏi.'],
  4: ['Xây nền', 'Năm làm việc chăm chỉ, sắp xếp và giữ kỷ luật. Không có đường tắt.', 'Đặt một khung giờ cố định mỗi ngày cho việc này.'],
  5: ['Chuyển động', 'Năm của thay đổi và cơ hội bất ngờ. Cần giữ một điểm neo.', 'Thử một cách làm khác trong một ngày rồi so kết quả.'],
  6: ['Gia đình', 'Năm của trách nhiệm, tổ ấm và cam kết.', 'Bàn quyết định này với người sẽ chịu ảnh hưởng nhiều nhất.'],
  7: ['Chiêm nghiệm', 'Năm lùi lại để học và hiểu mình. Không hợp ép kết quả.', 'Dành một buổi một mình, không màn hình, để viết ra câu trả lời.'],
  8: ['Thu hoạch', 'Năm của thành quả, tiền bạc và vị thế. Gieo gì gặt nấy.', 'Đưa ra con số cụ thể bạn muốn và nói nó với người liên quan.'],
  9: ['Khép lại', 'Năm hoàn tất và buông bỏ để dọn chỗ cho chu kỳ mới.', 'Kết thúc một việc dở dang trước khi mở thêm việc mới.'],
};

/* ---------- Phong thủy theo tuổi ---------- */

// Lịch âm của trình duyệt tính theo giờ Bắc Kinh. Đây là các năm Tết Việt Nam đến sớm hơn: [ngày Tết VN, ngày Tết TQ].
const TET_LECH = { 1968: ['01-29', '01-30'], 1969: ['02-16', '02-17'], 1985: ['01-21', '02-20'], 2007: ['02-17', '02-18'], 2030: ['02-02', '02-03'] };
function namAmLich(ngaySinh) {
  const [nam, thangNgay] = [Number(ngaySinh.slice(0, 4)), ngaySinh.slice(5)];
  const lech = TET_LECH[nam];
  if (lech && thangNgay >= lech[0] && thangNgay < lech[1]) return nam;
  const phan = new Intl.DateTimeFormat('en-u-ca-chinese', { year: 'numeric', timeZone: 'UTC' }).formatToParts(new Date(ngaySinh + 'T04:00:00Z'));
  return Number(phan.find((p) => p.type === 'relatedYear').value);
}

const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const NAP_AM = ['Hải Trung Kim', 'Lư Trung Hỏa', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim', 'Sơn Đầu Hỏa', 'Giản Hạ Thủy', 'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc',
  'Tuyền Trung Thủy', 'Ốc Thượng Thổ', 'Tích Lịch Hỏa', 'Tùng Bách Mộc', 'Trường Lưu Thủy', 'Sa Trung Kim', 'Sơn Hạ Hỏa', 'Bình Địa Mộc', 'Bích Thượng Thổ', 'Kim Bạch Kim',
  'Phú Đăng Hỏa', 'Thiên Hà Thủy', 'Đại Trạch Thổ', 'Thoa Xuyến Kim', 'Tang Đố Mộc', 'Đại Khê Thủy', 'Sa Trung Thổ', 'Thiên Thượng Hỏa', 'Thạch Lựu Mộc', 'Đại Hải Thủy'];
const canChi = (y) => `${CAN[(y + 6) % 10]} ${CHI[(y + 8) % 12]}`;
const napAm = (y) => NAP_AM[Math.floor((((y - 1984) % 60) + 60) % 60 / 2)];

/* ---------- Lịch hôm nay ---------- */

// Đổi dương sang âm lịch giờ Việt Nam (UTC+7) theo thuật toán của Hồ Ngọc Đức.
// Chỉ dùng cho ngày từ 1968: trước đó lịch Việt Nam từng theo múi giờ khác, nên năm sinh vẫn tính bằng namAmLich.
const { sin, floor, PI } = Math;
const ngayJD = (y, m, d) => floor(Date.UTC(y, m - 1, d) / 864e5) + 2440588;
function ngaySoc(k) {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
  const M = (359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3) * dr;
  const N = (306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3) * dr;
  const F = (21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3) * dr;
  const jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const c = (0.1734 - 0.000393 * T) * sin(M) + 0.0021 * sin(2 * M) - 0.4068 * sin(N) + 0.0161 * sin(2 * N) - 0.0004 * sin(3 * N)
    + 0.0104 * sin(2 * F) - 0.0051 * sin(M + N) - 0.0074 * sin(M - N) + 0.0004 * sin(2 * F + M) - 0.0004 * sin(2 * F - M)
    - 0.0006 * sin(2 * F + N) + 0.001 * sin(2 * F - N) + 0.0005 * sin(2 * N + M);
  return floor(jd + c - (-0.000278 + 0.000265 * T + 0.000262 * T2) + 0.5 + 7 / 24);
}
// Cung hoàng đạo thứ mấy (0-11) của mặt trời lúc 0 giờ ngày jd
function trungKhi(jd) {
  const T = (jd - 0.5 - 7 / 24 - 2451545) / 36525, T2 = T * T, dr = PI / 180;
  const M = (357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2) * dr;
  const L = 280.46645 + 36000.76983 * T + 0.0003032 * T2 + (1.9146 - 0.004817 * T - 0.000014 * T2) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.00029 * sin(3 * M);
  return floor((((L % 360) + 360) % 360) / 30);
}
const dauThang11 = (y) => {
  const k = floor((ngayJD(y, 12, 31) - 2415021) / 29.530588853), s = ngaySoc(k);
  return trungKhi(s) >= 9 ? ngaySoc(k - 1) : s;
};
function amLich(y, m, d) {
  const jd = ngayJD(y, m, d), k = floor((jd - 2415021.076998695) / 29.530588853);
  let dau = ngaySoc(k + 1);
  if (dau > jd) dau = ngaySoc(k);
  let a = dauThang11(y), b = a, nam = y;
  if (a >= dau) a = dauThang11(y - 1); else { nam = y + 1; b = dauThang11(y + 1); }
  const cach = floor((dau - a) / 29);
  let thang = cach + 11, nhuan = false;
  if (b - a > 365) { // năm có 13 tháng: tháng nhuận là tháng đầu tiên không chứa trung khí
    const k0 = floor((a - 2415021.076998695) / 29.530588853 + 0.5);
    let i = 1, truoc, nay = trungKhi(ngaySoc(k0 + 1));
    do { truoc = nay; i++; nay = trungKhi(ngaySoc(k0 + i)); } while (nay !== truoc && i < 14);
    if (cach >= i - 1) { thang--; nhuan = cach === i - 1; }
  }
  if (thang > 12) thang -= 12;
  if (thang >= 11 && cach < 4) nam--;
  return { ngay: jd - dau + 1, thang, nam, nhuan };
}

// Giờ hoàng đạo theo chi của ngày (Tý và Ngọ, Sửu và Mùi, ...), mỗi ký tự là một giờ từ Tý đến Hợi
const GIO_TOT = ['110100101100', '001101001011', '110011010010', '101100110100', '001011001101', '010010110011'];
function lichNgay(y, m, d) {
  const jd = ngayJD(y, m, d), chi = (jd + 1) % 12;
  return {
    am: amLich(y, m, d),
    canChi: `${CAN[(jd + 9) % 10]} ${CHI[chi]}`,
    gioTot: [...GIO_TOT[chi % 6]].flatMap((c, i) => (c === '1' ? [{ ten: CHI[i], tu: (i * 2 + 23) % 24, den: i * 2 + 1 }] : [])),
  };
}

const ngayCaNhan = (namCaNhan, thang, ngay) => rutGon(namCaNhan + thang + ngay, false);
const NGAY_CA_NHAN = {
  1: 'Hợp để mở lời trước, gửi email đầu tiên, bắt đầu việc còn trì hoãn.',
  2: 'Hợp để lắng nghe và hẹn gặp. Việc cần thỏa thuận thì đừng ép xong trong ngày.',
  3: 'Hợp để trình bày, viết, gặp bạn bè. Dễ nói nhiều hơn làm, nên chọn một việc để kết thúc.',
  4: 'Hợp để dọn sổ sách, sửa chỗ hỏng, làm việc cần tỉ mỉ.',
  5: 'Hợp để thử cách khác, đi ra ngoài, gặp người mới. Tránh hứa dài hạn khi đang hứng.',
  6: 'Hợp để lo việc nhà, chăm người thân, giải quyết một lời hứa còn nợ.',
  7: 'Hợp để đọc, suy nghĩ, ở một mình. Quyết định lớn nên để qua đêm.',
  8: 'Hợp để bàn tiền, thương lượng, chốt con số.',
  9: 'Hợp để kết thúc, trả lại, xóa bớt. Chưa phải ngày mở thêm việc.',
};

const HANH = {
  Kim: { sinhBoi: 'Thổ', mau: 'trắng, xám, ánh kim, thêm vàng đất' },
  Mộc: { sinhBoi: 'Thủy', mau: 'xanh lá, thêm xanh dương, đen' },
  Thủy: { sinhBoi: 'Kim', mau: 'xanh dương, đen, thêm trắng' },
  Hỏa: { sinhBoi: 'Mộc', mau: 'đỏ, cam, hồng, thêm xanh lá' },
  Thổ: { sinhBoi: 'Hỏa', mau: 'vàng đất, nâu, thêm đỏ, cam' },
};

// Theo chiều kim đồng hồ từ Bắc, mỗi hướng cách nhau 45 độ.
const HUONG = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];
const QUAI_HUONG = ['Thủy', 'Sơn', 'Lôi', 'Phong', 'Hỏa', 'Địa', 'Trạch', 'Thiên'];
// So quẻ mệnh với quẻ của hướng: hào nào khác nhau (dưới, giữa, trên) thì ra sao đó.
const SAO = {
  '001': { sao: 'Sinh Khí', tot: true, bac: 1, y: 'Tài lộc, sức sống, thăng tiến.' },
  110: { sao: 'Thiên Y', tot: true, bac: 2, y: 'Sức khỏe, quý nhân, phục hồi.' },
  111: { sao: 'Diên Niên', tot: true, bac: 3, y: 'Quan hệ bền, hôn nhân, hòa thuận.' },
  '000': { sao: 'Phục Vị', tot: true, bac: 4, y: 'Bình ổn, tĩnh tâm, học hành.' },
  100: { sao: 'Họa Hại', tot: false, bac: 5, y: 'Thị phi, trục trặc nhỏ.' },
  101: { sao: 'Lục Sát', tot: false, bac: 6, y: 'Rối rắm trong tình cảm, quan hệ.' },
  '011': { sao: 'Ngũ Quỷ', tot: false, bac: 7, y: 'Nóng nảy, hao tán bất ngờ.' },
  '010': { sao: 'Tuyệt Mệnh', tot: false, bac: 8, y: 'Hướng kỵ nhất, nên tránh cho chỗ ngủ, chỗ ngồi lâu.' },
};

function batTrach(namAm, gioi) {
  const r = namAm % 9 || 9;
  let so = rutGon(gioi === 'nam' ? 11 - r : 4 + r, false);
  if (so === 5) so = gioi === 'nam' ? 2 : 8;
  const quai = [, 'Thủy', 'Địa', 'Lôi', 'Phong', , 'Thiên', 'Trạch', 'Sơn', 'Hỏa'][so];
  const menh = BAT_QUAI[quai].hao;
  return {
    so, cung: BAT_QUAI[quai].ten, hanh: BAT_QUAI[quai].hanh,
    nhom: [1, 3, 4, 9].includes(so) ? 'Đông tứ mệnh' : 'Tây tứ mệnh',
    huong: HUONG.map((ten, i) => {
      const h = BAT_QUAI[QUAI_HUONG[i]].hao;
      return { ten, ...SAO[[...menh].map((c, k) => (c === h[k] ? 0 : 1)).join('')] };
    }),
  };
}

// Ba hạn truyền thống khi làm nhà, tính theo tuổi mụ.
function tuoiLamNha(namAm, nam) {
  const tuoiMu = nam - namAm + 1;
  const kimLau = [1, 3, 6, 8].includes(tuoiMu % 9);
  const hoangOc = tuoiMu >= 10 && [2, 4, 5].includes((Math.floor(tuoiMu / 10) + (tuoiMu % 10) - 1) % 6);
  const chi = (namAm + 8) % 12, chiNam = (nam + 8) % 12;
  // Tam hợp Thân Tý Thìn → hạn Dần Mão Thìn; Tỵ Dậu Sửu → Hợi Tý Sửu; Dần Ngọ Tuất → Thân Dậu Tuất; Hợi Mão Mùi → Tỵ Ngọ Mùi
  const tamTai = [[2, 3, 4], [11, 0, 1], [8, 9, 10], [5, 6, 7]][chi % 4].includes(chiNam);
  return { nam, tuoiMu, kimLau, hoangOc, tamTai };
}

/* ---------- Số điện thoại ---------- */

const HANH_SO = ['Thổ', 'Thủy', 'Hỏa', 'Mộc', 'Kim', 'Thổ', 'Thủy', 'Hỏa', 'Mộc', 'Kim']; // Hà Đồ
const NHOM_SO = { 1: 'a', 5: 'a', 7: 'a', 2: 'b', 4: 'b', 8: 'b', 3: 'c', 6: 'c', 9: 'c' };

// Chuẩn hóa +84/84 về 0. Trả về null nếu không phải số di động Việt Nam 10 chữ số.
const chuanSoDT = (s) => {
  const so = s.replace(/[\s.\-()]/g, '').replace(/^\+?84(?=\d{9}$)/, '0');
  return /^0[35789]\d{8}$/.test(so) ? so : null;
};

// duongDoi và hanhMenh có thể trống khi chưa có hồ sơ; khi đó hai mục ấy nhận điểm trung bình.
function luanSo(so, duongDoi, hanhMenh) {
  const cs = [...so].map(Number);
  const tong = cs.reduce((a, b) => a + b, 0);
  const soChu = rutGon(tong, false);
  const quai = (ds) => Object.keys(BAT_QUAI).find((k) => BAT_QUAI[k].so === (ds.reduce((a, b) => a + b, 0) % 8 || 8));
  // Mai Hoa Dịch Số: nửa đầu là thượng quái, nửa sau là hạ quái, hào động theo tổng.
  const que = timQue(BAT_QUAI[quai(cs.slice(5))].hao + BAT_QUAI[quai(cs.slice(0, 5))].hao);
  const haoDong = tong % 6 || 6;
  const diem = [];

  diem.push({ ten: 'Quẻ của dãy số', d: { 3: 40, 2: 26, 1: 10 }[que.muc], toiDa: 40, ro: `${que.ten}: ${que.tuong}` });

  const dd = duongDoi && rutGon(duongDoi, false);
  if (!dd) diem.push({ ten: 'Hợp số chủ đạo', d: 15, toiDa: 30, ro: 'Chưa có hồ sơ, tạm tính mức giữa.' });
  else if (dd === soChu) diem.push({ ten: 'Hợp số chủ đạo', d: 30, toiDa: 30, ro: `Dãy số rút về ${soChu}, trùng số chủ đạo của bạn.` });
  else if (NHOM_SO[dd] === NHOM_SO[soChu]) diem.push({ ten: 'Hợp số chủ đạo', d: 25, toiDa: 30, ro: `Số ${soChu} cùng nhóm với số chủ đạo ${dd}.` });
  else diem.push({ ten: 'Hợp số chủ đạo', d: 12, toiDa: 30, ro: `Số ${soChu} khác nhóm với số chủ đạo ${dd}, không xấu nhưng ít cộng hưởng.` });

  const dem = {};
  cs.slice(1).forEach((c) => { dem[HANH_SO[c]] = (dem[HANH_SO[c]] || 0) + 1; });
  if (!hanhMenh) diem.push({ ten: 'Ngũ hành', d: 10, toiDa: 20, ro: 'Chưa có hồ sơ, tạm tính mức giữa.' });
  else {
    const hop = (dem[hanhMenh] || 0) + (dem[HANH[hanhMenh].sinhBoi] || 0);
    diem.push({ ten: 'Ngũ hành', d: Math.min(20, hop * 4), toiDa: 20, ro: `${hop}/9 chữ số thuộc ${hanhMenh} hoặc ${HANH[hanhMenh].sinhBoi} (sinh cho mệnh ${hanhMenh}).` });
  }

  const chan = cs.filter((c) => c % 2 === 0).length;
  diem.push({ ten: 'Âm dương', d: 10 - Math.abs(chan - 5) * 2, toiDa: 10, ro: `${chan} số chẵn, ${10 - chan} số lẻ.` });
  return { so, tong, soChu, que, haoDong, diem, tongDiem: diem.reduce((a, b) => a + b.d, 0) };
}

if (typeof module !== 'undefined') module.exports = { rutGon, tinhThanSo, SO, NAM_CA_NHAN, namAmLich, canChi, napAm, lichNgay, amLich, ngayCaNhan, NGAY_CA_NHAN, batTrach, tuoiLamNha, chuanSoDT, luanSo, HANH, HUONG };
