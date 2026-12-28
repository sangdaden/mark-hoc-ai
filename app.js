(async function () {
  // Trang Học (hoc.html, trước 27/12/2026 là trang chủ): 7 vùng, danh sách video, ô tìm. Trang tiếng Anh (en/hoc.html) dùng chung file này: dữ liệu ở ../data, bản dịch ở ../data/en
  const EN = document.documentElement.lang === "en";
  const goc = EN ? "../" : "";
  const ic = n => '<svg class="ic" aria-hidden="true"><use href="' + goc + 'assets/icons.svg#i-' + n + '"/></svg>';
  const S = EN ? {
    hopTac: "Partnerships, sponsorships or feedback? Email us:", mediaKit: "Media kit ›", gopY: "Feedback or partnerships: message the channel's Facebook page.",
    homNay: "Today on the channel", moiToanh: "Start here", vung: "Area ", xemPhan1: "Watch part 1", xemVideo: "Watch the video",
    buoc: "Step ", batDau: "Start with #", stats: (a, b) => a + " videos · " + b + " series · a new video every day",
    soTheoDoi: "followers", soLuotXem: "views", soVideo: "videos", soSeries: "series", soNgay: (d, n) => "Channel figures on " + d + " across " + n + " platforms · ", soKit: "Media kit ›",
    tatCa: "All", locThe: "Filter by tag", locSeries: "Filter by series", sapRa: "Coming soon", le: n => n + (n === 1 ? " standalone video" : " standalone videos"), phan: n => n + " parts",
    raMat: "Out ", goiY: "Tap a series to see its videos.", dong: "Close", xemYt: n => "Watch video #" + n + " on YouTube (in Vietnamese)", docBai: "Read the article ›",
    hot: "Popular", noiBat: "Featured", moi: "New", choi: "Interactive", coChoi: "Has games", dangDo: n => "Finish lesson #" + n, hocKe: n => "Next lesson: #" + n, xemThem: n => "Show more series (" + n + " left)",
    hoiBit: q => "Ask Bit: “" + q + "”, Bit answers with the exact part of a video ›",
    soKq: n => n === 1 ? "1 video matches, listed below ↓" : n + " videos match, best matches first ↓", soKqSeries: n => n + " series on this topic, listed below ↓", cungChuDe: "Series on this topic", themKq: n => "Show more videos (" + n + " left)", nhomMoi: "New on the channel", soKqGan: n => "No exact match. Closest " + (n === 1 ? "video" : n + " videos") + " below ↓", kq0: "No video matches. Try a shorter word, or one of these:", goiYTim: ["token", "prompt", "deepfake"], tuDien: "AI glossary ›",
    at: { nhan: "Online safety for the whole family", tieuDe: "AI scams: learn to spot them before you meet one", tram: "Open the AI scam help desk ›",
      dan: "Fake voices, fake video calls, fake texts. Three 2-minute games and short videos to watch with your family.",
      tro: [["Scam or real?", "13 situations on a phone screen", "Game"], ["The fake-voice call", "Pick up and choose what to say", "Game"],
        ["Paste or don't paste?", "What never to paste into AI", "Game"], ["Family printables", "A family password card for the fridge", "Print"]] }
  } : {
    hopTac: "Hợp tác, tài trợ hoặc góp ý? Gửi email cho kênh:", mediaKit: "Thông tin hợp tác ›", gopY: "Góp ý hoặc hợp tác: nhắn tin cho trang Facebook của kênh.",
    homNay: "Hôm nay trên kênh", moiToanh: "Bắt đầu ở đây", vung: "Vùng ", xemPhan1: "Xem phần 1", xemVideo: "Xem video",
    buoc: "Bước ", batDau: "Bắt đầu với #", stats: (a, b) => a + " video" + " · " + b + " series · video mới mỗi ngày",
    soTheoDoi: "người theo dõi", soLuotXem: "lượt xem", soVideo: "video", soSeries: "series", soNgay: (d, n) => "Số liệu kênh ngày " + d + " trên " + n + " nền tảng · ", soKit: "Xem media kit ›",
    tatCa: "Tất cả", locThe: "Lọc theo thẻ", locSeries: "Lọc theo series", sapRa: "Sắp ra mắt", le: n => n + " video lẻ", phan: n => n + " phần",
    raMat: "Ra mắt ", goiY: "Bấm vào một series để xem danh sách video.", dong: "Đóng", xemYt: n => "Xem video #" + n + " trên YouTube", docBai: "Đọc bài viết ›",
    hot: "Xem nhiều", noiBat: "Nổi bật", moi: "Mới", choi: "Tương tác", coChoi: "Có trò chơi", dangDo: n => "Đọc nốt bài #" + n, hocKe: n => "Học tiếp bài #" + n, xemThem: n => "Xem thêm series (còn " + n + ")",
    hoiBit: q => "Hỏi Bit: “" + q + "”, Bit trả lời bằng đúng đoạn trong video ›",
    soKq: n => n === 1 ? "1 video khớp, xem ngay bên dưới ↓" : n + " video khớp, bài sát nhất ở trên cùng ↓", soKqSeries: n => n + " series cùng chủ đề, xem ngay bên dưới ↓", cungChuDe: "Series cùng chủ đề", themKq: n => "Xem thêm video (còn " + n + ")", nhomMoi: "Video mới trên kênh", soKqGan: n => "Chưa có video khớp đủ các chữ, đây là " + n + " video gần nhất ↓", kq0: "Chưa có video nào khớp. Thử từ ngắn hơn, hoặc một chữ hay tìm:", goiYTim: ["token", "prompt", "deepfake"], tuDien: "Từ điển AI ›",
    at: { nhan: "An toàn số cho cả nhà", tieuDe: "Lừa đảo bằng AI: tập nhận ra trước khi gặp thật", tram: "Vào Trạm chống lừa đảo AI ›",
      dan: "Giọng giả, video call giả, tin nhắn giả. Ba trò chơi 2 phút và các video ngắn để cả nhà cùng xem.",
      tro: [["Lừa đảo hay thật?", "13 tình huống trên màn hình điện thoại", "Trò chơi"], ["Cuộc gọi giả giọng", "Nghe máy và chọn cách trả lời", "Trò chơi"],
        ["Dán hay không dán?", "Thứ gì không được dán vào AI", "Trò chơi"], ["Đồ in cho gia đình", "Thẻ mật khẩu gia đình dán tủ lạnh", "Đồ in"]] }
  };
  // Người quay lại: thẻ mở đúng bài đang đọc dở hoặc bài kế (bai-viet.js ghi "mhai-hoc-do"), đứng trên cùng, không chờ tải dữ liệu
  const onNhanh = document.getElementById("on-nhanh");
  try {
    const d = JSON.parse(localStorage.getItem("mhai-hoc-do"));
    if (onNhanh && d && /^\d+-[\w-]+\.html$/.test(d.tep)) {
      const a = document.createElement("a"), chu = document.createElement("span"), viec = document.createElement("small"), mui = document.createElement("span");
      a.className = "hoc-do"; a.href = "bai/" + d.tep;
      viec.textContent = d.nua ? S.dangDo(d.so) : S.hocKe(d.so);
      chu.append(viec);
      if (!!d.en === EN) { const ten = document.createElement("b"); ten.textContent = d.ten; chu.append(ten); }
      mui.className = "hoc-do-mui"; mui.setAttribute("aria-hidden", "true"); mui.textContent = "›";
      a.append(chu, mui);
      a.addEventListener("click", () => { if (window.mhaiDo) window.mhaiDo("hoc-do", { noi: "hoc", so: String(d.so) }); });
      onNhanh.before(a);
    }
  } catch (e) {}
  async function load(name) {
    if (window.__DATA && window.__DATA[name]) return window.__DATA[name];
    const r = await fetch(goc + "data/" + name + ".json", { cache: "no-cache" });
    return r.json();
  }
  // Lịch ra mắt (số video -> YYYY-MM-DD); thiếu file thì coi như video nào cũng đã ra
  // anh.json: ảnh bìa của video mới (scripts/tao_anh.py); video không có ảnh giữ thẻ chữ như cũ
  // series-bia.json: ảnh bìa từng series (scripts/tao_anh.py) cho đầu series và nút chọn series
  // noi-bat.json: pho_bien = video được xem nhiều nhất (scripts/gom_video.py tính từ sổ cái), noi_bat = video Sang chọn tay
  // nhom-series.json: nhóm lớn cho hàng chọn chủ đề (Sang 15/10: 59 series xếp một hàng cuộn ngang quá dài)
  const [kenh, seriesVi, videosVi, banDo, lich, seriesEn, videosEn, anh, biaSeries, noiBat, nhomData, soLieu, tuongTac, yt, vuaXem] = await Promise.all([load("kenh"), load("series"), load("videos"),
    load(EN ? "en/ban-do" : "ban-do"), load("lich-ra-mat").catch(() => ({})),
    EN ? load("en/series") : null, EN ? load("en/videos") : null, load("anh").catch(() => ({})), load("series-bia").catch(() => ({})),
    load("noi-bat").catch(() => ({})), load("nhom-series").catch(() => ({ nhom: [] })), load("so-lieu-kenh").catch(() => null), load("tuong-tac").catch(() => ({ video: [] })), load("youtube-id").catch(() => ({})), load("vua-xem").catch(() => ({}))]);
  // Bản tiếng Anh: thay tên/mô tả bằng bản dịch, giữ tên tiếng Việt (ytTen) để tìm video trên YouTube
  const series = EN ? seriesVi.map(s => Object.assign({}, s, seriesEn[s.id] || {})) : seriesVi;
  const videos = videosVi.map(v => {
    const d = EN && videosEn[v.so];
    return d ? Object.assign({}, v, d, { ytTen: v.chu_de }) : Object.assign({}, v, { ytTen: v.chu_de });
  });
  // Hôm nay theo giờ Việt Nam; ?hom-nay=YYYY-MM-DD để thử
  const homNayQ = new URLSearchParams(location.search).get("hom-nay");
  const homNay = /^\d{4}-\d{2}-\d{2}$/.test(homNayQ || "") ? homNayQ
    : new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  // "sap" trong lich-ra-mat.json: video chưa có lịch đăng (Sang chọn 24/11/2026), hiện "Sắp ra mắt" không ghi ngày
  // Bài "sap" đã có video trên YouTube (youtube-id.json) thì xem được ngay trong bài, không ghi "Sắp ra mắt" (giống bai-viet.js)
  const chuaRa = so => !!lich[so] && lich[so] > homNay && !(lich[so] === "sap" && yt[so]);
  const nhanRa = so => /^\d{4}-/.test(lich[so]) ? S.raMat + ngayThang(lich[so]) : S.sapRa;
  // Nhãn gây chú ý: Xem nhiều (pho_bien), Nổi bật (noi_bat), Mới (ra mắt trong 7 ngày gần nhất)
  const truoc7 = new Date(Date.parse(homNay) - 6 * 864e5).toISOString().slice(0, 10);
  const hot = new Set(noiBat.pho_bien || []), chon = new Set(noiBat.noi_bat || []);
  // tuong-tac.json (tao_bai_viet.py): video có trò chơi trên web, nhãn "Tương tác" giống bên Vũ Trụ Khác
  const choi = new Set((tuongTac.video || []).map(String));
  const moi = so => !!lich[so] && lich[so] <= homNay && lich[so] >= truoc7;
  // trenBia: trên ảnh bìa loạt bài chỉ giữ nhãn hiếm, để không che mặt Mark; "có trò chơi" nằm dưới tên loạt
  const nhanHtml = (dsSo, trenBia) => {
    const co = f => dsSo.some(f);
    return (co(so => chon.has(so)) ? '<span class="hh hh-chon">' + ic("star") + S.noiBat + "</span>" : "") +
      (co(so => hot.has(so)) ? '<span class="hh hh-hot">' + ic("flame") + S.hot + "</span>" : "") +
      (co(moi) ? '<span class="hh hh-moi">' + S.moi + "</span>" : "") +
      (!trenBia && co(so => choi.has(String(so))) ? '<span class="hh hh-choi">' + ic("gamepad") + S.choi + "</span>" : "");
  };
  // Thẻ của một series (để xếp series có thẻ lên đầu và lọc theo thẻ): Mới > Xem nhiều > Tương tác > Nổi bật
  const LOAI_THE = [["moi", () => S.moi, ""], ["hot", () => S.hot, "flame"], ["choi", () => S.choi, "gamepad"], ["chon", () => S.noiBat, "star"]];
  const theCua = g => {
    const ds = g.items.map(v => v.so), co = f => ds.some(f);
    return { moi: co(moi), hot: co(so => hot.has(so)), choi: co(so => choi.has(String(so))), chon: co(so => chon.has(so)) };
  };
  const diemThe = g => { const c = theCua(g); return (c.moi ? 8 : 0) + (c.hot ? 4 : 0) + (c.choi ? 2 : 0) + (c.chon ? 1 : 0); };
  const xepThe = ds => ds.map((g, i) => [g, diemThe(g), i]).sort((a, b) => (b[1] > 0) - (a[1] > 0) || b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
  const THANG = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const ngayThang = d => EN ? THANG[+d.slice(5, 7) - 1] + " " + (+d.slice(8, 10)) : d.slice(8, 10) + "/" + d.slice(5, 7);

  document.querySelectorAll("[data-kenh]").forEach(a => {
    const url = kenh[a.dataset.kenh];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; } else a.hidden = true;
  });
  const lienHe = document.getElementById("lien-he");
  if (!lienHe) { /* trang Học không có khối liên hệ */ }
  else if (kenh.email) lienHe.innerHTML = '<b>' + S.hopTac + '</b><a class="btn btn-mail" href="mailto:' + kenh.email + '">' + ic("mail") + kenh.email + '</a><a class="btn" href="hop-tac.html">' + S.mediaKit + "</a>";
  else lienHe.textContent = S.gopY;
  // TC1 (10/12/2026): trên điện thoại gập "Về kênh" thành một dòng bấm mở; máy tính giữ nguyên
  const aboutChu = document.querySelector(".about .about-text");
  if (aboutChu && matchMedia("(max-width: 760px)").matches) {
    const hop = document.createElement("details"), tom = document.createElement("summary");
    hop.className = "about-hop";
    tom.textContent = EN ? "About the channel · Custom explainer videos" : "Về kênh · Nhận làm video theo yêu cầu";
    hop.appendChild(tom);
    while (aboutChu.firstChild) hop.appendChild(aboutChu.firstChild);
    aboutChu.appendChild(hop);
    hop.addEventListener("toggle", () => { if (hop.open && window.mhaiDo) window.mhaiDo("mo-ve-kenh", {}); });
  }

  const norm = s => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  const thuong = s => (s || "").normalize("NFC").toLowerCase(); // như norm nhưng giữ dấu
  const oTim = ds => ({ tim: ds.map(norm), goc: ds.map(thuong) });
  const esc = s => (s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const groups = series.map(s => {
    const items = videos.filter(v => v.so >= s.tu && v.so <= s.den).map(v => {
      const m = v.chu_de.match(/^.*?\(((?:Phần|Part) \d+\/\d+)\):\s*(.*)$/);
      const mVi = v.ytTen.match(/^.*?\(Phần \d+\/\d+\):\s*(.*)$/);
      const title = m ? m[2] : v.chu_de;
      const part = m ? m[1] : "";
      const desc = v.mo_ta;
      return { ...v, title, part, desc, ytTitle: mVi ? mVi[1] : v.ytTen, ...oTim([title, v.tieu_de, v.mo_ta, s.ten, s.tags.join(" ")]) };
    });
    return { ...s, items, ...oTim([[s.ten, s.tags.join(" ")].join(" ")]) };
  }).filter(g => g.items.length);
  // Bài làm từ video mới trên kênh (#400 trở lên, data/vua-xem.json do scripts/tao_video_moi.py ghi) chưa thuộc series nào, nên chỉ hiện khi tìm
  const nhomMoi = { id: "", ten: S.nhomMoi, items: (vuaXem[EN ? "en" : "vi"] || []).map(m => {
    yt[m.so] = yt[m.so] || { id: m.yt, loai: "dai" };
    if (m.anh) anh[m.so] = anh[m.so] || { the: m.anh };
    return { so: m.so, slug: m.slug, title: m.ten, part: "", desc: m.mo_ta, ...oTim([m.ten, m.ten_video, m.mo_ta, S.nhomMoi, ""]) };
  }) };

  // Có mã video thì mở thẳng video, chưa có mới tìm theo tên trên kênh
  const ytLink = v => yt[v.so] ? "https://www.youtube.com/" + (yt[v.so].loai === "dai" ? "watch?v=" : "shorts/") + yt[v.so].id : kenh.youtube + "/search?query=" + encodeURIComponent(v.ytTitle);
  const pad = n => String(n).padStart(2, "0");
  // Mỗi video có một bài viết tĩnh (scripts/tao_bai_viet.py) để Google tìm thấy
  const baiLink = v => "bai/" + pad(v.so) + "-" + v.slug + ".html";
  const bySo = {};
  groups.forEach(g => g.items.forEach(v => { bySo[v.so] = { v, g }; }));

  // Góc "An toàn số" (Sang chọn W1, 19/10): video lừa đảo kéo người xem nhiều nhất nên trang chủ đưa thẳng tới 3 trò chơi và các video chống lừa đảo.
  // Nút chính dẫn vào Trạm chống lừa đảo AI (20/10); lộ trình chống lừa đảo nằm trong trạm.
  // Chữ trong S.at, ảnh thẻ là cảnh trong assets/anh/nha/ (phong cách mới 27/12/2026).
  const AT_TRO = [["lua-dao-hay-that.html", "anh/nha/lua" + (EN ? "-en" : "") + ".webp", "lua-dao"], ["cuoc-goi-gia-giong.html", "anh/nha/s-tr-ba-nam.webp", "cuoc-goi"],
    ["dan-hay-khong.html", "anh/nha/s-an-toan-so-2.webp", "dan"], ["do-in-gia-dinh.html", "anh/nha/s-gia-dinh-ai.webp", "do-in"]];
  const AT_VIDEO = [[14, "s-dung-de-ai-lua"], [108, "s-tr-ba-nam-bep"], [109, "s-hoi-ai-ra-ket-qua"], [112, "s-doc-tin-ai"]];
  const theTro = (t, i, nho) => '<a class="at-the at-tro at-k-' + t[2] + (nho ? " at-nho" : "") + '" href="' + t[0] + '" data-at="' + t[2] + '"><span class="at-anh"><img src="' + goc + "assets/" + t[1] +
    '" alt="" width="800" height="533" loading="lazy" decoding="async"></span><span class="at-chu"><span class="at-nhan">' + ic("gamepad") + S.at.tro[i][2] + "</span><b>" + S.at.tro[i][0] + "</b>" +
    (nho ? "" : "<span>" + S.at.tro[i][1] + "</span>") + "</span></a>";
  const theVideo = ([so, canh]) => {
    const hit = bySo[so];
    if (!hit) return "";
    // Bài viết có sẵn trước ngày video ra mắt, nên thẻ vẫn hiện, kèm nhãn ngày ra mắt
    const v = hit.v, sap = chuaRa(so) ? '<span class="at-sap">' + nhanRa(so) + "</span>" : "";
    return '<a class="at-the at-video" href="' + baiLink(v) + '" data-at="video-' + so + '"><span class="at-anh"><img src="' + goc + "assets/anh/nha/" + canh +
      '.webp" alt="" width="800" height="533" loading="lazy" decoding="async"></span><span class="at-chu"><span class="at-nhan">' + ic("play") + "#" + so + "</span><b>" + esc(v.title) + "</b>" + sap + "</span></a>";
  };
  const atDo = (e, noi) => {
    const l = e.target.closest("[data-at]");
    if (l && window.mhaiDo) window.mhaiDo("an-toan-so", { the: l.dataset.at, noi: noi });
  };
  const at = document.getElementById("an-toan");
  if (at) {
    at.innerHTML = '<div class="at-dau"><div><p class="eyebrow">' + ic("chong-lua-dao") + S.at.nhan + '</p><h2 id="an-toan-h">' + S.at.tieuDe + '</h2><p class="at-dan">' + S.at.dan +
      '</p></div><a class="btn btn-yt" href="tram-chong-lua-dao.html" data-at="tram">' + S.at.tram + '</a></div><div class="at-hang">' +
      AT_TRO.map((t, i) => theTro(t, i)).join("") + AT_VIDEO.map(theVideo).join("") + "</div>";
    at.hidden = false;
    at.addEventListener("click", e => atDo(e, "trang-chu"));
  }

  // Dải "Hôm nay trên kênh": video có ngày ra mắt đúng hôm nay; không có thì ẩn
  const homNayV = Object.values(bySo).filter(x => lich[x.v.so] === homNay).map(x => x.v).sort((a, b) => a.so - b.so);
  const dai = document.getElementById("hom-nay");
  if (dai && homNayV.length) {
    dai.innerHTML = '<p class="today-head">' + S.homNay + ' <span>' + ngayThang(homNay) + '</span></p><ul class="today-list">' +
      homNayV.map(v => '<li><a href="' + baiLink(v) + '"><span class="num">#' + pad(v.so) + "</span>" + esc(v.title) + "</a></li>").join("") + "</ul>";
    dai.hidden = false;
  }

  // Sang 15/10 chọn "Gọn hết": 7 vùng là một hàng thẻ ảnh bìa cuộn ngang (ảnh bìa series đầu của vùng), mỗi series là một nút nhỏ.
  // Lộ trình 3 bước (banDo.lo_trinh) không vẽ nữa: trang chủ chỉ còn hai thẻ Lộ trình 7 ngày và Lộ trình theo ngành.
  // Ảnh bìa mỗi vùng: series đầu tiên có ảnh bìa mà vùng trước chưa dùng (vùng 1 và 2 cùng mở đầu bằng "Khái niệm nền tảng")
  const biaDaDung = new Set();
  const biaVung = r => {
    const ds = r.muc.map(m => bySo[m.so]).filter(hit => hit && biaSeries[hit.g.id] && biaSeries[hit.g.id].bia);
    const hit = ds.find(h => !biaDaDung.has(h.g.id)) || ds[0];
    if (!hit) return null;
    biaDaDung.add(hit.g.id);
    return { anh: goc + biaSeries[hit.g.id].bia, v: hit.v };
  };
  document.getElementById("vung").innerHTML = banDo.vung.map((r, i) => {
    const bia = biaVung(r);
    return '<li class="region' + (i ? "" : " is-mo") + '">' + (bia ? '<a class="rg-bia" href="' + baiLink(bia.v) + '" tabindex="-1" aria-hidden="true"><img src="' + bia.anh + '" alt="" width="480" height="270" loading="lazy" decoding="async"></a>' : "") +
      '<div class="region-top">' + (i === 0 ? '<span class="region-pick">' + S.moiToanh + '</span>' : "") + '<span class="region-emoji">' + ic(r.icon) + '</span><div><span class="region-num">' + S.vung + (i + 1) +
      '</span><h3>' + esc(r.ten) + '</h3></div></div><p class="region-desc">' + esc(r.mo_ta) + '</p><ul class="rg-mon">' +
      r.muc.map(m => {
        const hit = bySo[m.so];
        const nhan = '<b>' + esc(m.ten) + '</b><span class="region-range">' + esc(m.nhan) + "</span>";
        return "<li>" + (hit ? '<a href="' + baiLink(hit.v) + '">' + nhan + " ›</a>" : "<span>" + nhan + "</span>") + "</li>";
      }).join("") + "</ul></li>";
  }).join("");
  // UX vòng 2 (27/12/2026): trên điện thoại 7 vùng là danh sách dọc, bấm tên vùng thì mở các series bên trong (trước đây thẻ vùng chỉ có tên, không bấm được)
  const vungDt = matchMedia("(max-width: 760px)");
  const ganVung = () => document.querySelectorAll("#vung .region").forEach((li, i) => {
    const h = li.querySelector("h3"), ten = h.textContent;
    if (!vungDt.matches) { h.textContent = ten; return; }
    if (h.querySelector("button")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "rg-nut"; b.textContent = ten;
    li.querySelector(".rg-mon").id = "vung-mon-" + (i + 1);
    b.setAttribute("aria-controls", "vung-mon-" + (i + 1));
    b.setAttribute("aria-expanded", li.classList.contains("is-mo"));
    b.addEventListener("click", () => b.setAttribute("aria-expanded", li.classList.toggle("is-mo")));
    h.replaceChildren(b);
  });
  ganVung();
  vungDt.addEventListener("change", ganVung);

  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const nSeries = groups.filter(g => !g.le).length;
  // Series "Sắp ra mắt": theo ngày ra mắt nếu đủ ngày, không thì theo cờ sap_ra_mat
  const sapRa = g => g.items.every(v => lich[v.so]) ? g.items.every(v => chuaRa(v.so)) : !!g.sap_ra_mat;
  // Số liệu kênh thật (data/so-lieu-kenh.json, cập nhật từ Metricool) thành các ô số; thiếu file thì chỉ còn số video và series
  // Làm tròn xuống giống tron() trong scripts/tao_bai_viet.py để trang chủ và trang Hợp tác ghi cùng một số
  const soGon = n => n >= 10000 ? Math.floor(n / 1000) + "K+" : n >= 1000 ? (Math.floor(n / 100) / 10 + "K+").replace(".", EN ? "." : ",")
    : (n >= 100 ? Math.floor(n / 50) * 50 : n) + "+";
  const oSo = [];
  if (soLieu && soLieu.nguoi_theo_doi) oSo.push([soGon(soLieu.nguoi_theo_doi), S.soTheoDoi, "users"], [soGon(soLieu.luot_xem), S.soLuotXem, "flame"]);
  oSo.push([total + "", S.soVideo, "clapperboard"], [nSeries + "", S.soSeries, "book-open"]);
  const elSo = document.getElementById("stats");
  if (elSo) elSo.innerHTML = oSo.map(o => '<li><span class="hs-ic">' + ic(o[2]) + '</span><b>' + o[0] + '</b><span>' + o[1] + '</span></li>').join("");
  if (elSo && soLieu && soLieu.cap_nhat) {
    const [y, m, d] = soLieu.cap_nhat.split("-").map(Number);
    const ghi = document.createElement("p");
    ghi.className = "hero-so-ghi";
    ghi.innerHTML = esc(S.soNgay(EN ? d + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1] + " " + y : d + "/" + m + "/" + y, soLieu.so_nen_tang || 5)) + '<a href="hop-tac.html">' + S.soKit + "</a>";
    elSo.after(ghi);
  }

  // Hàng chọn chủ đề hai tầng: "Tất cả" + vài nhóm lớn (có icon), bấm nhóm thì hiện lưới ảnh bìa các series trong nhóm
  // và một hàng series nhỏ xuống dòng (không cuộn ngang) để lọc riêng một series. current = "tat-ca" | "nhom-<id>" | id series.
  const chips = document.getElementById("chips");
  const chipsCon = document.createElement("div");
  chipsCon.className = "chips chips-con";
  chipsCon.setAttribute("role", "tablist");
  chipsCon.setAttribute("aria-label", S.locSeries);
  chipsCon.hidden = true;
  chips.after(chipsCon);
  let current = "tat-ca";
  try { current = localStorage.getItem("mhai-series") || current; } catch (e) {}
  const byId = {};
  groups.forEach(g => { byId[g.id] = g; });
  const nhomDs = (nhomData.nhom || []).map(n => ({ id: "nhom-" + n.id, icon: n.icon, ten: EN ? n.en || n.ten : n.ten, ds: n.series.filter(id => byId[id]) }));
  const nhomCua = {};
  nhomDs.forEach(n => n.ds.forEach(id => { nhomCua[id] = n; }));
  // Series mới chưa được xếp nhóm: cho vào nhóm đầu để không bị mất
  if (nhomDs.length) groups.forEach(g => { if (!nhomCua[g.id]) { nhomDs[0].ds.push(g.id); nhomCua[g.id] = nhomDs[0]; } });
  const byNhom = {};
  nhomDs.forEach(n => { byNhom[n.id] = n; });
  if (current !== "tat-ca" && !byId[current] && !byNhom[current]) current = "tat-ca";
  const hashSeries = () => { let id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} return byId[id] ? id : ""; };
  // Link từ bài viết về series (#id-series): về lưới "Tất cả" và mở đúng series đó
  if (hashSeries()) current = "tat-ca";
  const biaNho = id => biaSeries[id] ? '<img class="chip-bia" src="' + goc + biaSeries[id].nho + '" alt="" width="96" height="54" loading="lazy" decoding="async">' : "";
  const demVideo = ids => ids.reduce((n, id) => n + byId[id].items.length, 0);
  chips.innerHTML = '<button class="chip" role="tab" id="chip-tat-ca" data-id="tat-ca">' + esc(S.tatCa) + "<small>" + total + "</small></button>" +
    nhomDs.map(n => '<button class="chip chip-nhom" role="tab" id="chip-' + n.id + '" data-id="' + n.id + '">' + ic(n.icon) + esc(n.ten) + "<small>" + demVideo(n.ds) + "</small></button>").join("");
  const nhomDangMo = () => byNhom[current] || nhomCua[current] || null;
  function veChipsCon() {
    const n = nhomDangMo();
    chipsCon.hidden = !n;
    if (!n) { chipsCon.innerHTML = ""; return; }
    chipsCon.innerHTML = n.ds.map(id => { const g = byId[id]; return '<button class="chip' + (biaSeries[id] ? " co-bia" : "") + '" role="tab" id="chip-' + id + '" data-id="' + id + '">' + biaNho(id) + esc(g.ten) + "<small>" + g.items.length + "</small></button>"; }).join("");
  }
  const chonChip = e => {
    const b = e.target.closest(".chip"); if (!b) return;
    // Bấm lại series đang chọn thì quay về cả nhóm
    current = b.dataset.id === current && nhomCua[current] ? nhomCua[current].id : b.dataset.id;
    try { localStorage.setItem("mhai-series", current); } catch (e) {}
    render();
  };
  chips.addEventListener("click", chonChip);
  chipsCon.addEventListener("click", chonChip);

  const box = document.getElementById("danh-sach");
  const input = document.getElementById("tim");
  input.addEventListener("input", render);
  // Ô tìm ở trang 404 gửi tới /?q=...: điền sẵn từ khóa và cuộn tới danh sách video
  const qTim = (new URLSearchParams(location.search).get("q") || "").trim().slice(0, 80);
  if (qTim) {
    input.value = qTim;
    requestAnimationFrame(() => { render(); const dm = document.getElementById("video"); if (dm) dm.scrollIntoView(); });
  }

  const range = g => {
    const a = g.items[0].so, b = g.items[g.items.length - 1].so;
    return "#" + pad(a) + (b > a ? "–" + pad(b) : "");
  };
  const demPhan = g => (g.le ? S.le(g.items.length) : S.phan(g.items.length)) + " · " + range(g);
  // Kết quả tìm xếp theo độ khớp (Sang chọn 28/12/2026): trước đây xếp theo thứ tự series, gõ "prompt" ra 116 bài vì tính cả thẻ của series.
  // Mỗi chữ lấy điểm ở chỗ khớp nhất (tên bài > tên video > mô tả > tên series > thẻ của series); khớp từ đầu một từ hơn khớp giữa từ ("ai" trong "bài").
  const DIEM = [12, 7, 4, 3, 2];
  // Chữ hỏi và chữ nối không bắt buộc phải khớp, để "RAG là gì", "how to write a prompt" ra như gõ "RAG", "write prompt". Đi với một con số thì bỏ cả chữ "bài", "video".
  const CHU_NOI = new Set((EN ? "what is are was how to do does did a an the of in on for and or with i my me can could should why when it its be this that you your about"
    : "là gì thế nào như sao vì tại làm để cách có không và của cho những các một thì mà với bằng được về ở khi nên hay la gi the nao nhu lam de cach co khong va cua cho nhung cac mot thi voi bang duoc khi nen").split(" "));
  const CHU_SO = new Set("bài bai video số so tập tap clip lesson episode number".split(" "));
  const laSo = w => /^#?\d+$/.test(w);
  const chuCan = tu => {
    const coSo = tu.some(t => laSo(t[0])), con = tu.filter(t => !CHU_NOI.has(t[1]) && !(coSo && CHU_SO.has(t[1])));
    return con.length ? con : tu;
  };
  const daiKy = /[\p{L}\p{N}]/u;
  const khopTu = (chu, w) => {
    let i = chu.indexOf(w), kq = 0;
    for (; i >= 0 && kq < 3; i = chu.indexOf(w, i + 1)) kq = Math.max(kq, i && daiKy.test(chu[i - 1]) ? 1 : daiKy.test(chu[i + w.length] || "") ? 2 : 3);
    return kq; // 3: đúng cả từ, 2: đầu từ, 1: giữa từ
  };
  // w: chữ đã bỏ dấu, g: chữ đúng như người ta gõ. Gõ có dấu thì chỗ khớp đúng dấu được đủ điểm, khác dấu được nửa điểm.
  // Chữ 1–2 ký tự phải đúng cả từ và đúng dấu, không thì "y tế" ra bài có chữ "ý tên", "vẽ" ra mọi bài có chữ "về".
  // Chữ dài hơn phải khớp từ đầu một từ, không thì "rag" ra bài có chữ "drag", "storage".
  // noi (tìm nới, khi gõ một chữ mà không ra gì): chữ ngắn được khớp đầu từ, chữ dài được khớp giữa từ, để gõ dở "pr" vẫn thấy bài "prompt".
  const khopChu = (o, i, w, g, noi) => {
    const ngan = w.length <= 2, du = k => k >= (ngan ? 3 : 2) - (noi ? 1 : 0) ? k : 0;
    if (g === w) return du(khopTu(o.tim[i], w));
    return du(khopTu(o.goc[i], g)) || (ngan ? 0 : du(khopTu(o.tim[i], w)) / 2);
  };
  // thieu: không bài nào khớp đủ chữ thì nhận bài khớp ít nhất một nửa, trong đó có một chữ dài hơn 2 ký tự
  const diemTim = (v, tu, q, noi, thieu) => {
    let tong = 0, rieng = false, hut = 0, dai = false;
    for (const [w, g] of tu) {
      if (laSo(w) && +w.replace("#", "") === v.so) { tong += 40; rieng = dai = true; continue; }
      let cao = 0;
      DIEM.forEach((d, i) => { const k = khopChu(v, i, w, g, noi); if (k && i < 3) rieng = true; cao = Math.max(cao, d * k / 3); });
      if (!cao && !thieu) return 0;
      if (!cao) hut++;
      else if (w.length > 2) dai = true;
      tong += cao;
    }
    if (thieu && (hut * 2 > tu.length || !dai)) return 0;
    if (!rieng) return 0; // chỉ khớp tên series thì để thẻ series bên dưới lo
    if (/ /.test(q[0])) DIEM.forEach((d, i) => { if (khopChu(v, i, q[0], q[1], noi) > 1) tong += d; });
    return tong * (1 - hut / tu.length);
  };
  const rowHtml = (g, v, tim) => {
    const link = chuaRa(v.so)
      ? '<span class="row-soon">' + nhanRa(v.so) + "</span>"
      : !lich[v.so] && g.sap_ra_mat
      ? '<span class="row-soon">' + S.sapRa + '</span>'
      : '<a class="row-link" target="_blank" rel="noopener" href="' + ytLink(v) + '" aria-label="' + S.xemYt(pad(v.so)) + '">' + ic("play") + "YouTube</a>";
    const a = anh[v.so];
    const hinh = a && a.the ? '<a class="row-thumb" href="' + baiLink(v) + '" tabindex="-1"><img src="' + goc + a.the + '" alt="' + esc(v.title) +
      '" width="640" height="360" loading="lazy" decoding="async"></a>' : "";
    return '<li class="row' + (hinh ? " co-anh" : "") + '"><span class="num">#' + pad(v.so) + "</span>" + hinh + '<div class="row-main"><p class="row-title">' +
      (v.part ? '<span class="row-part">' + v.part + "</span>" : "") + '<a href="' + baiLink(v) + '">' + esc(v.title) + '</a>' + nhanHtml([v.so]) + '</p>' + (tim ? '<p class="row-series">' + esc(g.ten) + "</p>" : "") + '<p class="row-desc">' + esc(v.desc) +
      '</p><a class="row-read" href="' + baiLink(v) + '">' + S.docBai + '</a></div>' + link + "</li>";
  };
  // Một series dạng danh sách: đầu thẻ (ảnh bìa, tên, mô tả, thẻ) + các video. Dùng cho kết quả tìm/lọc và hộp mở series
  const khoi = (g, items, tag, hId) => {
    const bia = biaSeries[g.id];
    const head = '<div class="series-head' + (bia ? " co-bia" : "") + '">' + (bia ? '<img class="series-bia" src="' + goc + bia.bia + '" alt="" width="480" height="270" loading="lazy" decoding="async">' : "") +
      "<" + tag + (hId ? ' id="' + hId + '"' : "") + ">" + esc(g.ten) + (sapRa(g) ? '<span class="soon">' + S.sapRa + '</span>' : "") +
      "</" + tag + '><span class="series-range">' + demPhan(g) + "</span>" +
      '<p class="series-desc">' + esc(g.mo_ta) + '</p><div class="tags">' + g.tags.map(t => "<span>" + esc(t) + "</span>").join("") + "</div></div>";
    return head + '<ol class="list">' + items.map(v => rowHtml(g, v)).join("") + "</ol>";
  };
  // Xem "Tất cả" (không tìm): lưới ảnh bìa, mỗi thẻ là link #id-series mở hộp danh sách video của series đó
  const theHtml = g => {
    const bia = biaSeries[g.id], nhan = nhanHtml(g.items.map(v => v.so), true);
    return '<li><a class="series-card" id="the-' + g.id + '" href="#' + g.id + '"><span class="sc-cover">' + (nhan ? '<span class="sc-hh">' + nhan + "</span>" : "") +
      (bia ? '<img src="' + goc + bia.bia + '" alt="" width="480" height="270" loading="lazy" decoding="async">' : "") +
      '</span><span class="sc-body"><span class="sc-title">' + esc(g.ten) + '</span><span class="sc-foot"><span class="sc-meta">' + demPhan(g) + "</span>" +
      (theCua(g).choi ? '<span class="sc-choi">' + ic("gamepad") + S.coChoi + "</span>" : "") +
      (sapRa(g) ? '<span class="soon">' + S.sapRa + "</span>" : "") + "</span></span></a></li>";
  };

  let soThe = 0;
  // Hàng lọc theo thẻ trên lưới series: chỉ hiện thẻ đang có ít nhất một series; bấm lại thẻ đang chọn để bỏ lọc
  let locThe = "";
  const locTheo = ds => xepThe(locThe ? ds.filter(g => theCua(g)[locThe]) : ds);
  const thanhLoc = ds => {
    const dem = {};
    ds.forEach(g => { const c = theCua(g); LOAI_THE.forEach(([k]) => { if (c[k]) dem[k] = (dem[k] || 0) + 1; }); });
    if (locThe && !dem[locThe]) locThe = "";
    const nut = LOAI_THE.filter(([k]) => dem[k]);
    if (!nut.length) return "";
    return '<div class="loc-the" role="group" aria-label="' + S.locThe + '"><button type="button" class="lt-nut" data-the="" aria-pressed="' + !locThe + '">' + esc(S.tatCa) + "</button>" +
      nut.map(([k, ten, icon]) => '<button type="button" class="lt-nut lt-' + k + '" data-the="' + k + '" aria-pressed="' + (locThe === k) + '">' + (icon ? ic(icon) : "") + ten() + "<small>" + dem[k] + "</small></button>").join("") + "</div>";
  };
  let qCu = "", soDong = 12; // kết quả tìm: từ khóa đang hiện và số dòng đã mở
  const ganLoc = () => box.querySelectorAll(".lt-nut").forEach(b => b.addEventListener("click", () => {
    locThe = b.dataset.the === locThe ? "" : b.dataset.the;
    render();
    const moi = box.querySelector('.lt-nut[data-the="' + locThe + '"]');
    if (moi) moi.focus({ preventScroll: true });
  }));
  // Có chữ trong ô tìm thì hiện lối tắt sang Hỏi Bit (đầu trang tu-dien.html): hỏi cả câu, khỏi đoán từ khóa
  const hoiBit = document.getElementById("hb-goi");
  // Đang tìm thì báo ngay dưới ô tìm có bao nhiêu video khớp và ẩn dải "Hôm nay": trên điện thoại kết quả nằm dưới hàng nhóm, người xem tưởng ô tìm không chạy
  const soKq = document.createElement("p");
  soKq.className = "so-kq";
  soKq.setAttribute("role", "status");
  soKq.hidden = true;
  (hoiBit || input.closest(".catalog-head")).after(soKq);
  function render() {
    veChipsCon();
    const nh = nhomDangMo();
    chips.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-selected", b.dataset.id === current || (!!nh && b.dataset.id === nh.id)));
    chipsCon.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-selected", b.dataset.id === current));
    const go = thuong(input.value.trim().replace(/\s+/g, " ")), q = norm(go);
    if (dai) dai.classList.toggle("an-khi-tim", !!q);
    chips.classList.toggle("dang-tim", !!q && current === "tat-ca"); // điện thoại: giấu hàng nhóm lúc tìm để kết quả lên ngay dưới ô tìm
    if (!q) soKq.hidden = true;
    if (hoiBit) {
      hoiBit.hidden = !q;
      if (q) { hoiBit.href = "tu-dien.html?q=" + encodeURIComponent(input.value.trim()) + "#hoi-bit"; hoiBit.textContent = S.hoiBit(input.value.trim()); }
    }
    if (!q && current === "tat-ca") {
      // Lưới hiện trước 3 hàng thẻ, nút "Xem thêm" mở tiếp từng 3 hàng (3 cột trên máy tính, 2 cột trên điện thoại)
      const hang = matchMedia("(max-width: 760px)").matches ? 2 : 3;
      if (!soThe) soThe = hang * 3;
      const ds = locTheo(groups), het = locThe ? ds.length : soThe;
      const con = ds.length - het;
      box.innerHTML = '<p class="grid-note">' + S.goiY + '</p>' + thanhLoc(groups) + '<ul class="series-grid">' + ds.slice(0, het).map(theHtml).join("") + "</ul>" +
        (con > 0 ? '<button type="button" class="btn xem-them">' + S.xemThem(con) + "</button>" : "");
      ganLoc();
      const nut = box.querySelector(".xem-them");
      if (nut) nut.addEventListener("click", () => {
        const dau = soThe;
        soThe += hang * 3;
        render();
        // Đưa tiêu điểm tới thẻ mới đầu tiên để người dùng bàn phím đi tiếp được
        const the = box.querySelectorAll(".series-card")[dau];
        if (the) the.focus({ preventScroll: true });
      });
      document.getElementById("rong").hidden = true;
      return;
    }
    // Chọn một nhóm (không tìm): lưới ảnh bìa đủ các series của nhóm
    if (!q && byNhom[current]) {
      const tat = byNhom[current].ds.map(id => byId[id]);
      box.innerHTML = thanhLoc(tat) + '<ul class="series-grid">' + locTheo(tat).map(theHtml).join("") + "</ul>";
      ganLoc();
      document.getElementById("rong").hidden = true;
      return;
    }
    const trongNhom = byNhom[current] ? new Set(byNhom[current].ds) : null;
    const dangLoc = groups.filter(g => current === "tat-ca" || g.id === current || (trongNhom && trongNhom.has(g.id)));
    let shown = 0, dsSeries = [], ganDung = false;
    if (!q) {
      box.innerHTML = dangLoc.map(g => '<section class="series" data-id="' + g.id + '">' + khoi(g, g.items, "h3") + "</section>").join("");
      shown = dangLoc.length;
    } else {
      const goTu = go.split(" "), tu = chuCan(q.split(" ").map((w, i) => [w, goTu[i] || w])), kq = [];
      const nguon = current === "tat-ca" ? dangLoc.concat(nhomMoi) : dangLoc;
      const loc = (noi, thieu) => {
        nguon.forEach(g => g.items.forEach(v => { const d = diemTim(v, tu, [q, go], noi, thieu); if (d) kq.push([d, chuaRa(v.so) ? 1 : 0, g, v]); }));
        dsSeries = dangLoc.filter(s => tu.every(([w, g]) => khopChu(s, 0, w, g, noi) > 1));
        return kq.length || dsSeries.length;
      };
      if (!loc(false)) {
        if (tu.length === 1) loc(true);
        else ganDung = !!loc(false, true);
      }
      kq.sort((a, b) => b[0] - a[0] || a[1] - b[1] || a[3].so - b[3].so);
      shown = kq.length;
      if (q !== qCu) { qCu = q; soDong = 12; }
      const con = shown - soDong;
      box.innerHTML = (shown ? '<section class="series kq-tim"><ol class="list">' + kq.slice(0, soDong).map(x => rowHtml(x[2], x[3], true)).join("") + "</ol></section>" : "") +
        (con > 0 ? '<button type="button" class="btn xem-them">' + S.themKq(con) + "</button>" : "") +
        (dsSeries.length ? '<h3 class="kq-series">' + S.cungChuDe + '</h3><ul class="series-grid">' + dsSeries.map(theHtml).join("") + "</ul>" : "");
      const nut = box.querySelector(".xem-them");
      if (nut) nut.addEventListener("click", () => {
        const dau = soDong;
        soDong += 24;
        render();
        const moi = box.querySelectorAll(".kq-tim .row-title a")[dau];
        if (moi) moi.focus({ preventScroll: true });
      });
    }
    const coKq = shown || dsSeries.length;
    document.getElementById("rong").hidden = !!coKq;
    soKq.hidden = !q;
    soKq.textContent = q ? (shown ? (ganDung ? S.soKqGan(shown) : S.soKq(shown)) : coKq ? S.soKqSeries(dsSeries.length) : S.kq0) : "";
    // UX11 (10/12/2026): tìm không ra thì gợi 3 chữ hay tìm (bấm là tìm luôn) và đường sang Từ điển AI
    if (q && !coKq) {
      const goi = document.createElement("span"); goi.className = "so-kq-goi";
      S.goiYTim.forEach(w => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = w; b.addEventListener("click", () => { input.value = w; input.dispatchEvent(new Event("input", { bubbles: true })); input.focus(); }); goi.appendChild(b); });
      const td = document.createElement("a"); td.href = goc + "tu-dien.html"; td.textContent = S.tuDien; goi.appendChild(td);
      soKq.appendChild(goi);
    }
    soKq.classList.toggle("kq-rong", !!q && !coKq);
  }
  render();

  // Hộp danh sách video của một series (<dialog>): mở theo #id-series nên chia sẻ được link; Esc, nút Đóng, bấm ra ngoài hoặc nút Back đều đóng
  const hop = document.createElement("dialog");
  hop.className = "series-hop";
  hop.setAttribute("aria-labelledby", "hop-ten");
  document.body.appendChild(hop);
  let tuTrang = false; // mở bằng bấm thẻ trong trang (đã thêm một mục lịch sử) hay từ link ngoài
  function moHop(id) {
    const g = byId[id];
    hop.dataset.id = id;
    hop.innerHTML = '<button type="button" class="hop-dong" aria-label="' + S.dong + '"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>' +
      '<div class="hop-in"><div class="series">' + khoi(g, g.items, "h2", "hop-ten") + "</div></div>";
    if (!hop.open) hop.showModal();
    hop.querySelector(".hop-dong").focus();
    hop.querySelector(".hop-in").scrollTop = 0;
  }
  hop.addEventListener("close", () => {
    if (hashSeries()) {
      if (tuTrang) history.back();
      else history.replaceState(null, "", location.pathname + location.search);
    }
    tuTrang = false;
    const the = document.getElementById("the-" + hop.dataset.id);
    if (the) the.focus({ preventScroll: true });
  });
  hop.addEventListener("click", e => {
    if (e.target === hop || e.target.closest(".hop-dong")) hop.close();
  });
  box.addEventListener("click", e => {
    if (e.target.closest(".series-card") && !e.metaKey && !e.ctrlKey && !e.shiftKey) tuTrang = true;
  });
  window.addEventListener("hashchange", () => {
    const id = hashSeries();
    if (id) moHop(id);
    else if (hop.open) hop.close();
  });
  const dau = hashSeries();
  if (dau && !document.getElementById("the-" + dau)) {
    soThe = groups.findIndex(g => g.id === dau) + 1;
    render();
  }
  if (dau) {
    const the = document.getElementById("the-" + dau);
    if (the) the.scrollIntoView({ block: "center", behavior: "instant" });
    moHop(dau);
  }

  const lenDau = document.getElementById("len-dau");
  const capNhatNut = () => { lenDau.hidden = window.scrollY < 600; };
  window.addEventListener("scroll", capNhatNut, { passive: true });
  capNhatNut();
  lenDau.addEventListener("click", e => {
    e.preventDefault();
    const giam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: giam ? "instant" : "smooth" });
    document.querySelector(".brand").focus({ preventScroll: true });
  });
})();
