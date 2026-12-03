// "Ôn nhanh" (OT1, OT2; Sang chọn 25/11/2026): thẻ ôn 3 câu đến hạn ở trang chủ (#on-nhanh) và cuối trang bài (hoc-bai.js gọi
// window.mhaiOnNhanh). Cùng hộp Leitner với Hồ sơ học (ho-so.js): localStorage "mhai-on" {id: {hop, han}}, đúng thì lùi hạn
// 1 → 3 → 7 → 14 → 30 ngày, sai thì ôn lại ngày mai. Câu ôn lấy từ data/hoc-bai.json ("on": Lộ trình 7 ngày + Kiến thức chung,
// mở theo ngày lộ trình đã xong như Hồ sơ học) và từ câu kiểm nhanh cuối bài người đó đã làm ("mhai-on-cau", hoc-bai.js ghi).
// Không có câu đến hạn thì không hiện gì. Chưa từng học gì thì không tải dữ liệu.
(function () {
  "use strict";
  var EN = document.documentElement.lang === "en";
  var me = document.currentScript;
  var goc = me ? me.src.replace(/on-nhanh\.js.*$/, "") : "";
  var doc = function (k, mac) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? mac : v; } catch (e) { return mac; } };
  var ghi = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var do_ = function (t, d) { if (window.mhaiDo) window.mhaiDo(t, d || {}); };
  var ngayChu = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var homNay = ngayChu(new Date());
  var congNgay = function (s, n) { var d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return ngayChu(d); };
  var KHOANG = [1, 3, 7, 14, 30];
  var S = EN ? {
    tieu: "Quick review", moi: function (n) { return n + " question" + (n > 1 ? "s" : "") + " due today · about 1 minute"; },
    cau: function (i, n) { return "Question " + i + "/" + n; }, dung: "Right!", sai: "Not quite.", tiep: "Next", xong: function (n) { return "Done! " + n + " reviewed. They'll come back when it's time."; },
    hoSo: "See everything in your learning profile", batDau: "Start review", nho: "Questions you got wrong come back tomorrow; the ones you got right come back later and later."
  } : {
    tieu: "Ôn nhanh", moi: function (n) { return n + " câu đến hạn hôm nay · khoảng 1 phút"; },
    cau: function (i, n) { return "Câu " + i + "/" + n; }, dung: "Đúng rồi!", sai: "Chưa đúng.", tiep: "Câu tiếp", xong: function (n) { return "Xong! Đã ôn " + n + " câu. Tới hạn câu sẽ quay lại."; },
    hoSo: "Xem hết trong Hồ sơ học", batDau: "Ôn ngay", nho: "Câu sai sẽ quay lại ngày mai, câu đúng quay lại thưa dần."
  };
  var el = function (tag, cls, chu) { var e = document.createElement(tag); if (cls) e.className = cls; if (chu != null) e.textContent = chu; return e; };

  // Cập nhật một câu trong hộp Leitner (dùng chung với hoc-bai.js)
  function chamOn(id, dung) {
    var on = doc("mhai-on", {}), r = on[id] || { hop: 0, han: homNay };
    r.hop = dung ? Math.min(r.hop + 1, KHOANG.length) : 0;
    r.han = congNgay(homNay, dung ? KHOANG[r.hop - 1] : 1);
    on[id] = r; ghi("mhai-on", on);
    if (window.mhaiTD && window.mhaiTD.coHoc) window.mhaiTD.coHoc();
  }
  window.mhaiChamOn = chamOn;

  // Danh sách câu đến hạn: câu lộ trình đã mở + câu kiểm nhanh đã làm
  function cauDenHan(D) {
    var on = doc("mhai-on", {}), lt = doc("mhai-lo-trinh", { xong: [] }), xong = Array.isArray(lt.xong) ? lt.xong : [];
    var mo = function (n) { return n <= 7 ? xong.indexOf(n) >= 0 : xong.length >= 7; };
    var tat = [];
    (D && D.on || []).forEach(function (q) { if (mo(q.ngay)) { if (!on[q.id]) on[q.id] = { hop: 0, han: homNay }; tat.push(q); } });
    ghi("mhai-on", on);
    var rieng = doc("mhai-on-cau", {});
    Object.keys(rieng).forEach(function (id) { if (on[id] && rieng[id] && rieng[id].lg === (EN ? "en" : "vi")) tat.push(Object.assign({ id: id }, rieng[id])); });
    return tat.filter(function (q) { return on[q.id] && on[q.id].han <= homNay; })
      .sort(function (a, b) { return on[a.id].hop - on[b.id].hop || (on[a.id].han < on[b.id].han ? -1 : 1); });
  }

  function ve(hop, ds, noi) {
    var dem = 0, i = 0;
    hop.textContent = "";
    hop.appendChild(el("p", "on-nhan", S.tieu));
    var khung = el("div", "on-khung"); hop.appendChild(khung);
    var dau = function () {
      khung.textContent = "";
      khung.appendChild(el("p", "on-moi", S.moi(ds.length)));
      khung.appendChild(el("p", "on-nho", S.nho));
      var b = el("button", "btn btn-yt on-bat-dau", S.batDau + " ›"); b.type = "button";
      b.addEventListener("click", function () { do_("on-nhanh-bat-dau", { noi: noi, so: String(ds.length) }); cau(); });
      khung.appendChild(b);
    };
    var cau = function () {
      khung.textContent = "";
      if (i >= ds.length) {
        khung.appendChild(el("p", "on-xong", S.xong(dem)));
        var a = el("a", "on-ho-so", S.hoSo + " ›"); a.href = goc + (EN ? "en/" : "") + "ho-so.html#on"; khung.appendChild(a);
        do_("on-nhanh-xong", { noi: noi, so: String(dem) });
        return;
      }
      var q = ds[i];
      khung.appendChild(el("p", "on-so", S.cau(i + 1, ds.length)));
      var h = el("p", "on-cau", q.cau); h.id = "on-cau-" + noi + "-" + i; khung.appendChild(h);
      var nhom = el("div", "on-chon"); nhom.setAttribute("role", "group"); nhom.setAttribute("aria-labelledby", h.id); khung.appendChild(nhom);
      var fb = el("p", "on-fb"); fb.setAttribute("aria-live", "polite"); khung.appendChild(fb);
      q.lua_chon.forEach(function (c, k) {
        var nut = el("button", "on-nut", c); nut.type = "button";
        nut.addEventListener("click", function () {
          var ok = k === q.dung;
          [].forEach.call(nhom.children, function (n, j) { n.disabled = true; if (j === q.dung) n.classList.add("is-dung"); else if (n === nut) n.classList.add("is-sai"); });
          chamOn(q.id, ok); dem++;
          fb.className = "on-fb " + (ok ? "is-dung" : "is-sai");
          fb.textContent = "";
          fb.appendChild(el("b", null, (ok ? "✓ " : "✗ ") + (ok ? S.dung : S.sai) + " "));
          fb.appendChild(document.createTextNode(q.giai || ""));
          var t = el("button", "btn on-tiep", S.tiep + " ›"); t.type = "button";
          t.addEventListener("click", function () { i++; cau(); var x = khung.querySelector("button"); if (x) x.focus(); });
          khung.appendChild(t); t.focus();
        });
        nhom.appendChild(nut);
      });
    };
    dau();
    hop.hidden = false;
  }

  // Gọi: mhaiOnNhanh(hộp, "trang-chu" | "bai", D?) — D là data/hoc-bai.json nếu đã tải (hoc-bai.js), không thì tự tải
  window.mhaiOnNhanh = function (hop, noi, D) {
    if (!hop) return;
    var lt = doc("mhai-lo-trinh", { xong: [] }), coHoc = (Array.isArray(lt.xong) && lt.xong.length) || Object.keys(doc("mhai-on-cau", {})).length;
    if (!coHoc) return;
    var chay = function (D) { var ds = cauDenHan(D).slice(0, 3); if (ds.length) ve(hop, ds, noi); };
    if (D) return chay(D);
    fetch(goc + (EN ? "data/en/" : "data/") + "hoc-bai.json").then(function (r) { return r.json(); }).then(chay).catch(function () {});
  };

  var hopTC = document.getElementById("on-nhanh");
  if (hopTC) {
    if (!document.querySelector('link[href*="hoc-bai.css"]')) {
      var css = document.createElement("link"); css.rel = "stylesheet";
      css.href = goc + "assets/hoc-bai.css" + (me && me.src.indexOf("?") > 0 ? me.src.slice(me.src.indexOf("?")) : "");
      document.head.appendChild(css);
    }
    window.mhaiOnNhanh(hopTC, "trang-chu");
  }
})();
