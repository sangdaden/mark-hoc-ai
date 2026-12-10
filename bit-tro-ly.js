// Bit trợ lý: bay lơ lửng ở góc phải dưới (chỗ người dùng quen tìm trợ giúp, ngón cái dễ chạm; Sang chọn 8/10), thỉnh thoảng nói gợi ý, bấm vào mở menu (Sang góp ý 8/10)
(function () {
  const me = document.currentScript;
  const goc = me ? me.src.replace(/bit-tro-ly\.js.*$/, "") : "";
  const EN = document.documentElement.lang === "en";
  const nha = goc + (EN ? "en/" : ""); // trang chủ của ngôn ngữ đang xem
  // "dang-noi": Bit chuyển động lúc nói (assets/mascot, scripts/tao_mascot.py); bật "giảm chuyển động" thì dùng ảnh đứng yên
  const giamCD = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hinh = ten => ten === "dang-noi" ? goc + "assets/mascot/bit-dang-noi" + (giamCD ? "-tinh" : "") + ".webp" : goc + "assets/bit-" + ten + ".svg";
  const duong = location.pathname;
  const trang = /\/bai\//.test(duong) ? "bai" : /tu-dien/.test(duong) ? "tu-dien" : /kiem-tra/.test(duong) ? "kiem-tra" : /lo-trinh-7-ngay/.test(duong) ? "lo-trinh" : /sach\.html/.test(duong) ? "sach" : /hop-tac/.test(duong) ? "hop-tac" : /vu-tru-khac/.test(duong) ? "vtk" : "chu";
  // Góc "Vũ Trụ Khác" không có AI nên Bit ngủ (Sang 13/10): mặt nhắm mắt, không tự nói, không đổi mặt khi rê chuột;
  // bấm vào thì Bit nói mớ một câu, bấm câu đó là về Mark học AI
  const ngu = trang === "vtk", MAT = ngu ? "ngu" : "vui";
  const nho = {
    get(k) { try { return sessionStorage.getItem("bit-" + k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem("bit-" + k, v); } catch (e) {} }
  };

  // Lời gợi ý theo trang; mỗi trang nói tối đa 2 lần, tắt bóng thoại thì im cả phiên
  const loi = (EN ? {
    chu: ["Hi, I'm Bit 👋 New to AI? Click me!", "There are 50 free sample prompts. Click me to download them."],
    bai: ["There's a \"Try it now\" tip at the end. Try it right away so it sticks!", "Found a strange word? I can look it up in the AI glossary."],
    "tu-dien": ["Type the word you want into the search box, like \"token\".", "Got the words? Now try one of the quizzes!"],
    "kiem-tra": ["Pick a quiz and go with your gut. I'll explain each answer right away.", "Score 80% and you get a certificate with your name."],
    "lo-trinh": ["One day at a time: 3 videos, 1 task, 1 question. You've got this!", "Finish all 7 days and I'll help you make a certificate."],
    sach: ["The book is free, no email needed. Just click download!", "Tap a chapter to see what's inside."],
    "hop-tac": ["Want to work with Mark and me? Email us anytime.", "We only talk about things we've really tried."]
  } : {
    chu: ["Chào bạn, mình là Bit 👋 Mới học AI? Bấm vào mình nhé!", "Có 50 prompt mẫu miễn phí đó, bấm mình để tải."],
    bai: ["Cuối bài có mẹo \"Thử ngay\", thử luôn cho nhớ nhé!", "Gặp chữ lạ? Mình tra Từ điển AI giúp bạn."],
    "tu-dien": ["Gõ chữ cần tra vào ô tìm kiếm, ví dụ \"token\".", "Hiểu chữ rồi thì thử một bộ kiểm tra nhé!"],
    "kiem-tra": ["Chọn một bộ câu hỏi, cứ trả lời theo cảm giác, mình giải thích ngay.", "Đạt 80% là nhận giấy chứng nhận có tên bạn."],
    "lo-trinh": ["Mỗi ngày một chút: 3 video, 1 việc, 1 câu hỏi. Bạn làm được mà!", "Xong đủ 7 ngày, mình giúp bạn tạo giấy chứng nhận."],
    sach: ["Sách miễn phí, không cần email. Bấm tải là xong!", "Bấm vào từng chương để xem bên trong có gì."],
    "hop-tac": ["Muốn hợp tác với Mark và mình? Gửi email cho kênh nhé.", "Kênh chỉ giới thiệu thứ đã dùng thử thật."]
  })[trang] || [];
  // Thỉnh thoảng (khoảng 1/6 phiên, tối đa một lần mỗi phiên) Bit rủ ghé góc đọc sách "Vũ Trụ Khác";
  // lối vào chính là nút ở chân trang (Sang 13/10). Bấm bóng thoại này là sang trang đó.
  const VTK = nha + "vu-tru-khac.html";
  let rePhu = false;
  if (trang !== "vtk" && loi.length && !nho.get("vtk")) {
    nho.set("vtk", "1");
    if (Math.random() < 1 / 6) {
      loi[loi.length - 1] = EN ? "Psst… in another universe, Mark reads books instead of studying AI. Want a look?" : "Psst… ở một vũ trụ khác, Mark không học AI mà đọc sách. Ghé xem không?";
      rePhu = true;
    }
  }
  const meo = EN ? [
    "Add \"If you're not sure, say you don't know\" so AI makes up less.",
    "Chat getting too long? Ask AI for a 5-point summary, then start a new chat.",
    "A good prompt has 5 parts: role, context, task, format, limits.",
    "For hard questions, add \"Explain step by step\".",
    "Paste 2 or 3 examples you like, then tell AI \"write more exactly like these\".",
    "Never paste passwords, card numbers or ID documents into a chatbot.",
    "For numbers that matter, always ask AI for sources so you can check.",
  ] : [
    "Thêm câu \"Nếu không chắc, hãy nói không biết\" để AI bớt bịa.",
    "Chat quá dài? Xin AI tóm tắt 5 ý rồi mở cuộc chat mới.",
    "Prompt tốt có 5 mảnh: vai trò, bối cảnh, nhiệm vụ, định dạng, giới hạn.",
    "Câu hỏi khó thì thêm \"Hãy giải thích từng bước\".",
    "Dán 2, 3 mẫu bạn thích rồi bảo AI \"viết thêm đúng kiểu này\".",
    "Đừng dán mật khẩu, số thẻ hay giấy tờ tùy thân vào chatbot.",
    "Số liệu quan trọng: luôn xin AI nguồn để tự kiểm tra."
  ];
  const menu = EN ? [
    ["compass", "New here? Follow the path", nha + "#bat-dau"],
    ["award", "7-day path with a certificate", nha + "lo-trinh-7-ngay.html"],
    ["book-open", "Look it up in the AI glossary", nha + "tu-dien.html"],
    ["circle-check-big", "Quiz: how well do you know AI?", nha + "kiem-tra.html"],
    ["gift", "Download 50 sample prompts (PDF, in Vietnamese)", goc + "assets/50-prompt-mau.pdf"],
    ["download", "Free ebook (in Vietnamese)", nha + "sach.html"],
    ["clapperboard", "See the video list", nha + "#video"]
  ] : [
    ["compass", "Mới bắt đầu? Đi theo lộ trình", goc + "#bat-dau"],
    ["award", "Lộ trình 7 ngày, có chứng nhận", goc + "lo-trinh-7-ngay.html"],
    ["book-open", "Tra Từ điển AI", goc + "tu-dien.html"],
    ["circle-check-big", "Kiểm tra: bạn hiểu AI tới đâu?", goc + "kiem-tra.html"],
    ["gift", "Tải 50 prompt mẫu (PDF)", goc + "assets/50-prompt-mau.pdf"],
    ["download", "Sách Mark học AI miễn phí", goc + "sach.html"],
    ["clapperboard", "Xem danh sách video", goc + "#video"]
  ];
  // Ô hỏi nhanh đầu menu: gõ câu hỏi, Enter là mở ô Hỏi Bit đầu trang Từ điển AI (tu-dien.html) với câu đó
  const hoiUrl = (EN ? nha : goc) + "tu-dien.html";
  const T = EN ? { hoiBit: "Ask Bit about any video…", hoiNut: "Ask", tat: "Turn off tips", hoi: "How can Bit help?", chao: "How can Bit help you?", meo: "Bit's tip", khac: "Another tip ›", mo: "Open Bit the assistant", kenh: "Follow Mark & Bit", tren: "Mark học AI on ", dc: "Join the Mark học AI Discord community" }
    : { hoiBit: "Hỏi Bit về nội dung video…", hoiNut: "Hỏi", tat: "Tắt gợi ý", hoi: "Bit có thể giúp gì?", chao: "Bit giúp gì được bạn?", meo: "Mẹo của Bit", khac: "Mẹo khác ›", mo: "Mở trợ lý Bit", kenh: "Theo dõi Mark và Bit", tren: "Mark học AI trên ", dc: "Vào cộng đồng Discord của Mark học AI" };

  const ic = n => '<svg class="ic" aria-hidden="true"><use href="' + goc + 'assets/icons.svg#i-' + n + '"/></svg>';
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const hop = document.createElement("div");
  hop.className = "bit-tl";
  hop.innerHTML =
    '<div class="bit-noi" role="status" aria-live="polite" hidden><p></p><button class="bit-x" type="button" aria-label="' + T.tat + '">' + ic("x") + '</button></div>' +
    '<div class="bit-menu" id="bit-menu" role="dialog" aria-label="' + T.hoi + '" hidden>' +
    '<p class="bit-chao">' + T.chao + '</p>' +
    '<form class="bit-hoi" action="' + hoiUrl + '" role="search"><input name="q" type="search" placeholder="' + T.hoiBit + '" aria-label="' + T.hoiBit + '" autocomplete="off" enterkeyhint="search">' +
    '<button type="submit">' + T.hoiNut + '</button></form><ul>' +
    menu.map(m => '<li><a href="' + m[2] + '"' + (/\.pdf$/.test(m[2]) ? " download" : "") + '>' + ic(m[0]) + esc(m[1]) + "</a></li>").join("") +
    '</ul><div class="bit-meo"><b><img class="bit-meo-mat" src="' + hinh("giai-thich") + '" alt="" width="18" height="22">' + T.meo + '</b><p></p><button type="button" class="bit-meo-khac">' + T.khac + '</button></div>' +
    '<div class="bit-kenh" hidden><b>' + T.kenh + "</b></div></div>" +
    '<button class="bit-nut" type="button" aria-label="' + T.mo + '" aria-expanded="false" aria-controls="bit-menu"><img src="' + hinh(MAT) + '" alt="" width="64" height="77"></button>';
  document.body.appendChild(hop);

  // Hàng biểu tượng nền tảng cuối menu (link lấy từ data/kenh.json, icon ở assets/nen-tang.svg)
  const TEN_NT = { youtube: "YouTube", tiktok: "TikTok", facebook: "Facebook", instagram: "Instagram", threads: "Threads", discord: "Discord" };
  fetch(goc + "data/kenh.json", { cache: "no-cache" }).then(r => r.json()).then(k => {
    const o = hop.querySelector(".bit-kenh");
    o.insertAdjacentHTML("beforeend", Object.keys(TEN_NT).filter(n => k[n]).map(n =>
      '<a class="nt nt-' + n + '" href="' + esc(k[n]) + '" target="_blank" rel="noopener" title="' + TEN_NT[n] + '" aria-label="' + (n === "discord" ? T.dc : T.tren + TEN_NT[n]) +
      '"><svg aria-hidden="true"><use href="' + goc + 'assets/nen-tang.svg#nt-' + n + '"/></svg></a>').join(""));
    o.hidden = false;
  }).catch(() => {});

  const nut = hop.querySelector(".bit-nut"), anh = nut.querySelector("img");
  const noi = hop.querySelector(".bit-noi"), noiChu = noi.querySelector("p");
  const bang = hop.querySelector(".bit-menu"), meoChu = hop.querySelector(".bit-meo p");
  let mat = MAT, soLanNoi = 0, henGio = 0, yNoi = 0;
  const dt = matchMedia("(max-width: 760px)");
  const doiMat = t => { if (t !== mat) { mat = t; anh.src = hinh(t); } };
  const meoMoi = () => { meoChu.textContent = meo[Math.floor(Math.random() * meo.length)]; };

  function noiCau(cau) {
    if (!bang.hidden || (nho.get("im") && !ngu)) return;
    // NH2 (18/11): không nói khi đang có hộp thoại mở (ví dụ hộp "Bạn là ai?"), đỡ chồng hai lớp lên nhau
    if (document.querySelector("dialog[open]")) return;
    // UX3 (10/12): bên dưới Bit đang là nút của trang (đáp án, Làm lại...) thì không bật bóng thoại che lên
    if (document.documentElement.classList.contains("noi-nhuong")) return;
    noiChu.textContent = cau;
    noi.hidden = false;
    hop.classList.remove("bit-lui");
    dangNoi();
    doiMat(ngu ? "ngu" : "dang-noi");
    hop.classList.add("bit-nay");
    setTimeout(() => hop.classList.remove("bit-nay"), 700);
    clearTimeout(henGio);
    // Điện thoại chật: bóng thoại tắt sớm hơn và tắt ngay khi người xem kéo trang để đọc tiếp (audit 10/12/2026, L7)
    yNoi = scrollY;
    henGio = setTimeout(anNoi, dt.matches ? 5000 : 9000);
  }
  // Bóng thoại / menu mọc lên trên Bit; nút Đầu trang ở hàng dưới bên trái Bit nên không bị che (style.css)
  function dangNoi() { document.body.classList.toggle("bit-dang-noi", !noi.hidden || !bang.hidden); }
  function anNoi() { noi.hidden = true; if (bang.hidden) doiMat(MAT); dangNoi(); }
  function moMenu(mo) {
    bang.hidden = !mo;
    nut.setAttribute("aria-expanded", mo);
    if (mo) { anNoi(); meoMoi(); doiMat("giai-thich"); const a = bang.querySelector("a"); if (a) a.focus({ preventScroll: true }); }
    else doiMat(MAT);
    dangNoi();
  }

  const MO = EN ? "Zzz… Bit is asleep. There's no AI in this universe, Mark just reads. Tap here to go back to Mark học AI ›"
    : "Zzz… Bit đang ngủ. Vũ trụ này không có AI, Mark chỉ đọc sách thôi. Bấm đây để về Mark học AI ›";
  if (ngu) { hop.classList.add("bit-ngu"); nut.setAttribute("aria-label", EN ? "Bit is asleep" : "Bit đang ngủ"); }
  nut.addEventListener("click", () => ngu ? (noi.hidden ? noiCau(MO) : anNoi()) : moMenu(bang.hidden));
  noi.addEventListener("click", e => {
    if (e.target.closest(".bit-x")) { if (!ngu) nho.set("im", "1"); anNoi(); }
    else if (ngu) location.href = nha;
    else if (rePhu && soLanNoi === loi.length) location.href = VTK;
    else moMenu(true);
  });
  hop.querySelector(".bit-meo-khac").addEventListener("click", meoMoi);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !bang.hidden) { moMenu(false); nut.focus(); } });
  document.addEventListener("click", e => { if (!bang.hidden && !hop.contains(e.target)) moMenu(false); });
  // Menu là bảng bật lên, không phải để nằm đè lên nội dung: kéo trang đi một đoạn là tự đóng (trừ khi đang gõ câu hỏi)
  let yMo = 0;
  nut.addEventListener("click", () => { yMo = scrollY; });
  addEventListener("scroll", () => {
    if (bang.hidden || Math.abs(scrollY - yMo) < 80) return;
    if (document.activeElement && document.activeElement.matches(".bit-hoi input")) return;
    moMenu(false);
  }, { passive: true });
  nut.addEventListener("mouseenter", () => { if (!ngu && bang.hidden && noi.hidden) doiMat("nhay-mat"); });
  nut.addEventListener("mouseleave", () => { if (!ngu && bang.hidden && noi.hidden) doiMat("vui"); });

  // Lần 1 sau 6 giây, lần 2 khi đã kéo xuống được nửa trang.
  // Điện thoại: lần 1 đợi tới khi đã kéo qua phần đầu trang để bóng thoại không che các nút ở hero
  const quaDau = () => !dt.matches || scrollY > innerHeight * 0.6;
  // NH2 (18/11): điện thoại chật, Bit chỉ tự nói một lần trong cả phiên (mọi trang), máy tính giữ 2 lần mỗi trang
  const noiLan = () => {
    if (soLanNoi >= loi.length) return;
    if (dt.matches) { if (nho.get("da-noi")) return; nho.set("da-noi", "1"); }
    noiCau(loi[soLanNoi++]);
  };
  let du6s = false;
  setTimeout(() => { du6s = true; if (quaDau()) noiLan(); }, 6000);
  const khiCuon = () => {
    if (soLanNoi === 0) { if (du6s && quaDau()) noiLan(); return; }
    if (!document.documentElement) return; // HT2: trang đang đóng (trình duyệt trong app) thì bỏ qua
    const h = document.documentElement.scrollHeight - innerHeight;
    if (soLanNoi === 1 && h > 0 && scrollY / h > 0.5) { noiLan(); removeEventListener("scroll", khiCuon); }
  };
  addEventListener("scroll", khiCuon, { passive: true });

  // Điện thoại: đang kéo xuống thì Bit mờ và nhỏ lại cho đỡ che chữ, dừng hoặc kéo lên thì hiện lại
  let yTruoc = scrollY, henHien = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    if (dt.matches && !noi.hidden && !ngu && Math.abs(y - yNoi) > 60) anNoi();
    if (dt.matches && y > yTruoc + 4 && bang.hidden && noi.hidden) hop.classList.add("bit-lui");
    else if (y < yTruoc) hop.classList.remove("bit-lui");
    yTruoc = y;
    clearTimeout(henHien);
    henHien = setTimeout(() => hop.classList.remove("bit-lui"), 700);
  }, { passive: true });
})();
