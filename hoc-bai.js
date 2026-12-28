// Phần học trong trang bài (Sang chọn 25/11/2026, luồng "Cải thiện tương tác bài học trên web"). bai-viet.js nạp file này.
// Dữ liệu: data/hoc-bai.json (phần chung) + data/phan-hoc/<bài>.json (bản Anh trong data/en/), tạo bằng scripts/tao_hoc_bai.py; không cần tạo lại bai/*.html.
//   BH1 câu đoán trước đầu bài, đáp án hiện ở đoạn lo_o      BH2 + GY1 kiểm nhanh 2 câu cuối bài, sai lần đầu có gợi ý, lần hai có giải thích
//   BH3 nói lại bằng lời của bạn (chỉ lưu trên máy)          BH4 "Đã thử chưa?" sau nút Sao chép prompt (mọi bài)
//   BH5 thẻ "Thử 60 giây" cho bài chưa có khối trò chơi      BH6 dải tiến độ Đọc · Thử · Kiểm (localStorage "mhai-bai")
//   BH7 Hỏi Bit về bài này                                    OT2 câu kiểm nhanh vào hộp ôn ("mhai-on" + nội dung ở "mhai-on-cau")
//   OT1 thẻ Ôn nhanh cuối bài (on-nhanh.js)                   DB1 sự kiện đếm qua theo-doi.js
(function () {
  "use strict";
  var m = location.pathname.match(/\/bai\/([^\/]+)\.html$/);
  if (!m) return;
  var TEN = decodeURIComponent(m[1]);
  var EN = document.documentElement.lang === "en";
  var KHOA_NOI = (EN ? "en:" : "") + TEN;
  var me = document.currentScript;
  var goc = me ? me.src.replace(/hoc-bai\.js.*$/, "") : "../";
  var ver = me && me.src.indexOf("?") > 0 ? me.src.slice(me.src.indexOf("?")) : "";
  var doc = function (k, mac) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? mac : v; } catch (e) { return mac; } };
  var ghi = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var do_ = function (t, d) { if (window.mhaiDo) window.mhaiDo(t, Object.assign({ bai: TEN }, d || {})); };
  var el = function (tag, cls, chu) { var e = document.createElement(tag); if (cls) e.className = cls; if (chu != null) e.textContent = chu; return e; };
  var CHU = "ABCDEFG";
  var S = EN ? {
    doanNhan: "Guess first", doanMeo: "No score. Guessing before you read helps you remember, even when the guess is wrong.",
    doanDaChon: function (c) { return "You picked " + c + ". Read on; the answer is in the section "; }, doanDen: "Jump there",
    lo: function (c, dung) { return dung ? "you guessed right: " + c + "." : "the answer is " + c + ". A wrong guess is fine; it helps you remember this part."; },
    loNhan: "Opening question",
    kiemNhan: "Quick check", kiemTieu: "1 question, 30 seconds", themCau: "One more question", cau: function (i, n) { return "Question " + i + "/" + n; },
    dung: "Right!", sai: "Not quite.", goiY: "Hint: ", thuLai: "Try another answer.", dapAn: "The answer is ", tiep: "Next question",
    xong: function (d, n) { return d === n ? "You got " + d + "/" + n + " on the first try. These questions will come back for a quick review later." : "You got " + d + "/" + n + " on the first try. The ones you missed come back tomorrow for a quick review."; },
    lamLai: "Do it again",
    noiNhan: "Say it your way", noiGo: "Type one sentence…", noiNut: "Compare with Mark's version", noiMau: "Mark's version: ", noiHoi: "How close were you?",
    noiGiong: "Got the main idea", noiThieu: "Missed something", noiCamOn: "Saved on this device only. Reading it again tomorrow helps it stick.",
    thuHoi: "Did you try it?", thuDuoc: "AI did it", thuLa: "AI answered strangely", thuSau: "Later",
    thuDuocChu: "Nice. Save the prompt somewhere you can find it again.", thuSauChu: "No problem. The prompt stays here when you're ready.",
    thuLaChu: "What to look for:", thuChung: ["Did the AI do exactly what you asked?", "Not happy? Keep chatting and say what's wrong: shorter, simpler, add an example."],
    bitNhan: "Ask Bit about this lesson", bitMeo: "Bit answers with a passage from Mark's lessons, with a link.",
    tienDo: "This lesson:", buoc: ["Read", "Try", "Check"], xongDem: function (n) { return n + "/3 done"; }, toi: "go to this part", daXong: "done",
    choiDau: "Done reading? Now try it yourself", choiTieu: "Try it in 60 seconds", choiNut: "Play right here", choiMeo: "The game opens right on this page.", choiGon: "Collapse the game"
  } : {
    doanNhan: "Đoán trước", doanMeo: "Không chấm điểm. Đoán trước khi đọc giúp nhớ lâu hơn, kể cả khi đoán sai.",
    doanDaChon: function (c) { return "Bạn chọn " + c + ". Đọc tiếp nhé, đáp án nằm ở đoạn "; }, doanDen: "Tới đoạn đó",
    lo: function (c, dung) { return dung ? "bạn đoán đúng, " + c + "." : "đáp án là " + c + ". Đoán sai cũng không sao, nó giúp bạn nhớ đoạn này lâu hơn."; },
    loNhan: "Câu đoán đầu bài",
    kiemNhan: "Kiểm nhanh", kiemTieu: "1 câu, 30 giây", themCau: "Thử thêm 1 câu", cau: function (i, n) { return "Câu " + i + "/" + n; },
    dung: "Đúng rồi!", sai: "Chưa đúng.", goiY: "Gợi ý: ", thuLai: "Chọn lại nhé.", dapAn: "Đáp án là ", tiep: "Câu tiếp",
    xong: function (d, n) { return d === n ? "Bạn đúng " + d + "/" + n + " câu ngay lần đầu. Mấy câu này sẽ quay lại để ôn nhanh sau vài hôm." : "Bạn đúng " + d + "/" + n + " câu ngay lần đầu. Câu chưa đúng sẽ quay lại ngày mai để ôn nhanh."; },
    lamLai: "Làm lại",
    noiNhan: "Nói lại bằng lời của bạn", noiGo: "Gõ một câu…", noiNut: "So với câu của Mark", noiMau: "Câu của Mark: ", noiHoi: "Bạn nói giống tới đâu?",
    noiGiong: "Đủ ý chính", noiThieu: "Còn thiếu ý", noiCamOn: "Chỉ lưu trên máy bạn. Mai đọc lại câu này là nhớ lâu hơn.",
    thuHoi: "Bạn thử chưa?", thuDuoc: "AI làm được", thuLa: "AI trả lời lạ", thuSau: "Để sau",
    thuDuocChu: "Tốt quá. Lưu prompt này vào chỗ dễ tìm để dùng lại.", thuSauChu: "Không sao. Prompt vẫn nằm đây khi bạn sẵn sàng.",
    thuLaChu: "Nên để ý:", thuChung: ["AI có làm đúng việc bạn nhờ không?", "Chưa ưng thì nhắn tiếp và nói rõ chỗ chưa ưng: ngắn hơn, dễ hiểu hơn, thêm ví dụ."],
    bitNhan: "Hỏi Bit về bài này", bitMeo: "Bit trả lời bằng đúng đoạn trong bài của Mark, kèm link.",
    tienDo: "Bài này:", buoc: ["Đọc", "Thử", "Kiểm"], xongDem: function (n) { return "xong " + n + "/3"; }, toi: "tới phần này", daXong: "đã xong",
    choiDau: "Đọc xong rồi? Giờ chơi thử", choiTieu: "Thử 60 giây", choiNut: "Chơi ngay ở đây", choiMeo: "Trò chơi mở ngay trong trang, không cần chuyển trang.", choiGon: "Thu gọn trò chơi"
  };

  // CSS riêng của phần này
  var css = document.createElement("link");
  css.rel = "stylesheet"; css.href = goc + "assets/hoc-bai.css" + ver;
  document.head.appendChild(css);

  var docChinh = document.querySelector(".doc-chinh");
  var postEnd = document.querySelector(".post-end");
  if (!docChinh) return;

  // ---------- BH6: tiến độ của bài (Đọc · Thử · Kiểm) ----------
  var tdAll = doc("mhai-bai", {}); if (!tdAll || typeof tdAll !== "object") tdAll = {};
  var td = tdAll[TEN] || {};
  var dai = null;
  function danhDau(buoc) {
    if (td[buoc]) return;
    td[buoc] = 1; td.ngay = (window.mhaiTD && window.mhaiTD.homNay) ? window.mhaiTD.homNay() : "";
    var all = doc("mhai-bai", {}); if (!all || typeof all !== "object") all = {};
    all[TEN] = td; ghi("mhai-bai", all);
    veDai();
  }
  function veDai() {
    if (!dai) return;
    var n = 0;
    [].forEach.call(dai.querySelectorAll("li"), function (li) { var k = li.dataset.buoc, co = !!td[k]; if (co) n++; li.classList.toggle("is-xong", co); li.querySelector("i").textContent = co ? "✓" : String(["doc", "thu", "kiem"].indexOf(k) + 1); var b = li.querySelector("button"); b.setAttribute("aria-label", b.textContent + (co ? ", " + S.daXong : "") + ", " + S.toi); });
    var dem = dai.querySelector(".hbai-dai-dem"); if (dem) dem.textContent = S.xongDem(n);
  }
  function taoDai() {
    dai = el("div", "hbai-dai");
    dai.appendChild(el("span", "hbai-dai-nhan", S.tienDo));
    var ol = el("ol"); dai.appendChild(ol);
    // UX5 (10/12/2026): trước đây ba vòng tròn trông như ô chọn đáp án mà bấm không được. Giờ là dải 3 bước có số,
    // bấm một bước thì cuộn tới phần đó; trang vẫn tự đánh dấu khi bạn đọc tới cuối, chép thử, làm xong kiểm nhanh.
    var DICH = { doc: function () { return docChinh.querySelector("section") || docChinh; }, thu: function () { return document.querySelector("aside.try, #thu-choi"); }, kiem: function () { var k = document.querySelector(".hbai-kiem-khung"); return k && (k.closest("section, aside, div.hbai-hop") || k); } };
    ["doc", "thu", "kiem"].forEach(function (k, i) {
      var li = el("li"); li.dataset.buoc = k;
      var b = el("button"); b.type = "button";
      b.appendChild(el("i")); b.appendChild(document.createTextNode(" " + S.buoc[i]));
      b.addEventListener("click", function () { var t = DICH[k](); if (t) t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); });
      li.appendChild(b); ol.appendChild(li);
    });
    dai.appendChild(el("span", "hbai-dai-dem"));
    docChinh.insertBefore(dai, docChinh.firstChild);
    veDai();
  }
  // Đọc: thấy cuối bài (khối post-end) là tính đã đọc
  if (postEnd && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { danhDau("doc"); io.disconnect(); } });
    io.observe(postEnd);
  }
  // Thử: chép prompt, mở trò chơi trong bài
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".copy-btn, .xc-mo, [data-mo-choi], .hbai-choi-mo")) danhDau("thu");
  });

  // ---------- BH4: "Đã thử chưa?" sau nút Sao chép prompt (mọi bài) ----------
  function ganThu(B) {
    var tryBox = document.querySelector("aside.try");
    var nut = tryBox && tryBox.querySelector(".copy-btn");
    if (!nut) return;
    var hop = null;
    nut.addEventListener("click", function () {
      if (hop) return;
      hop = el("div", "hbai-thu");
      hop.appendChild(el("p", "hbai-thu-hoi", S.thuHoi));
      var hang = el("div", "hbai-thu-nut"), fb = el("div", "hbai-thu-fb"); fb.setAttribute("aria-live", "polite");
      [["duoc", S.thuDuoc], ["la", S.thuLa], ["sau", S.thuSau]].forEach(function (x) {
        var b = el("button", "hbai-chip", x[1]); b.type = "button";
        b.addEventListener("click", function () {
          [].forEach.call(hang.children, function (n) { n.setAttribute("aria-pressed", String(n === b)); });
          fb.textContent = "";
          if (x[0] === "la") {
            fb.appendChild(el("b", null, S.thuLaChu));
            var ul = el("ul"); ((B && B.thu) || S.thuChung).forEach(function (t) { ul.appendChild(el("li", null, t)); }); fb.appendChild(ul);
          } else fb.appendChild(el("p", null, x[0] === "duoc" ? S.thuDuocChu : S.thuSauChu));
          do_("thu-prompt", { ket_qua: x[0] });
        });
        b.setAttribute("aria-pressed", "false");
        hang.appendChild(b);
      });
      hop.appendChild(hang); hop.appendChild(fb);
      (tryBox.querySelector(".try-prompt") || nut).parentNode.appendChild(hop);
    });
  }

  // ---------- BH1: câu đoán trước ----------
  function taoDoan(d) {
    var hop = el("section", "hbai-doan"); hop.setAttribute("aria-labelledby", "hbai-doan-h");
    hop.appendChild(el("p", "hbai-nhan", S.doanNhan));
    var h = el("p", "hbai-doan-cau", d.cau); h.id = "hbai-doan-h"; hop.appendChild(h);
    var nhom = el("div", "hbai-chon"); nhom.setAttribute("role", "group"); nhom.setAttribute("aria-labelledby", "hbai-doan-h"); hop.appendChild(nhom);
    var fb = el("p", "hbai-doan-fb"); fb.setAttribute("aria-live", "polite"); hop.appendChild(fb);
    hop.appendChild(el("p", "hbai-meo", S.doanMeo));
    var dich = document.getElementById(d.lo_o);
    var tenDoan = dich ? dich.textContent.trim() : "";
    var loBox = null;
    function chon(k, luu) {
      [].forEach.call(nhom.children, function (n, j) { n.setAttribute("aria-pressed", String(j === k)); n.classList.toggle("is-chon", j === k); });
      fb.textContent = S.doanDaChon(CHU[k]);
      if (dich) {
        fb.appendChild(el("b", null, "“" + tenDoan + "”"));
        fb.appendChild(document.createTextNode(". "));
        var a = el("a", null, S.doanDen + " ↓"); a.href = "#" + d.lo_o; fb.appendChild(a);
        if (!loBox) {
          loBox = el("p", "hbai-lo");
          var sec = dich.closest("section") || dich.parentNode;
          sec.appendChild(loBox);
        }
        var dung = k === d.dung;
        loBox.textContent = "";
        loBox.appendChild(el("b", null, S.loNhan + ": "));
        loBox.appendChild(document.createTextNode(S.lo(CHU[d.dung] + " (" + d.lua_chon[d.dung] + ")", dung)));
        loBox.classList.toggle("is-dung", dung);
      }
      if (luu) { td.doan = k; var all = doc("mhai-bai", {}); all[TEN] = td; ghi("mhai-bai", all); do_("doan-truoc", { dung: k === d.dung ? "co" : "khong" }); }
    }
    d.lua_chon.forEach(function (c, k) {
      var b = el("button", "hbai-nut"); b.type = "button"; b.setAttribute("aria-pressed", "false");
      b.appendChild(el("span", "hbai-chu", CHU[k])); b.appendChild(el("span", null, c));
      b.addEventListener("click", function () { chon(k, true); });
      nhom.appendChild(b);
    });
    var dauBai = docChinh.querySelector("section");
    if (dauBai) dauBai.parentNode.insertBefore(hop, dauBai); else docChinh.insertBefore(hop, docChinh.firstChild);
    if (typeof td.doan === "number" && td.doan < d.lua_chon.length) chon(td.doan, false);
  }

  // ---------- BH2 + GY1 + OT2: kiểm nhanh ----------
  // Từ 28/12/2026 (đề xuất 8): 1 câu là xong phần Kiểm. Câu còn lại chỉ hiện khi người học bấm "Thử thêm 1 câu".
  function taoKiem(B, hop) {
    var ds = B.kiem;
    var khung = el("div", "hbai-kiem-khung"); hop.appendChild(khung);
    var i = 0, dungDau = 0;
    function cau() {
      khung.textContent = "";
      if (i >= ds.length) {
        khung.appendChild(el("p", "hbai-xong", S.xong(dungDau, ds.length)));
        var lai = el("button", "hbai-chip", S.lamLai); lai.type = "button";
        lai.addEventListener("click", function () { i = 0; dungDau = 0; cau(); });
        khung.appendChild(lai);
        return;
      }
      var q = ds[i], lan = 0, id = "b:" + TEN + ":" + i;
      if (i === 0) do_("kiem-nhanh-bat-dau");
      if (i) khung.appendChild(el("p", "hbai-so", S.cau(i + 1, ds.length)));
      var h = el("p", "hbai-cau", q.cau); h.id = "hbai-k" + i; khung.appendChild(h);
      var nhom = el("div", "hbai-chon"); nhom.setAttribute("role", "group"); nhom.setAttribute("aria-labelledby", h.id); khung.appendChild(nhom);
      var fb = el("div", "hbai-fb"); fb.setAttribute("aria-live", "polite"); khung.appendChild(fb);
      function ketThuc(dungLanDau) {
        [].forEach.call(nhom.children, function (n, j) { n.disabled = true; if (j === q.dung) n.classList.add("is-dung"); });
        // Hộp ôn: lưu nội dung câu để Ôn nhanh và Hồ sơ học hiện lại được
        var rieng = doc("mhai-on-cau", {}); rieng[id] = { cau: q.cau, lua_chon: q.lua_chon, dung: q.dung, giai: q.giai, bai: TEN, lg: EN ? "en" : "vi" }; ghi("mhai-on-cau", rieng);
        if (window.mhaiChamOn) window.mhaiChamOn(id, dungLanDau);
        if (i === 0) { danhDau("kiem"); do_("kiem-nhanh-xong", { diem: dungDau + "/1" }); if (window.mhaiTD) window.mhaiTD.xem(+((TEN.match(/^\d+/) || [0])[0])); }
        if (ds.length < 2) return;
        var t = el("button", i ? "btn btn-yt hbai-tiep" : "hbai-chip hbai-tiep", i + 1 < ds.length ? S.themCau : (EN ? "See result" : "Xem kết quả") + " ›"); t.type = "button";
        t.addEventListener("click", function () { i++; cau(); var x = khung.querySelector("button"); if (x) x.focus(); });
        khung.appendChild(t);
      }
      q.lua_chon.forEach(function (c, k) {
        var b = el("button", "hbai-nut"); b.type = "button";
        b.appendChild(el("span", "hbai-chu", CHU[k])); b.appendChild(el("span", null, c));
        b.addEventListener("click", function () {
          if (b.disabled) return;
          lan++;
          fb.textContent = ""; fb.className = "hbai-fb";
          if (k === q.dung) {
            if (lan === 1) dungDau++;
            b.classList.add("is-dung");
            fb.classList.add("is-dung");
            fb.appendChild(el("b", null, "✓ " + S.dung + " "));
            fb.appendChild(document.createTextNode(q.giai));
            ketThuc(lan === 1);
            var t = khung.querySelector(".hbai-tiep"); if (t) t.focus();
          } else {
            b.classList.add("is-sai"); b.disabled = true;
            fb.classList.add("is-sai");
            fb.appendChild(el("b", null, "✗ " + S.sai + " "));
            fb.appendChild(document.createTextNode(((q.sai || {})[k] || "") + " "));
            if (lan === 1) {
              var g = el("span", "hbai-goi-y"); g.appendChild(el("b", null, S.goiY)); g.appendChild(document.createTextNode(q.goi_y + " " + S.thuLai)); fb.appendChild(g);
            } else {
              fb.appendChild(el("span", "hbai-goi-y", S.dapAn + CHU[q.dung] + ". " + q.giai));
              ketThuc(false);
            }
          }
        });
        nhom.appendChild(b);
      });
    }
    cau();
  }

  // ---------- BH3: nói lại bằng lời của bạn ----------
  function taoNoiLai(n, hop) {
    var o = el("div", "hbai-noi");
    o.appendChild(el("p", "hbai-nhan", S.noiNhan));
    var lb = el("label", "hbai-noi-hoi", n.hoi); lb.htmlFor = "hbai-noi-o"; o.appendChild(lb);
    var ta = el("textarea"); ta.id = "hbai-noi-o"; ta.rows = 2; ta.placeholder = S.noiGo; ta.maxLength = 400; o.appendChild(ta);
    var nut = el("button", "hbai-chip", S.noiNut); nut.type = "button"; nut.disabled = true; o.appendChild(nut);
    var kq = el("div", "hbai-noi-kq"); kq.hidden = true; kq.setAttribute("aria-live", "polite"); o.appendChild(kq);
    var cu = (doc("mhai-noi-lai", {}) || {})[KHOA_NOI];
    if (cu && cu.chu) ta.value = cu.chu;
    var bat = function () { nut.disabled = ta.value.trim().length < 8; };
    ta.addEventListener("input", bat); bat();
    nut.addEventListener("click", function () {
      kq.textContent = ""; kq.hidden = false;
      var p = el("p", "hbai-noi-mau"); p.appendChild(el("b", null, S.noiMau)); p.appendChild(document.createTextNode(n.mau)); kq.appendChild(p);
      kq.appendChild(el("p", "hbai-noi-hoi2", S.noiHoi));
      var hang = el("div", "hbai-thu-nut");
      [["giong", S.noiGiong], ["thieu", S.noiThieu]].forEach(function (x) {
        var b = el("button", "hbai-chip", x[1]); b.type = "button"; b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          [].forEach.call(hang.children, function (z) { z.setAttribute("aria-pressed", String(z === b)); });
          var all = doc("mhai-noi-lai", {}); if (!all || typeof all !== "object") all = {};
          all[KHOA_NOI] = { chu: ta.value.trim().slice(0, 400), tu_cham: x[0], ngay: window.mhaiTD ? window.mhaiTD.homNay() : "" }; ghi("mhai-noi-lai", all);
          camOn.hidden = false;
          do_("noi-lai", { tu_cham: x[0] });
        });
        hang.appendChild(b);
      });
      kq.appendChild(hang);
      var camOn = el("p", "hbai-meo", S.noiCamOn); camOn.hidden = true; kq.appendChild(camOn);
    });
    hop.appendChild(o);
  }

  // ---------- BH7: Hỏi Bit về bài này ----------
  function taoBit(ds, hop) {
    var o = el("div", "hbai-bit");
    var dau = el("p", "hbai-bit-dau");
    var img = el("img"); img.src = goc + "assets/bit-y-tuong.svg"; img.alt = ""; img.width = 36; img.height = 43; img.loading = "lazy"; dau.appendChild(img);
    dau.appendChild(el("b", null, S.bitNhan)); o.appendChild(dau);
    o.appendChild(el("p", "hbai-meo", S.bitMeo));
    var hang = el("div", "hbai-thu-nut");
    ds.forEach(function (c) {
      var a = el("a", "hbai-chip", c); a.href = goc + (EN ? "en/" : "") + "hoi-bit.html?q=" + encodeURIComponent(c);
      a.addEventListener("click", function () { do_("hoi-bit-bai"); });
      hang.appendChild(a);
    });
    o.appendChild(hang);
    hop.appendChild(o);
  }

  // ---------- BH5: thẻ "Thử 60 giây" cho bài chưa có khối trò chơi ----------
  function taoChoi(t) {
    if (document.getElementById("thu-choi")) return;
    var cuoi = document.querySelector(".doc.doc-cuoi");
    var sec = el("section", "xem-choi chi-choi hbai-choi"); sec.id = "thu-choi"; sec.setAttribute("aria-labelledby", "xc-dau");
    var h = el("h2", "xc-dau", S.choiDau); h.id = "xc-dau"; sec.appendChild(h);
    var o = el("div", "xc-o xc-choi");
    var p = el("p", "xc-h"); p.appendChild(el("span", "so", "★")); var tieu = el("span", "xc-tieu", S.choiTieu); tieu.appendChild(el("span", "xc-ten-mo", ": " + t.ten)); p.appendChild(tieu); o.appendChild(p);
    var gon = el("div", "xc-gon");
    gon.appendChild(el("b", "xc-ten", t.ten)); gon.appendChild(el("p", "xc-moi", t.moi));
    var url = goc + (EN ? "en/" : "") + t.url;
    var mo = el("a", "ct-nut xc-mo hbai-choi-mo", S.choiNut + " ↓"); mo.href = url; gon.appendChild(mo);
    gon.appendChild(el("span", "xc-meo", S.choiMeo));
    o.appendChild(gon);
    var dong = el("button", "xc-dong", S.choiGon + " ↑"); dong.type = "button"; dong.hidden = true; o.appendChild(dong);
    sec.appendChild(o);
    if (cuoi) cuoi.parentNode.insertBefore(sec, cuoi); else docChinh.parentNode.appendChild(sec);
    var khung = null, muot = matchMedia("(prefers-reduced-motion: no-preference)").matches ? "smooth" : "auto";
    mo.addEventListener("click", function (e) {
      e.preventDefault();
      if (!khung) {
        khung = el("iframe", "xc-khung"); khung.title = t.ten;
        khung.src = url + (url.indexOf("?") < 0 ? "?" : "&") + "nhung=1";
        khung.addEventListener("load", function () {
          try {
            var d = khung.contentDocument, mm = d.querySelector("main") || d.body;
            var b = d.createElement("base"); b.target = "_top"; d.head.appendChild(b);
            var cao = function () { khung.style.height = Math.ceil(mm.getBoundingClientRect().height + 24) + "px"; };
            cao(); if (window.ResizeObserver) new ResizeObserver(cao).observe(mm);
          } catch (x) {}
        });
        dong.before(khung);
      }
      khung.hidden = false; sec.classList.add("mo"); dong.hidden = false;
      sec.scrollIntoView({ behavior: muot, block: "start" });
      do_("mo-tro-choi", { tro: t.url, noi: "hoc-bai" });
    });
    dong.addEventListener("click", function () { sec.classList.remove("mo"); if (khung) khung.hidden = true; dong.hidden = true; sec.scrollIntoView({ behavior: muot, block: "start" }); });
  }

  // ---------- Ráp ----------
  function chay(D) {
    var B = D && D.bai && D.bai[TEN];
    ganThu(B);
    if (D && D.tro && D.tro[TEN]) taoChoi(D.tro[TEN]);
    var cuoi = el("div", "hbai-cuoi");
    if (postEnd) postEnd.parentNode.insertBefore(cuoi, postEnd); else docChinh.appendChild(cuoi);
    if (B && B.tt) {  // Tự tay thử (Y1–Y30): trò nhỏ ngay trong bài, nằm trước Kiểm nhanh
      var tth = el("div", "tt-cho"); cuoi.appendChild(tth);
      var chayTT = function () { if (window.mhaiTuongTac) window.mhaiTuongTac(tth, B.tt, function () { danhDau("thu"); do_("tu-tay-thu", { loai: B.tt.loai }); }); };
      if (window.mhaiTuongTac) chayTT();
      else { var st = document.createElement("script"); st.src = goc + "tuong-tac-bai.js" + ver; st.onload = chayTT; document.head.appendChild(st); }
    }
    if (B) {
      taoDai();
      if (B.doan) taoDoan(B.doan);
      if (B.kiem && B.kiem.length) {
        var hop = el("section", "hbai-kiem"); hop.setAttribute("aria-labelledby", "hbai-kiem-h");
        var dau = el("div", "hbai-kiem-dau");
        var hh = el("h2", null, S.kiemNhan); hh.id = "hbai-kiem-h"; dau.appendChild(hh); dau.appendChild(el("span", "hbai-kiem-tieu", S.kiemTieu));
        hop.appendChild(dau);
        taoKiem(B, hop);
        if (B.noi_lai) taoNoiLai(B.noi_lai, hop);
        cuoi.appendChild(hop);
      }
      if (B.hoi_bit && B.hoi_bit.length) taoBit(B.hoi_bit, cuoi);
    }
    // OT1: câu ôn đến hạn (từ bài khác, lộ trình), không lấy câu vừa làm ở chính bài này
    var on = el("section", "hbai-on on-nhanh"); on.hidden = true; cuoi.appendChild(on);
    var nap = function () { if (window.mhaiOnNhanh) window.mhaiOnNhanh(on, "bai", D || null); };
    if (window.mhaiOnNhanh) nap();
    else { var s = document.createElement("script"); s.src = goc + "on-nhanh.js" + ver; s.onload = nap; document.head.appendChild(s); }
  }
  var thuMuc = goc + (EN ? "data/en/" : "data/");
  var json = function (u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  Promise.all([json(thuMuc + "hoc-bai.json" + ver), json(thuMuc + "phan-hoc/" + encodeURIComponent(TEN) + ".json" + ver)]).then(function (kq) {
    var D = kq[0] || {}; D.bai = {}; if (kq[1]) D.bai[TEN] = kq[1];
    chay(D);
  }).catch(function (e) { if (window.console) console.warn("hoc-bai", e); chay(null); });
})();
