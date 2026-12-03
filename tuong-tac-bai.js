// Trò "Tự tay thử" trong trang bài (Sang chọn 25/11/2026: 30 ý Y1–Y30 của trang audit 310 bài).
// hoc-bai.js nạp file này khi data/(en/)phan-hoc/<bài>.json có khóa "tt"; nguồn viết tay ở data/tuong-tac-bai/{vi,en}.json,
// scripts/tao_hoc_bai.py kiểm rồi gộp vào. Năm kiểu trò, chữ của từng trò nằm hết trong dữ liệu:
//   phan_loai  xếp từng thẻ vào một nhóm (bấm nút nhóm), có giải thích từng thẻ
//   cham_tim   chạm vào chỗ đáng ngờ trong một đoạn chữ / cảnh / trang web giả
//   kich_ban   đi từng bước một tình huống, mỗi lựa chọn có phản hồi và có thể bật "cờ đỏ"
//   ghep       chọn từng ô, câu ghép lớn dần (mô tả ảnh...)
//   mo_phong   thanh kéo / lựa chọn + mô hình tính (MO_HINH bên dưới, mỗi bài một hàm), chữ hiển thị lấy từ tt.chu
(function () {
  "use strict";
  var EN = document.documentElement.lang === "en";
  var S = EN ? {
    nhan: "Hands-on", the: function (i, n) { return "Card " + i + " of " + n; }, tiepThe: "Next card", dung: "Right.", sai: "Not quite.",
    diem: function (d, n) { return "You sorted " + d + " of " + n + " right on the first try."; }, lamLai: "Play again",
    tim: function (d, n) { return "Found " + d + " of " + n; }, khong: "Nothing suspicious here. Keep looking.", hienHet: "Show all",
    xongTim: "You found them all.", buoc: function (i, n) { return "Step " + i + " of " + n; }, tiepBuoc: "Next step", ketQua: "Result",
    xongKB: function (d, n) { return "Safe choices: " + d + " of " + n + "."; }, co: "Red flags", chep: "Copy", daChep: "Copied",
    trong: "Blank space on the page. Tap to look closer."
  } : {
    nhan: "Tự tay thử", the: function (i, n) { return "Thẻ " + i + "/" + n; }, tiepThe: "Thẻ tiếp", dung: "Đúng rồi.", sai: "Chưa đúng.",
    diem: function (d, n) { return "Bạn xếp đúng " + d + "/" + n + " thẻ ngay lần đầu."; }, lamLai: "Chơi lại",
    tim: function (d, n) { return "Đã tìm " + d + "/" + n; }, khong: "Chỗ này không có gì đáng ngờ. Tìm tiếp nhé.", hienHet: "Hiện hết",
    xongTim: "Bạn tìm ra hết rồi.", buoc: function (i, n) { return "Bước " + i + "/" + n; }, tiepBuoc: "Bước tiếp", ketQua: "Kết quả",
    xongKB: function (d, n) { return "Lựa chọn an toàn: " + d + "/" + n + "."; }, co: "Cờ đỏ", chep: "Chép", daChep: "Đã chép",
    trong: "Khoảng trống trên trang. Chạm để soi kỹ."
  };
  var el = function (tag, cls, chu) { var e = document.createElement(tag); if (cls) e.className = cls; if (chu != null) e.textContent = chu; return e; };
  var nut = function (cls, chu) { var b = el("button", cls, chu); b.type = "button"; return b; };
  var fmt = function (t, v) { return String(t).replace(/\{(\w+)\}/g, function (_, k) { return v[k] != null ? v[k] : "{" + k + "}"; }); };
  var so = function (x, sl) { return Number(x).toLocaleString(EN ? "en-US" : "vi-VN", { maximumFractionDigits: sl == null ? 0 : sl, minimumFractionDigits: sl || 0 }); };

  // ---------- phân loại ----------
  function phanLoai(o, tt, xong) {
    var i = 0, dung = 0, lanDau = true;
    var so_ = el("p", "tt-so"), the = el("p", "tt-the"), hang = el("div", "tt-nhom"), fb = el("div", "tt-fb"), tiep = nut("ct-nut tt-tiep", S.tiepThe);
    fb.setAttribute("aria-live", "polite"); tiep.hidden = true;
    o.append(so_, the, hang, fb, tiep);
    var nuts = tt.nhom.map(function (n, k) {
      var b = nut("tt-chon", n); b.addEventListener("click", function () { chon(k, b); }); hang.appendChild(b); return b;
    });
    function ve() {
      var c = tt.the[i]; so_.textContent = S.the(i + 1, tt.the.length); the.textContent = c.chu; fb.textContent = ""; fb.className = "tt-fb"; tiep.hidden = true; lanDau = true;
      nuts.forEach(function (b) { b.disabled = false; b.classList.remove("is-dung", "is-sai"); });
    }
    function chon(k, b) {
      var c = tt.the[i], ok = k === c.dung;
      if (ok && lanDau) dung++;
      lanDau = false;
      b.classList.add(ok ? "is-dung" : "is-sai");
      fb.className = "tt-fb " + (ok ? "is-dung" : "is-sai"); fb.textContent = "";
      fb.appendChild(el("b", null, (ok ? "✓ " + S.dung : "✗ " + S.sai) + " "));
      fb.appendChild(document.createTextNode(ok ? c.vi_sao : (c.goi_y || c.vi_sao)));
      if (ok) { nuts.forEach(function (n) { n.disabled = true; }); tiep.hidden = false; tiep.textContent = i + 1 < tt.the.length ? S.tiepThe : S.ketQua; tiep.focus(); }
      else b.disabled = true;
    }
    tiep.addEventListener("click", function () {
      i++;
      if (i < tt.the.length) { ve(); the.focus && the.setAttribute("tabindex", "-1"); the.focus(); return; }
      ketThuc(o, S.diem(dung, tt.the.length), tt.ket, function () { o.textContent = ""; phanLoai(o, tt, xong); });
      xong();
    });
    ve();
  }

  function ketThuc(o, dong1, ket, lai) {
    o.textContent = "";
    var k = el("div", "tt-ket"); k.setAttribute("tabindex", "-1");
    k.appendChild(el("p", "tt-ket-dau", dong1));
    if (ket) k.appendChild(el("p", null, ket));
    var b = nut("hbai-chip", S.lamLai); b.addEventListener("click", lai); k.appendChild(b);
    o.appendChild(k); k.focus();
  }

  // ---------- chạm tìm ----------
  function chamTim(o, tt, xong) {
    var tong = 0, tim = 0, daXong = false;
    var dem = el("p", "tt-so"), fb = el("div", "tt-fb"); fb.setAttribute("aria-live", "polite");
    o.appendChild(dem);
    var luoi = el("div", "tt-khoi-luoi" + (tt.khoi.length > 1 ? " is-doi" : ""));
    var tatCa = [];
    tt.khoi.forEach(function (kh) {
      var k = el("div", "tt-khoi" + (kh.kieu ? " tt-" + kh.kieu : ""));
      if (kh.nhan) k.appendChild(el("p", "tt-khoi-nhan", kh.nhan));
      var p = el(kh.dong ? "ol" : "p", "tt-doan");
      kh.doan.forEach(function (d) {
        if (d.lo) tong++;
        var b = nut("tt-manh" + (d.an ? " is-an" : ""), d.an ? "" : d.chu);
        if (d.an) { b.setAttribute("aria-label", S.trong); b.appendChild(el("span", "tt-an-chu", "")); }
        b.addEventListener("click", function () {
          if (b.dataset.xem) return;
          if (d.an) { b.querySelector(".tt-an-chu").textContent = d.chu; b.removeAttribute("aria-label"); b.classList.add("is-mo"); }
          fb.className = "tt-fb"; fb.textContent = "";
          if (d.lo) { b.dataset.xem = 1; b.classList.add("is-lo"); tim++; fb.classList.add("is-dung"); fb.appendChild(el("b", null, "✓ ")); fb.appendChild(document.createTextNode(d.vi_sao)); }
          else { b.classList.add("is-thuong"); fb.textContent = d.vi_sao || S.khong; }
          capNhat();
        });
        tatCa.push([b, d]);
        if (kh.dong) { var li = el("li"); li.appendChild(b); p.appendChild(li); } else { p.appendChild(b); p.appendChild(document.createTextNode(" ")); }
      });
      k.appendChild(p); luoi.appendChild(k);
    });
    o.appendChild(luoi); o.appendChild(fb);
    var hien = nut("hbai-chip tt-hien", S.hienHet); o.appendChild(hien);
    hien.addEventListener("click", function () {
      tatCa.forEach(function (x) { var b = x[0], d = x[1]; if (d.lo && !b.dataset.xem) { if (d.an) b.querySelector(".tt-an-chu").textContent = d.chu; b.classList.add("is-lo", "is-mo"); b.dataset.xem = 1; b.title = d.vi_sao; } });
      tim = tong; capNhat(true);
    });
    function capNhat(hienHet) {
      dem.textContent = S.tim(tim, tong);
      if (tim >= tong && !daXong) {
        daXong = true; hien.hidden = true;
        var k = el("div", "tt-ket"); k.appendChild(el("p", "tt-ket-dau", S.xongTim)); if (tt.ket) k.appendChild(el("p", null, tt.ket));
        if (hienHet) { var ul = el("ul"); tatCa.forEach(function (x) { if (x[1].lo) ul.appendChild(el("li", null, x[1].vi_sao)); }); k.appendChild(ul); }
        o.appendChild(k); xong();
      }
    }
    capNhat();
  }

  // ---------- kịch bản ----------
  function kichBan(o, tt, xong) {
    var i = 0, tot = 0;
    var bang = el("ul", "tt-co"); bang.setAttribute("aria-label", S.co);
    var cos = (tt.co || []).map(function (c) { var li = el("li", null, c); bang.appendChild(li); return li; });
    var so_ = el("p", "tt-so"), canh = el("div", "tt-canh"), hang = el("div", "tt-chon-ds"), fb = el("div", "tt-fb"), tiep = nut("ct-nut tt-tiep", S.tiepBuoc);
    fb.setAttribute("aria-live", "polite");
    if (cos.length) o.appendChild(bang);
    o.append(so_, canh, hang, fb, tiep);
    function ve() {
      var b = tt.buoc[i]; so_.textContent = S.buoc(i + 1, tt.buoc.length);
      canh.textContent = ""; (b.canh.split("\n")).forEach(function (t) { canh.appendChild(el("p", null, t)); });
      hang.textContent = ""; fb.textContent = ""; fb.className = "tt-fb"; tiep.hidden = true;
      b.chon.forEach(function (c) {
        var x = nut("hbai-nut tt-lc", null); x.appendChild(el("span", null, c.chu));
        x.addEventListener("click", function () {
          [].forEach.call(hang.children, function (n) { n.disabled = true; });
          x.classList.add(c.tot ? "is-dung" : "is-sai");
          if (c.tot) tot++;
          if (c.co != null && cos[c.co]) cos[c.co].classList.add("is-bat");
          fb.className = "tt-fb " + (c.tot ? "is-dung" : "is-sai"); fb.textContent = "";
          fb.appendChild(el("b", null, (c.tot ? "✓ " : "✗ "))); fb.appendChild(document.createTextNode(c.phan_hoi));
          tiep.hidden = false; tiep.textContent = i + 1 < tt.buoc.length ? S.tiepBuoc : S.ketQua; tiep.focus();
        });
        hang.appendChild(x);
      });
    }
    tiep.addEventListener("click", function () {
      i++;
      if (i < tt.buoc.length) { ve(); return; }
      ketThuc(o, S.xongKB(tot, tt.buoc.length), tt.ket, function () { o.textContent = ""; kichBan(o, tt, xong); });
      xong();
    });
    ve();
  }

  // ---------- ghép ----------
  function ghep(o, tt, xong) {
    var chon = tt.o.map(function () { return -1; });
    var luoi = el("div", "tt-ghep");
    var ra = el("p", "tt-ghep-ra"); ra.setAttribute("aria-live", "polite");
    var ghi = el("p", "tt-fb");
    tt.o.forEach(function (oo, k) {
      var f = el("fieldset", "tt-o"); f.appendChild(el("legend", null, oo.nhan));
      var hang = el("div", "tt-o-ds");
      oo.lua_chon.forEach(function (lc, j) {
        var b = nut("tt-chon", lc); b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          chon[k] = j; [].forEach.call(hang.children, function (n, m) { n.setAttribute("aria-pressed", String(m === j)); });
          ve(k);
        });
        hang.appendChild(b);
      });
      f.appendChild(hang); luoi.appendChild(f);
    });
    o.append(luoi, el("p", "tt-khoi-nhan", tt.nhan_ra), ra, ghi);
    var chep = nut("hbai-chip", S.chep); chep.hidden = true; o.appendChild(chep);
    chep.addEventListener("click", function () { try { navigator.clipboard.writeText(ra.textContent); chep.textContent = S.daChep; } catch (e) {} });
    function ve(k) {
      var phan = tt.o.map(function (oo, m) { return chon[m] >= 0 ? oo.lua_chon[chon[m]] : null; }).filter(Boolean);
      ra.textContent = phan.length ? fmt(tt.mau_dau || "{x}", { x: phan.join(", ") }) : tt.trong;
      var du = chon.every(function (c) { return c >= 0; });
      ghi.textContent = du ? tt.ket : (tt.o[k].meo || "");
      chep.hidden = !du; chep.textContent = S.chep;
      if (du) xong();
    }
    ra.textContent = tt.trong;
  }

  // ---------- mô phỏng ----------
  function moPhong(o, tt, xong) {
    var M = MO_HINH[tt.mo_hinh]; if (!M) return;
    var gt = {}, daXong = false;
    var dk = el("div", "tt-dk"), ra = el("div", "tt-ra"); ra.setAttribute("aria-live", "polite");
    (tt.thanh || []).forEach(function (t, k) {
      var id = "tt-" + tt.mo_hinh + "-" + t.id;
      var hang = el("div", "tt-thanh");
      var nh = el("label", null, t.nhan); nh.htmlFor = id;
      var out = el("output", "tt-gt"); out.htmlFor = id;
      var r = el("input"); r.type = "range"; r.id = id; r.min = t.min; r.max = t.max; r.step = t.buoc || 1; r.value = t.mac;
      gt[t.id] = +t.mac;
      var hien = function () { out.textContent = so(+r.value / (t.chia || 1), t.sl) + (t.don_vi ? " " + t.don_vi : ""); };
      r.addEventListener("input", function () { gt[t.id] = +r.value; hien(); tinh(); });
      hien(); hang.append(nh, out, r); dk.appendChild(hang);
    });
    (tt.chon || []).forEach(function (c) {
      var f = el("fieldset", "tt-o"); f.appendChild(el("legend", null, c.nhan));
      var hang = el("div", "tt-o-ds"); gt[c.id] = c.mac || 0;
      c.lua_chon.forEach(function (lc, j) {
        var b = nut("tt-chon", lc); b.setAttribute("aria-pressed", String(j === gt[c.id]));
        b.addEventListener("click", function () { gt[c.id] = j; [].forEach.call(hang.children, function (n, m) { n.setAttribute("aria-pressed", String(m === j)); }); tinh(); });
        hang.appendChild(b);
      });
      f.appendChild(hang); dk.appendChild(f);
    });
    o.append(dk, ra);
    var ctx = { gt: gt, tt: tt, chu: tt.chu || {}, o: o, dk: dk, ra: ra, el: el, nut: nut, fmt: fmt, so: so, tinh: function () { tinh(); } };
    if (M.dung) M.dung(ctx);
    function tinh() {
      var kq = M.tinh(ctx) || {};
      ra.textContent = "";
      if (kq.so) { var dl = el("dl", "tt-so-ds"); kq.so.forEach(function (x) { var d = el("div"); d.append(el("dt", null, x[0]), el("dd", null, x[1])); dl.appendChild(d); }); ra.appendChild(dl); }
      if (kq.cot) ra.appendChild(veCot(kq.cot, kq.cotNhan));
      if (kq.svg) ra.appendChild(kq.svg);
      if (kq.bang) ra.appendChild(kq.bang);
      if (kq.loi) { var p = el("p", "tt-loi" + (kq.tot ? " is-dung" : kq.xau ? " is-sai" : "")); p.textContent = kq.loi; ra.appendChild(p); }
      if (kq.xong && !daXong) { daXong = true; xong(); }
    }
    tinh();
  }
  function veCot(cot, nhan) {
    var w = el("div", "tt-cot"); if (nhan) w.setAttribute("aria-label", nhan);
    var max = Math.max.apply(null, cot.map(function (c) { return c.max != null ? c.max : c.gt; }).concat([1e-9]));
    cot.forEach(function (c) {
      var h = el("div", "tt-cot-hang" + (c.noi ? " is-noi" : "") + (c.xau ? " is-xau" : ""));
      h.appendChild(el("span", "tt-cot-nhan", c.nhan));
      var thanh = el("span", "tt-cot-thanh"); var dai = el("i"); dai.style.width = Math.max(0, Math.min(100, (c.gt / (c.max != null ? c.max : max)) * 100)) + "%"; thanh.appendChild(dai);
      h.appendChild(thanh); h.appendChild(el("span", "tt-cot-so", c.chu));
      w.appendChild(h);
    });
    return w;
  }
  var SVGNS = "http://www.w3.org/2000/svg";
  function svg(tag, at) { var e = document.createElementNS(SVGNS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }

  // ---------- các mô hình ----------
  var MO_HINH = {
    // Y16 bài 24: vòng quay chữ theo nhiệt độ
    nhiet_do: {
      dung: function (c) {
        c.dem = c.tt.chu.tu.map(function () { return 0; });
        var q = c.nut("ct-nut", c.chu.quay); q.addEventListener("click", function () {
          var p = MO_HINH.nhiet_do.xs(c); for (var n = 0; n < 10; n++) { var r = Math.random(), s = 0; for (var k = 0; k < p.length; k++) { s += p[k]; if (r <= s) { c.dem[k]++; break; } } }
          c.quay = (c.quay || 0) + 10; c.tinh();
        });
        var x = c.nut("hbai-chip", c.chu.xoa); x.addEventListener("click", function () { c.dem = c.dem.map(function () { return 0; }); c.quay = 0; c.tinh(); });
        var h = c.el("div", "tt-hang-nut"); h.append(q, x); c.dk.appendChild(h);
      },
      xs: function (c) { var T = Math.max(0.05, c.gt.t / 10), L = [2.2, 1.7, 1.2, 0.6, 0.1]; var e = L.map(function (l) { return Math.exp(l / T); }), s = e.reduce(function (a, b) { return a + b; }); return e.map(function (x) { return x / s; }); },
      tinh: function (c) {
        var p = MO_HINH.nhiet_do.xs(c), n = c.quay || 0;
        var cot = c.chu.tu.map(function (t, k) { return { nhan: t, gt: p[k], max: 1, chu: Math.round(p[k] * 100) + "%" + (n ? " · " + c.dem[k] + "/" + n : "") }; });
        var loi = c.gt.t <= 3 ? c.chu.thap : c.gt.t >= 14 ? c.chu.cao : c.chu.vua;
        return { cot: cot, loi: loi, xong: n >= 10 };
      }
    },
    // Y22 bài 38: một nơ-ron quyết định đi cà phê
    noron: {
      tinh: function (c) {
        var ca = c.chu.ca, dung = 0;
        var bang = c.el("table", "tt-bang"); var tr = c.el("tr"); c.chu.cot.forEach(function (t) { tr.appendChild(c.el("th", null, t)); }); bang.appendChild(tr);
        ca.forEach(function (x) {
          var tong = x.vao[0] * c.gt.mua + x.vao[1] * c.gt.ru + x.vao[2] * c.gt.tien, di = tong > c.gt.nguong, ok = di === x.di;
          if (ok) dung++;
          var r = c.el("tr", ok ? "is-dung" : "is-sai");
          r.append(c.el("td", null, x.chu), c.el("td", null, c.so(tong)), c.el("td", null, (di ? c.chu.di : c.chu.o)), c.el("td", null, ok ? "✓" : "✗ " + c.chu.muon + " " + (x.di ? c.chu.di : c.chu.o)));
          bang.appendChild(r);
        });
        return { bang: bang, loi: c.fmt(dung === ca.length ? c.chu.xong : c.chu.chua, { d: dung, n: ca.length }), tot: dung === ca.length, xong: dung === ca.length };
      }
    },
    // Y7 bài 40: xuống dốc trong sương
    xuong_doc: {
      dung: function (c) {
        c.x = -8; c.vet = [c.x];
        var b1 = c.nut("ct-nut", c.chu.buoc1), b10 = c.nut("hbai-chip", c.chu.buoc10), l = c.nut("hbai-chip", c.chu.lai);
        var buoc = function (n) { var a = [0.03, 0.45, 1.02][c.gt.dai]; for (var k = 0; k < n; k++) { c.x = c.x - a * 2 * c.x; c.x = Math.max(-12, Math.min(12, c.x)); c.vet.push(c.x); } c.tinh(); };
        b1.addEventListener("click", function () { buoc(1); }); b10.addEventListener("click", function () { buoc(10); });
        l.addEventListener("click", function () { c.x = -8; c.vet = [c.x]; c.tinh(); });
        var h = c.el("div", "tt-hang-nut"); h.append(b1, b10, l); c.dk.appendChild(h);
      },
      tinh: function (c) {
        if (c.daiCu !== c.gt.dai) { c.daiCu = c.gt.dai; c.x = -8; c.vet = [c.x]; }
        var W = 320, H = 150, sx = function (x) { return W / 2 + x * 12.5; }, sy = function (x) { return H - 12 - x * x * 0.95; };
        var s = svg("svg", { viewBox: "0 0 " + W + " " + H, class: "tt-svg", role: "img", "aria-label": c.chu.hinh });
        var d = ""; for (var x = -12; x <= 12.01; x += 0.5) d += (d ? "L" : "M") + sx(x).toFixed(1) + " " + sy(x).toFixed(1);
        s.appendChild(svg("path", { d: d, fill: "none", stroke: "currentColor", "stroke-width": 2, opacity: 0.5 }));
        var v = ""; c.vet.forEach(function (x) { v += (v ? "L" : "M") + sx(x).toFixed(1) + " " + (sy(x) - 7).toFixed(1); });
        s.appendChild(svg("path", { d: v, fill: "none", stroke: "#2563EB", "stroke-width": 1.5, "stroke-dasharray": "3 3" }));
        s.appendChild(svg("circle", { cx: sx(c.x), cy: sy(c.x) - 7, r: 7, fill: "#F59E0B", stroke: "#0F172A", "stroke-width": 1.5 }));
        var n = c.vet.length - 1, cao = c.x * c.x, toi = cao < 0.05;
        var loi = toi ? c.fmt(c.chu.toi, { n: n }) : n >= 10 ? (c.gt.dai === 2 ? c.chu.dai : c.gt.dai === 0 ? c.chu.ngan : c.chu.vua) : c.chu.dau;
        return { svg: s, so: [[c.chu.so_buoc, c.so(n)], [c.chu.sai_so, c.so(cao, 2)]], loi: loi, tot: toi, xong: n >= 10 };
      }
    },
    // Y1 bài 43: ba thanh trượt quy mô
    quy_mo: {
      tinh: function (c) {
        var a = c.gt.num, b = c.gt.du, g = c.gt.gpu, m = Math.min(a, b, g), lech = Math.max(a, b, g) - m;
        var sai = 8 + 72 / Math.pow(1 + m + 0.25 * (a + b + g - 3 * m), 0.9);
        var dien = Math.pow(2, a + b + g - 3);
        return {
          cot: [{ nhan: c.chu.sai, gt: sai, max: 80, chu: c.so(sai) + "%" }, { nhan: c.chu.dien, gt: dien, max: Math.pow(2, 12), chu: "×" + c.so(dien) }],
          loi: lech >= 2 ? c.chu.lech : (a + b + g >= 13 ? c.chu.dat : c.chu.can), tot: lech < 2, xau: lech >= 2, xong: a + b + g >= 9
        };
      }
    },
    // Y4 bài 241: overfitting ảnh chó trên cỏ
    qua_khit: {
      tinh: function (c) {
        var nhieu = c.gt.bo === 1, kt = c.chu.thu, dung = 0;
        var bang = c.el("table", "tt-bang"); var tr = c.el("tr"); c.chu.cot.forEach(function (t) { tr.appendChild(c.el("th", null, t)); }); bang.appendChild(tr);
        kt.forEach(function (x) {
          var doan = nhieu ? x.cho : x.co; var ok = doan === x.cho; if (ok) dung++;
          var r = c.el("tr", ok ? "is-dung" : "is-sai"); r.append(c.el("td", null, x.chu), c.el("td", null, doan ? c.chu.la_cho : c.chu.khong_cho), c.el("td", null, ok ? "✓" : "✗"));
          bang.appendChild(r);
        });
        return { bang: bang, loi: nhieu ? c.chu.nhieu : c.chu.co_thoi, tot: nhieu, xau: !nhieu, xong: nhieu };
      }
    },
    // Y2 bài 53: số khung mỗi giây
    khung_hinh: {
      tinh: function (c) {
        var f = c.gt.fps, sk = c.chu.su_kien, bat = 0;
        var cot = sk.map(function (s) {
          var thay = false; for (var k = 0; k <= 10 * f; k++) { var t = k / f; if (t >= s.bd && t <= s.bd + s.dai) { thay = true; break; } }
          if (thay) bat++;
          return { nhan: s.chu, gt: thay ? 1 : 0.04, max: 1, chu: thay ? c.chu.thay : c.chu.sot, xau: !thay };
        });
        return { so: [[c.chu.khung_gio, c.so(f * 3600)]], cot: cot, loi: bat === sk.length ? c.chu.du : c.fmt(c.chu.thieu, { n: sk.length - bat }), tot: bat === sk.length, xong: true };
      }
    },
    // Y17 bài 78: lỗi cộng dồn
    chuoi_buoc: {
      tinh: function (c) {
        var p = c.gt.dung / 100, n = c.gt.buoc, ca = Math.pow(p, n);
        return {
          cot: [{ nhan: c.chu.moi_buoc, gt: p, max: 1, chu: c.so(p * 100) + "%" }, { nhan: c.fmt(c.chu.ca_chuoi, { n: n }), gt: ca, max: 1, chu: c.so(ca * 100) + "%", xau: ca < 0.7 }],
          loi: ca < 0.7 ? c.fmt(c.chu.tut, { s: c.so((1 - ca) * 100) }) : c.chu.on, tot: ca >= 0.7, xau: ca < 0.7, xong: n >= 10
        };
      }
    },
    // Y13 bài 05-2: hai camera đo xa, sai một điểm ảnh
    hai_mat: {
      tinh: function (c) {
        var d = c.gt.xa, lech = d * d / 240, bien = c.gt.bang === 1;
        var kq = { so: [[c.chu.khoang, c.so(d) + " m"], [c.chu.sai, "± " + c.so(lech, lech < 10 ? 1 : 0) + " m"]], cot: [{ nhan: c.chu.sai, gt: lech, max: 27, chu: c.so(lech, 1) + " m", xau: lech > 5 }] };
        kq.so.push([c.chu.bien, bien ? "85" : "35"]);
        kq.loi = bien ? c.chu.lua : (lech > 5 ? c.chu.xa : c.chu.gan); kq.xau = bien || lech > 5; kq.xong = d >= 60 || bien;
        return kq;
      }
    },
    // Y21 bài 05-4: trọng số hợp nhất cảm biến
    tron: {
      tinh: function (c) {
        var suong = c.gt.troi === 1, doc = [23.9, 23.6, suong ? 31 : 25.5], w = [c.gt.l, c.gt.r, c.gt.c], tong = w[0] + w[1] + w[2];
        if (!tong) return { loi: c.chu.chon };
        var kq = (doc[0] * w[0] + doc[1] * w[1] + doc[2] * w[2]) / tong, sai = Math.abs(kq - 24);
        var cot = c.chu.mat.map(function (m, k) { return { nhan: m + " · " + c.so(doc[k], 1) + " m", gt: w[k], max: tong, chu: Math.round(w[k] / tong * 100) + "%" }; });
        return { cot: cot, so: [[c.chu.ket, c.so(kq, 1) + " m"], [c.chu.lech, c.so(sai * 100) + " cm"]], loi: sai <= 0.3 ? c.chu.tot : c.chu.chua, tot: sai <= 0.3, xau: sai > 1, xong: sai <= 0.3 };
      }
    },
    // Y10 bài 90: lãi kép
    lai_kep: {
      tinh: function (c) {
        var goc = c.gt.tien, r = c.gt.lai / 100, n = c.gt.nam, cot = [], cuoi = goc * Math.pow(1 + r, n);
        var buoc = n > 15 ? 5 : n > 6 ? 2 : 1;
        for (var y = 0; y <= n; y += buoc) cot.push({ nhan: c.fmt(c.chu.nam_x, { n: y }), gt: goc * Math.pow(1 + r, y), max: cuoi, chu: c.so(goc * Math.pow(1 + r, y), 1) + " " + c.chu.dv });
        if ((n % buoc) !== 0) cot.push({ nhan: c.fmt(c.chu.nam_x, { n: n }), gt: cuoi, max: cuoi, chu: c.so(cuoi, 1) + " " + c.chu.dv });
        return { cot: cot, so: [[c.chu.cuoi, c.so(cuoi, 1) + " " + c.chu.dv], [c.chu.lai_ra, c.so(cuoi - goc, 1) + " " + c.chu.dv]], loi: c.chu.meo, xong: n >= 20 };
      }
    },
    // Y23 bài 226: trục dọc không từ 0
    truc_doc: {
      tinh: function (c) {
        var a = 92, b = 96, g = c.gt.goc, ha = a - g, hb = b - g, ti = hb / ha;
        var W = 300, H = 160, s = svg("svg", { viewBox: "0 0 " + W + " " + H, class: "tt-svg", role: "img", "aria-label": c.fmt(c.chu.hinh, { g: g }) });
        var y = function (v) { return H - 24 - (v - g) / (100 - g) * (H - 44); };
        s.appendChild(svg("line", { x1: 40, y1: 14, x2: 40, y2: H - 24, stroke: "currentColor", "stroke-width": 1.5 }));
        [g, 100].forEach(function (v) { var t = svg("text", { x: 34, y: y(v) + 4, "text-anchor": "end", "font-size": 11, fill: "currentColor" }); t.textContent = v; s.appendChild(t); });
        [[a, 90, c.chu.a], [b, 190, c.chu.b]].forEach(function (x) {
          s.appendChild(svg("rect", { x: x[1], y: y(x[0]), width: 60, height: (H - 24) - y(x[0]), fill: x[1] < 100 ? "#94A3B8" : "#2563EB" }));
          var t = svg("text", { x: x[1] + 30, y: H - 8, "text-anchor": "middle", "font-size": 12, fill: "currentColor" }); t.textContent = x[2] + " " + x[0] + "%"; s.appendChild(t);
        });
        return { svg: s, so: [[c.chu.trong, "×" + c.so(ti, 1)], [c.chu.that, "×" + c.so(b / a, 2)]], loi: g >= 60 ? c.chu.lua : c.chu.dung, xau: g >= 60, tot: g === 0, xong: g >= 80 };
      }
    },
    // Y25 bài 251: xếp hạng tốn điện
    dien: {
      tinh: function (c) {
        var ds = c.chu.do.map(function (d, k) { var gio = c.gt["g" + k]; return { nhan: d.ten, kwh: d.w * gio * 30 / 1000 }; });
        var tong = ds.reduce(function (s, x) { return s + x.kwh; }, 0);
        var sap = ds.slice().sort(function (x, y) { return y.kwh - x.kwh; });
        var cot = sap.map(function (x, k) { return { nhan: x.nhan, gt: x.kwh, max: sap[0].kwh || 1, chu: c.so(x.kwh) + " kWh", noi: k === 0 }; });
        var tien = tong * c.chu.gia;
        return { cot: cot, so: [[c.chu.thang, c.so(tong) + " kWh"], [c.chu.tien, "≈ " + c.so(Math.round(tien / 1000) * 1000) + " " + c.chu.dv]], loi: c.fmt(c.chu.meo, { ten: sap[0].nhan }), xong: true };
      }
    },
    // Y15 bài 278: giỏ chợ theo ngân sách
    gio_cho: {
      dung: function (c) {
        c.lay = c.chu.mon.map(function (m) { return !!m.mac; });
        var f = c.el("fieldset", "tt-o"); f.appendChild(c.el("legend", null, c.chu.chon));
        var ds = c.el("div", "tt-o-ds tt-gio");
        c.chu.mon.forEach(function (m, k) {
          var b = c.nut("tt-chon", m.ten + " · " + c.so(m.gia) + c.chu.k); b.setAttribute("aria-pressed", String(c.lay[k]));
          b.addEventListener("click", function () { c.lay[k] = !c.lay[k]; b.setAttribute("aria-pressed", String(c.lay[k])); c.tinh(); });
          ds.appendChild(b);
        });
        f.appendChild(ds); c.dk.appendChild(f);
      },
      tinh: function (c) {
        var tong = 0, dam = 0, rau = 0; c.chu.mon.forEach(function (m, k) { if (c.lay[k]) { tong += m.gia; if (m.loai === "dam") dam++; if (m.loai === "rau") rau++; } });
        var ns = c.chu.ngan_sach, vuot = tong > ns;
        var loi = vuot ? c.fmt(c.chu.vuot, { x: c.so(tong - ns) }) : !dam ? c.chu.thieu_dam : !rau ? c.chu.thieu_rau : c.fmt(c.chu.vua, { x: c.so(ns - tong) });
        return { cot: [{ nhan: c.chu.tong, gt: tong, max: Math.max(ns, tong), chu: c.so(tong) + c.chu.k + " / " + c.so(ns) + c.chu.k, xau: vuot }], loi: loi, xau: vuot, tot: !vuot && dam > 0 && rau > 0, xong: !vuot && dam > 0 && rau > 0 };
      }
    },
    // Y3 bài 295: xếp ca, soát bản nháp AI
    xep_ca: {
      dung: function (c) {
        var ng = c.chu.nguoi, ngay = c.chu.ngay, ca = c.chu.ca;
        c.lich = ngay.map(function () { return ca.map(function () { return -1; }); });
        var bang = c.el("table", "tt-bang tt-xep"); var tr = c.el("tr"); tr.appendChild(c.el("th", null, "")); ca.forEach(function (x) { tr.appendChild(c.el("th", null, x)); }); bang.appendChild(tr);
        c.o_ = [];
        ngay.forEach(function (d, i) {
          var r = c.el("tr"); r.appendChild(c.el("th", null, d));
          ca.forEach(function (x, j) {
            var td = c.el("td"), s = c.el("select"); s.setAttribute("aria-label", d + " · " + x);
            s.appendChild(c.el("option", null, "—")); ng.forEach(function (n) { s.appendChild(c.el("option", null, n)); });
            s.addEventListener("change", function () { c.lich[i][j] = s.selectedIndex - 1; c.nhap = false; c.tinh(); });
            td.appendChild(s); r.appendChild(td); c.o_.push([i, j, s]);
          });
          bang.appendChild(r);
        });
        var nhap = c.nut("hbai-chip", c.chu.nap); nhap.addEventListener("click", function () {
          c.chu.nhap.forEach(function (row, i) { row.forEach(function (v, j) { c.lich[i][j] = v; }); });
          c.o_.forEach(function (x) { x[2].selectedIndex = c.lich[x[0]][x[1]] + 1; }); c.nhap = true; c.tinh();
        });
        var w = c.el("div", "tt-cuon"); w.appendChild(bang); c.dk.append(nhap, w);
      },
      tinh: function (c) {
        var ng = c.chu.nguoi, gio = ng.map(function () { return 0; }), toi = ng.map(function () { return 0; }), trong = 0, lien = [];
        c.lich.forEach(function (row, i) {
          row.forEach(function (p, j) { if (p < 0) { trong++; return; } gio[p] += c.chu.gio_ca; if (j === row.length - 1) toi[p]++; });
          for (var j = 1; j < row.length; j++) if (row[j] >= 0 && row[j] === row[j - 1]) lien.push(c.chu.ngay[i] + " · " + ng[row[j]]);
        });
        var cot = ng.map(function (n, k) { return { nhan: n, gt: gio[k], max: 40, chu: c.fmt(c.chu.gio, { g: gio[k], t: toi[k] }), xau: toi[k] > 3 } });
        var loi = [];
        if (c.nhap) loi.push(c.chu.ai_noi);
        if (trong) loi.push(c.fmt(c.chu.con_trong, { n: trong }));
        if (lien.length) loi.push(c.chu.lien + " " + lien.join(", ") + ".");
        toi.forEach(function (t, k) { if (t > 3) loi.push(c.fmt(c.chu.qua_toi, { n: ng[k], t: t })); });
        var lechGio = Math.max.apply(null, gio) - Math.min.apply(null, gio);
        if (!trong && lechGio > c.chu.gio_ca) loi.push(c.chu.lech);
        var on = !trong && !lien.length && toi.every(function (t) { return t <= 3; }) && lechGio <= c.chu.gio_ca;
        if (on) loi.push(c.chu.xong);
        return { cot: cot, loi: loi.join(" "), tot: on, xau: !on && !trong, xong: on || c.nhap };
      }
    }
  };

  window.mhaiTuongTac = function (hop, tt, xong) {
    var KIEU = { phan_loai: phanLoai, cham_tim: chamTim, kich_ban: kichBan, ghep: ghep, mo_phong: moPhong };
    if (!tt || !KIEU[tt.loai]) return false;
    var sec = el("section", "tt-hop"); sec.setAttribute("aria-labelledby", "tt-h");
    sec.appendChild(el("span", "hbai-nhan", S.nhan));
    var h = el("h2", "tt-ten", tt.ten); h.id = "tt-h"; sec.appendChild(h);
    if (tt.moi) sec.appendChild(el("p", "tt-moi", tt.moi));
    var o = el("div", "tt-than"); sec.appendChild(o);
    hop.appendChild(sec);
    var daBao = false;
    KIEU[tt.loai](o, tt, function () { if (!daBao) { daBao = true; if (xong) xong(); } });
    return true;
  };
})();
