/* Đầu trang chủ diễn theo tay cuộn: Mark vẫy chào rồi bước lên ba bậc, trời từ chiều sang đêm (Sang duyệt 28/12/2026).
   Cả cảnh vẽ trên MỘT canvas: trước đó mỗi lớp nền là một phần tử lớn, trình duyệt vẽ lại không kịp nên nền chớp khi cuộn (Sang 28/12).
   Lật 48 khung vẽ sẵn (động tác đã duyệt DM01 và DM82) theo vị trí cuộn, không giữ hay đổi tốc độ cuộn.
   Chữ nằm trong <template id="dien-canh"> do scripts/tao_trang_chu.py viết; giao diện chữ ở assets/dien-mo-dau.css.
   Nguồn khung hình và cách quay lại: /mnt/project-files/web/patch/hoat-anh-cuon-2026-12-27/mark-leo-bac/ */
(function () {
  var goc = new URL("assets/anh/nha/dien/", document.currentScript.src), san = document.querySelector(".band.san"), mau = document.getElementById("dien-canh");
  if (!san || !mau || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var sk = san.querySelector(".sk");
  sk.prepend(mau.content.cloneNode(true));
  document.documentElement.classList.add("dien");
  var q = function (s) { return sk.querySelector(s); }, cv = q(".sk-canh"), c = cv.getContext("2d", { alpha: false });
  var chu = q(".san-chu"), nut = q(".san-nut"), Y = [].slice.call(sk.querySelectorAll(".y"));
  var kep = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, em = function (x) { return x * x * (3 - 2 * x); };

  /* Hình: tải song song, có hình nào vẽ hình đó; đủ nền và Mark thì cảnh hiện dần */
  var nho = matchMedia("(max-width: 759px)").matches, H = {}, con = 0;
  /* RO, CO, COT: cỡ một khung và số cột của tấm khung Mark; RB, CB: một khung của Bit.
     Ba lần bước lên bậc (khung 10-19, 20-29, 30-39) là cùng một chu kỳ chân, nên tấm cho điện thoại chỉ giữ 26 khung: 0-9, 20-29, 40-45; O đổi số khung ra ô */
  var RO = nho ? 352 : 440, CO = nho ? 532 : 664, COT = nho ? 7 : 8, RB = nho ? 216 : 360, CB = nho ? 240 : 400;
  var O = function (k) { return !nho || k < 10 ? k : k < 38 ? 10 + k % 10 : k < 40 ? 17 : Math.min(k - 20, 25); };
  var nap = function (ten, tep, can) {
    var a = new Image();
    if (can) con++;
    a.onload = function () {
      var xong = function (hinh) {
        H[ten] = hinh || a;
        if (can && !--con) { cv.classList.add("du"); napLeo(); }
        if (ten === "leo" && scrollY < 9) vay = performance.now();
        goi();
      };
      /* giải nén sẵn một lần, để lúc cuộn không phải chờ */
      if (window.createImageBitmap) createImageBitmap(a).then(xong, function () { xong(); }); else xong();
    };
    /* Điện thoại: tấm khung bản nhỏ có cả .avif (nhẹ hơn khoảng một phần ba), máy cũ không đọc được thì lấy .webp */
    var nhe = nho && tep;
    if (nhe) a.onerror = function () { a.onerror = null; a.src = new URL(tep + ".webp", goc); };
    a.src = new URL((tep || ten) + (nhe ? ".avif" : ".webp"), goc);
  };

  /* DX: Mark lệch ngang, cao bao nhiêu ở từng khung. Khung 0 giữ tay chào, 1-4 vẫy, 5-9 hạ tay và nhấc chân, 10-47 lên bậc */
  var DX = [[0,0],[0,0],[0,0],[0,0],[0,0],[2.7,0.0],[5.7,0.1],[8.9,0.2],[12.1,0.3],[15.1,0.4],[17.8,0.4],[34.5,7.6],[60.3,20.4],[88.3,34.7],[111.8,46.1],[123.8,50.4],[124.2,50.4],[124.2,50.4],[124.2,50.4],[124.2,50.4],[125.6,50.5],[138.7,56.5],[160.8,68.8],[185.7,83.2],[207.4,95.3],[219.8,100.8],[220.8,100.8],[220.8,100.8],[220.8,100.8],[220.8,100.8],[221.4,100.8],[232.8,105.6],[253.9,117.3],[278.8,131.6],[301.4,144.3],[315.4,150.9],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2]];
  /* Cuộn tới đâu (p, 0..1) thì tới khung nào. Quãng nghỉ dừng lúc chân đã đặt lên bậc */
  var MOC = [[0, 0], [.15, 0], [.3, 8], [.41, 8.6], [.51, 18.5], [.62, 19], [.73, 28.6], [.83, 29.2], [.96, 43], [1, 43]], VAY = [1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 3, 2, 0], vay = 0;
  var BAC = [[4, "#60A5FA", 101, 54, 172, 38], [101, "#3B82F6", 101, 151, 154, 56], [198, "#2563EB", 135, 264, 142, 80]];
  /* U: một đơn vị cảnh (cảnh cao 900) bằng bao nhiêu px; mx: chỗ Mark đứng; hep: điện thoại; vua: cửa sổ hẹp trên máy tính */
  var W = 0, HH = 0, K = 1, U = 1, mx = 0, hep = false, vua = false, quang = 1, p = -1, chay = 0, luc = 0, cham = 0, giam = 1;
  var doan = function (a, b) { return em(kep((p - a) / (b - a))); };
  function khungMark() {
    for (var i = 1; i < MOC.length; i++) if (p <= MOC[i][0]) { var a = MOC[i - 1], b = MOC[i]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); }
    return 43;
  }
  function doKhung() {
    W = sk.clientWidth; HH = sk.clientHeight;
    K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (W * HH))) * giam; cham = 0;
    cv.width = Math.round(W * K); cv.height = Math.round(HH * K);
    hep = W < 760; U = hep ? Math.max(W / 720, HH / 1420) : Math.max(HH / 900, W / 1900);
    mx = hep ? -190 : Math.min(110, W / U / 2 - 560); vua = !hep && W / U < 1350;
    quang = san.offsetHeight - HH; p = -1; goi();
  }
  var troi = function (moc) { var g = c.createLinearGradient(0, 0, 0, HH); moc.forEach(function (m) { g.addColorStop(m[0], m[1]); }); c.fillStyle = g; c.fillRect(0, 0, W, HH); };
  var hinh = function (ten, x, y, w, h, mo) { if (H[ten] && mo > 0) { c.globalAlpha = mo; c.drawImage(H[ten], x, y, w, h); c.globalAlpha = 1; } };
  /* pha hai màu "r,g,b" theo t */
  var pha = function (a, b, t) { return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }) + ")"; };
  var MAY = new Path2D();
  [[0, 0, 90, 26], [-28, -18, 34, 34], [22, -28, 44, 44], [58, -8, 26, 26]].forEach(function (e) { MAY.moveTo(e[0] + e[2], e[1]); MAY.ellipse(e[0], e[1], e[2], e[3], 0, 0, 7); });
  /* mây: x (từ giữa cảnh), y, cỡ, tốc độ trôi, độ đậm; diều chỉ có trên máy tính, buổi chiều */
  var MAYS = [[-150, 300, .8, .1, .28], [70, 235, 1.05, .2, .38], [530, 262, 1.4, .26, .42], [700, 190, .9, .12, .28], [-620, 235, 1, .12, .2], [330, 175, .6, .08, .3]],
    MAYS_HEP = [[-120, 250, .8, .14, .36], [230, 195, 1.1, .22, .44], [40, 330, .6, .1, .3]];
  var bau = function (x, y, rx, ry, m) { c.fillStyle = m; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };

  function veCanh() {
    var dem = doan(.1, .78), len = doan(.18, .9), nang = hep ? -104 : 0;
    /* trời */
    c.setTransform(K, 0, 0, K, 0, 0);
    if (dem < 1) troi([[0, "#25286F"], [.25, "#4B3A8C"], [.5, "#B45C92"], [.66, "#F0838A"], [.8, "#FFC979"], [1, "#FFC979"]]);
    if (dem > 0) { c.globalAlpha = dem; troi([[0, "#070B2E"], [.33, "#141A52"], [.66, "#2C2F7E"], [.92, "#54489A"], [1, "#54489A"]]); c.globalAlpha = 1; }
    hinh("sao", W / 2 - 1200 * U, 0, 2400 * U, 700 * U, dem);
    if (dem < 1) {
      var sx = W / 2 + 345 * U, sy = HH - 555 * U + dem * 260 * U, g = c.createRadialGradient(sx, sy, 85 * U, sx, sy, 270 * U);
      g.addColorStop(0, "#FFE9A866"); g.addColorStop(.45, "#FFE9A82E"); g.addColorStop(1, "#FFE9A800");
      c.globalAlpha = 1 - dem; bau(sx, sy, 270 * U, 270 * U, g); bau(sx, sy, 85 * U, 85 * U, "#FFF3C8"); c.globalAlpha = 1;
    }
    if (dem > 0) {
      c.save(); c.globalAlpha = dem;
      if (hep) c.translate(W * .04 + 50 * U, HH * .345 + 50 * U); else c.translate(W / 2 - 80 * U, HH * .15 + 50 * U);
      c.rotate(160 * Math.PI / 180); c.scale(U, U); c.fillStyle = "#FFF6D0";
      /* trăng khuyết: phần của hình tròn nằm ngoài hình tròn dời đi (-26, 10) */
      var goc2 = Math.atan2(10, -26), mo = Math.acos(Math.hypot(26, 10) / 100);
      c.beginPath(); c.arc(0, 0, 50, goc2 + mo, goc2 - mo + 2 * Math.PI); c.arc(-26, 10, 50, goc2 + Math.PI + mo, goc2 + Math.PI - mo, true);
      c.fill(); c.restore();
    }
    veTroi(dem, len);
    /* phố, sân, Mark và Bit: phóng nhẹ quanh điểm giữa sân, mỗi lớp trôi một tốc độ */
    var zoom = 1 + .07 * doan(0, .2) + .05 * doan(.84, 1);
    c.save(); c.translate(W * .62, HH); c.scale(zoom, zoom); c.translate(-W * .62, -HH);
    [["p0", .16], ["p1", .34], ["p2", .6], ["san", 1]].forEach(function (l, i) {
      c.save();
      c.translate(W / 2 - len * (hep ? 60 : 130) * l[1] * U, HH - 900 * U + (nang + (i < 3 ? len * (70 - i * 14) : 0)) * U); c.scale(U, U);
      var y = i < 3 ? 300 : 640, h = i < 3 ? 460 : 420;
      if (dem < 1) hinh(l[0] + "-chieu", -1200, y, 2400, h, 1);
      hinh(l[0] + "-toi", -1200, y, 2400, h, dem);
      if (i === 3) { veGoc(dem); veSan(len); }
      c.restore();
    });
    c.restore();
    hinh("den", W / 2 - 1200 * U, -10 * U, 2400 * U, 260 * U, .45 + .55 * dem);
  }
  function veTroi(dem, len) {
    c.save(); c.translate(W / 2, HH - 900 * U); c.scale(U, U);
    (hep ? MAYS_HEP : MAYS).forEach(function (m) {
      c.save(); c.translate(m[0] - len * 420 * m[3] + p * 60 * m[3], m[1]); c.scale(m[2] * 1.25, m[2]);
      c.globalAlpha = m[4]; c.fillStyle = pha([246, 156, 158], [112, 118, 196], dem); c.fill(MAY); c.restore();
    });
    var bay = doan(.06, .5);
    if (!hep && bay < 1) {
      /* con diều bay lên khỏi khung khi trời tối, đuôi uốn theo tay cuộn */
      var x = 268 + bay * 210, y = 232 - bay * 460, i, n = p * 26;
      c.globalAlpha = 1; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 2.5; c.strokeStyle = "#FFF6E099";
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 150, y + 190, 560 + bay * 60, 720); c.stroke();
      c.translate(x, y); c.rotate((-24 + 7 * Math.sin(n * .7)) * Math.PI / 180);
      c.beginPath(); for (i = 0; i <= 24; i++) c.lineTo(Math.sin(i * .42 - n) * i * .75, 56 + i * 5); c.lineWidth = 4; c.strokeStyle = "#FFD84D"; c.stroke();
      [8, 15, 22].forEach(function (j, k) { bau(Math.sin(j * .42 - n) * j * .75, 56 + j * 5, 11, 6, ["#E4585B", "#59C9A5", "#F4A340"][k]); });
      [["#3B82F6", -44, -62], ["#60A5FA", 44, -62], ["#FFD84D", -44, 58], ["#F4A340", 44, 58]].forEach(function (t) { c.beginPath(); c.moveTo(0, -8); c.lineTo(t[1], -8); c.lineTo(0, t[2]); c.closePath(); c.fillStyle = t[0]; c.fill(); });
      c.beginPath(); c.moveTo(0, -62); c.lineTo(44, -8); c.lineTo(0, 58); c.lineTo(-44, -8); c.closePath(); c.moveTo(0, -62); c.lineTo(0, 58); c.moveTo(-44, -8); c.lineTo(44, -8); c.lineWidth = 3; c.strokeStyle = "#1A1148"; c.stroke();
    }
    c.restore();
  }
  /* góc sân bên trái (máy tính): chậu cây, thùng sách với đèn, kính thiên văn; co lại khi cửa sổ hẹp */
  function veGoc(dem) {
    var trai = -W / U / 2, rong = mx - 176 - trai, k = Math.min(.86, (rong + 10) / 560);
    if (hep || k < .45) return;
    c.save(); c.translate(trai + Math.max(0, (rong - 560 * k) * .45), 812 - 366 * k); c.scale(k, k);
    if (dem < 1) hinh("goc-chieu", 0, 0, 560, 380, 1);
    hinh("goc-toi", 0, 0, 560, 380, dem);
    var g = c.createRadialGradient(350, 203, 10, 350, 203, 150);
    g.addColorStop(0, "#FFD98AB0"); g.addColorStop(.4, "#FFD98A40"); g.addColorStop(1, "#FFD98A00");
    if (H["goc-toi"]) { c.globalAlpha = .35 + .65 * dem; bau(350, 203, 150, 150, g); }
    c.restore();
  }
  function veSan(len) {
    bau(mx + 200, 869, 436, 41, "#B8455F"); bau(mx + 200, 861, 430, 35, "#D9596B");
    var f = khungMark(), k = f < .5 ? 0 : Math.round(f) + 4;
    if (k) vay = 0; else if (vay) { var v = Math.floor((performance.now() - vay) / 85) - 3; if (v >= VAY.length) vay = 0; else if (v >= 0) k = VAY[v]; }
    var d = DX[k], bong = 1 - kep((d[1] - 2) / 20);
    c.globalAlpha = bong * .35; bau(mx + 3, 846, 75, 10, "#1A1148"); c.globalAlpha = 1;
    /* ba bậc trồi lên lần lượt */
    c.save(); c.translate(mx + 44, 846 - 142.4); c.scale(.8, .8); c.beginPath(); c.rect(0, -20, 340, 200); c.clip();
    BAC.forEach(function (b, i) {
      var u = kep((p - .03 - i * .045) / .1), n = u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 5) : 1, y = 128 - i * 50 + (1 - n) * 190, w = b[2];
      if (!u) return;
      c.beginPath(); if (c.roundRect) c.roundRect(b[0], y, w, i * 50 + 120, 8); else c.rect(b[0], y, w, i * 50 + 120);
      c.fillStyle = b[1]; c.fill(); c.lineWidth = 7; c.strokeStyle = "#0F172A"; c.stroke();
      c.beginPath(); c.moveTo(b[0] + 7, y + 8); c.lineTo(i < 2 ? b[0] + 94 : 326, y + 8); c.lineWidth = 8; c.lineCap = "round"; c.strokeStyle = "#BFDBFE"; c.stroke();
      c.fillStyle = "#fff"; c.textAlign = "center"; c.font = b[5] + "px Anton, Impact, sans-serif"; c.fillText(i + 1, b[3], b[4] + (1 - n) * 190);
    });
    c.restore();
    var x = mx + (d[0] - 220) * .8, y = 846 - (642 + d[1]) * .8;
    if (H.leo) c.drawImage(H.leo, RO * (O(k) % COT), CO * Math.floor(O(k) / COT), RO, CO, x, y, 352, 531.2); else hinh("mark-chao", mx - 176, 332.4, 352, 531.2, 1);
    /* Bit bay cạnh, cuối cảnh giơ tay mừng: 7 khung vẽ sẵn, không chồng hai hình lên nhau */
    if (H["bit-gio-tay"]) {
      var bx = mx + (hep ? 290 : vua ? 300 : 330) + len * (hep ? 100 : 130) - doan(.86, .97) * (hep ? 0 : 40), by = (hep ? 430 : 440) - len * 190 - 18 * Math.sin(p * 22), s = hep ? .64 : vua ? .85 : 1;
      c.save(); c.translate(bx + 130, by + 166.7); c.scale(s, s); c.rotate(6 * Math.sin(p * 16) * Math.PI / 180);
      c.drawImage(H["bit-gio-tay"], RB * Math.round(6 * kep((p - .86) / .08)), 0, RB, CB, -150, -166.7, 300, 333.3); c.restore();
    }
  }
  function veChu() {
    var ra = doan(.03, .15);
    chu.style.transform = nut.style.transform = "translateY(" + -70 * ra + "px)"; chu.style.opacity = nut.style.opacity = 1 - ra;
    nut.inert = ra > .9; chu.style.visibility = nut.style.visibility = ra > .99 ? "hidden" : "";
    Y.forEach(function (y, i) {
      var s = [.17, .41, .62, .85][i], e = [.38, .59, .81, 2][i], v = doan(s, s + .05), x = doan(e, e + .04);
      y.style.opacity = v * (1 - x); y.style.transform = "translateY(" + (56 * (1 - v) - 56 * x) + "px)";
      y.style.visibility = v > 0 && x < 1 ? "visible" : "hidden"; y.inert = !(v > .5 && x < .5);
    });
  }
  /* Đuổi theo vị trí cuộn thật mềm một chút, tính theo thời gian để máy nhanh hay chậm đều như nhau */
  function buoc(t) {
    var dt = Math.min(100, t - luc || 16), dich = kep(-san.getBoundingClientRect().top / quang), d = dich - p;
    luc = t;
    /* máy vẽ không kịp (hơn 38 ms một khung, nhiều khung liền) thì vẽ thưa điểm ảnh hơn để cuộn vẫn mượt */
    cham = dt > 38 ? cham + 1 : Math.max(0, cham - 1);
    if (cham > 7 && K > .75) { giam *= Math.max(.7, .7 / K); var cu = p; doKhung(); p = cu; }
    if (p < 0 || Math.abs(d) < .0004) p = dich; else p += d * (1 - Math.exp(-dt / 65));
    veCanh(); veChu();
    if (p !== dich || vay) requestAnimationFrame(buoc); else chay = 0;
  }
  function goi() { if (!chay) { chay = 1; luc = performance.now() - 16; requestAnimationFrame(buoc); } }

  ["p0-chieu", "p1-chieu", "p2-chieu", "san-chieu", "goc-chieu", "mark-chao"].forEach(function (t) { nap(t, "", 1); });
  ["den", "p0-toi", "p1-toi", "p2-toi", "san-toi", "goc-toi", "sao"].forEach(function (t) { nap(t); });
  nap("bit-gio-tay", nho ? "bit-gio-tay-nho" : "");
  /* Bộ khung leo bậc nặng nhất (máy tính ~1 MB): đợi nền và Mark đứng yên hiện xong mới tải, khỏi giành mạng với chữ và ảnh đầu trang */
  var daLeo = 0;
  function napLeo() { if (!daLeo) { daLeo = 1; nap("leo", nho ? "mark-leo-bac-26" : "mark-leo-bac"); } }
  addEventListener("load", napLeo); addEventListener("scroll", napLeo, { passive: true, once: true });
  if (document.fonts && document.fonts.load) document.fonts.load("56px Anton", "123").then(goi, goi);
  /* người đã học dở: nút cuối cảnh đi theo nút đầu trang (trang-chu.js đổi) */
  addEventListener("load", function () {
    var a = document.getElementById("nut-hoc"), b = q(".y .nut");
    if (a && b) { b.href = a.href; b.className = a.className; b.replaceChildren.apply(b, [].map.call(a.childNodes, function (n) { return n.cloneNode(true); })); }
  });
  addEventListener("scroll", goi, { passive: true });
  addEventListener("resize", doKhung);
  doKhung();
})();
