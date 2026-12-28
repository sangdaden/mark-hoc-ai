// Trang bài viết: nút YouTube và ngày theo lịch ra mắt + trình phát YouTube kiểu "lite" + nút "Chép prompt" + chia sẻ bài
(function () {
  var EN = document.documentElement.lang === "en";
  var THANG = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  // Gốc trang web lấy từ đường dẫn của chính file này (bài tiếng Anh nằm sâu hơn một cấp: en/bai/)
  var me = document.currentScript;
  var goc = me ? me.src.replace(/bai-viet\.js.*$/, "") : "../";
  // Hôm nay theo giờ Việt Nam; ?hom-nay=YYYY-MM-DD để thử
  var q = new URLSearchParams(location.search).get("hom-nay");
  var homNay = /^\d{4}-\d{2}-\d{2}$/.test(q || "") ? q
    : new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

  // Video chưa tới ngày: nút thành link kênh, kèm ghi chú "Video ra mắt dd/mm"
  fetch(goc + "data/lich-ra-mat.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (lich) {
    document.querySelectorAll("a.btn-yt[data-so]").forEach(function (a) {
      var d = lich[a.dataset.so] || a.dataset.ngay;  // tập phụ (5.1...) ghi ngày ra mắt ngay trên nút
      if (!d || d <= homNay) return;
      // Bài học đã có video trên YouTube (không công khai, C1 audit 10/12/2026) dù chưa tới lịch đăng mạng xã hội: giữ nút xem video
      if (d === "sap" && /youtube\.com\/(shorts|watch)/.test(a.href)) return;
      a.href = a.dataset.kenh;
      a.textContent = EN ? "Follow on YouTube" : "Theo dõi kênh YouTube";
      var note = a.nextElementSibling;
      if (!note || !note.classList.contains("soon-note")) {
        note = document.createElement("span");
        note.className = "soon-note";
        a.after(note);
      }
      note.textContent = !/^\d{4}-/.test(d) ? (EN ? "Video coming soon" : "Video sắp ra mắt") : EN ? "Video out " + THANG[+d.slice(5, 7) - 1] + " " + (+d.slice(8, 10)) : "Video ra mắt " + d.slice(8, 10) + "/" + d.slice(5, 7);
    });
    // Ngày trên đầu bài: chưa tới ngày thì ghi "Ra mắt" thay cho "Lên kênh"
    // Video chưa có lịch đăng ("sap" trong lich-ra-mat.json, Sang chọn 24/11/2026): bỏ ngày cũ, ghi "Sắp ra mắt"
    var soBai = (location.pathname.match(/\/bai\/0*(\d+)-[^/]*$/) || [])[1], sap = !!soBai && lich[soBai] === "sap";
    // Đã qua ngày ra mắt mà bài chưa gắn mã video: bỏ dòng "Video này sắp ra mắt" vì đầu bài đang ghi "Lên kênh dd/mm"
    if (soBai && lich[soBai] && lich[soBai] <= homNay) document.querySelectorAll(".soon-note").forEach(function (el) { el.remove(); });
    document.querySelectorAll("time.ngay-dang").forEach(function (el) {
      if (sap) el.textContent = document.querySelector(".yt-lite") ? (EN ? "Lesson video" : "Có video bài học") : EN ? "Coming soon" : "Sắp ra mắt";
      else if (el.getAttribute("datetime") > homNay) el.textContent = el.textContent.replace(EN ? "Published" : "Lên kênh", EN ? "Coming" : "Ra mắt");
    });
  }).catch(function () {});

  // Trình phát YouTube (video đã đăng, data/youtube-id.json): bấm ảnh bìa mới tải iframe youtube-nocookie.
  // Không tự phát khi mở trang: YouTube chỉ tính lượt xem khi người xem tự bấm phát.
  // Không chạy được JS thì nút phát vẫn là link mở YouTube.
  document.querySelectorAll(".yt-lite[data-yt]").forEach(function (fig) {
    var nut = fig.querySelector(".yt-play");
    if (!nut) return;
    nut.addEventListener("click", function (e) {
      e.preventDefault();
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(fig.dataset.yt) + "?autoplay=1&rel=0&playsinline=1";
      f.title = fig.dataset.tieuDe || "YouTube";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      fig.appendChild(f);
      nut.remove();
      if (window.mhaiDo) window.mhaiDo("phat-video", { yt: fig.dataset.yt });
      f.focus();
    });
  });

  // Dải "Bài 5/16 của loạt" (scripts/bai_trong_loat.py): tô vàng vạch của bài đã xem. Nhớ bài đang đọc và bài kế ở "mhai-hoc-do"
  // để nút ở trang chủ (trang-chu.js) và trang Học (app.js) đưa người quay lại vào đúng chỗ đang dở.
  (function () {
    var TD = window.mhaiTD, daXem = TD ? TD.daXem() : [];
    document.querySelectorAll(".tl-vach [data-v]").forEach(function (v) { if (daXem.indexOf(+v.dataset.v) >= 0) v.classList.add("xong"); });
    var m = location.pathname.match(/\/bai\/((\d+)-[^\/]+\.html)$/), h1 = document.querySelector("h1"), cua = document.querySelector("a.cua-sau"), het = document.querySelector("article.post .try, .post-end");
    if (!m || !h1) return;
    var ghi = function (o) { try { localStorage.setItem("mhai-hoc-do", JSON.stringify(Object.assign({ en: EN }, o))); } catch (e) {} };
    // Mở ra rồi đóng ngay thì không tính là đang học dở
    var hen = setTimeout(function () { ghi({ so: m[2], tep: m[1], ten: h1.textContent.trim(), nua: 1 }); }, 6000);
    var ke = cua && (cua.getAttribute("href") || "").match(/((\d+)-[^\/]+\.html)$/), tenKe = cua && cua.querySelector("b");
    if (!ke || !tenKe || !het || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (e, o) {
      if (!e.some(function (x) { return x.isIntersecting; })) return;
      o.disconnect(); clearTimeout(hen);
      ghi({ so: ke[2], tep: ke[1], ten: tenKe.textContent.replace(/^#[\d.]+\s*·\s*/, "").trim() });
    }).observe(het);
  })();

  // Vạch đọc mảnh trên mép màn hình: đầy khi tới hết phần chữ của bài (không tính ô thử ngay, câu kiểm, trò chơi phía dưới)
  (function () {
    var bai = document.querySelector("article.post"), het = document.querySelector("article.post .try, .post-end");
    if (!bai || !het) return;
    var v = document.createElement("div"), cho = false;
    v.className = "vach-doc"; v.setAttribute("aria-hidden", "true"); document.body.appendChild(v);
    var ve = function () {
      cho = false;
      var a = bai.getBoundingClientRect().top + scrollY, b = het.getBoundingClientRect().top + scrollY - innerHeight * 0.8;
      var p = b > a ? (scrollY - a + 80) / (b - a + 80) : scrollY >= a ? 1 : 0;
      v.style.transform = "scaleX(" + Math.max(0, Math.min(1, p)).toFixed(3) + ")";
    };
    addEventListener("scroll", function () { if (!cho) { cho = true; requestAnimationFrame(ve); } }, { passive: true });
    ve();
  })();

  // Khối "Xem 60 giây, thử 60 giây" (trang bài có trò chơi): bấm "Chơi ngay ở đây" thì tải trang trò chơi vào iframe (?nhung=1,
  // trang đó tự ẩn đầu/chân trang) và mở rộng tràn chiều ngang web; iframe cao theo nội dung nên không có thanh cuộn thứ hai.
  var kc = document.querySelector(".xem-choi");
  if (kc) {
    var oChoi = kc.querySelector(".xc-choi"), nutDong = kc.querySelector(".xc-dong"), nutLai = kc.querySelector(".xc-lai"), khung = null;
    var muot = matchMedia("(prefers-reduced-motion: no-preference)").matches ? "smooth" : "auto";
    var moChoi = function (e) {
      if (e) e.preventDefault();
      if (!khung) {
        khung = document.createElement("iframe");
        khung.className = "xc-khung";
        khung.title = oChoi.dataset.ten || "";
        khung.src = oChoi.dataset.url + (oChoi.dataset.url.indexOf("?") < 0 ? "?" : "&") + "nhung=1";
        khung.addEventListener("load", function () {
          try {
            var d = khung.contentDocument, m = d.querySelector("main") || d.body;
            var b = d.createElement("base"); b.target = "_top"; d.head.appendChild(b);  // link trong trò chơi mở ở cả trang
            var cao = function () { khung.style.height = Math.ceil(m.getBoundingClientRect().height + 24) + "px"; };
            cao();
            if (window.ResizeObserver) new ResizeObserver(cao).observe(m);
          } catch (x) {}
        });
        nutDong.before(khung);
      }
      khung.hidden = false;
      kc.classList.add("mo");
      nutDong.hidden = false;
      if (nutLai) nutLai.hidden = false;
      kc.scrollIntoView({ behavior: muot, block: "start" });
      if (window.mhaiDo) window.mhaiDo("mo-tro-choi", { tro: oChoi.dataset.url });
    };
    var thuGon = function () {
      kc.classList.remove("mo");
      if (khung) khung.hidden = true;
      nutDong.hidden = true;
      if (nutLai) nutLai.hidden = true;
      kc.scrollIntoView({ behavior: muot, block: "start" });
    };
    kc.querySelector(".xc-mo").addEventListener("click", moChoi);
    document.querySelectorAll("[data-mo-choi]").forEach(function (a) { a.addEventListener("click", moChoi); });
    nutDong.addEventListener("click", thuGon);
    if (nutLai) nutLai.addEventListener("click", thuGon);
  }

  // Chép prompt: clipboard API, không được thì dùng textarea + execCommand
  function chep(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, loi) {
      var t = document.createElement("textarea");
      t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      var xong = false;
      try { xong = document.execCommand("copy"); } catch (e) {}
      t.remove();
      xong ? ok() : loi();
    });
  }
  // Chia sẻ cuối bài: nút chia sẻ của máy (chỉ hiện khi trình duyệt có), nút chép link
  var nutChiaSe = document.querySelector("[data-chia-se]");
  if (nutChiaSe && navigator.share) {
    nutChiaSe.hidden = false;
    nutChiaSe.addEventListener("click", function () {
      navigator.share({ title: nutChiaSe.dataset.tieuDe, url: nutChiaSe.dataset.url }).catch(function () {});
    });
  }
  document.querySelectorAll("[data-chep-link]").forEach(function (b) {
    b.hidden = false;
    var goc = b.innerHTML, hen;
    b.addEventListener("click", function () {
      chep(b.dataset.chepLink).then(function () {
        b.innerHTML = goc.replace(/#i-link/, "#i-check").replace(/<\/svg>[\s\S]*$/, "</svg>") + (EN ? "Link copied" : "Đã chép link");
      }, function () {
        b.textContent = b.dataset.chepLink;
      }).then(function () {
        clearTimeout(hen);
        hen = setTimeout(function () { b.innerHTML = goc; }, 2000);
      });
    });
  });

  document.querySelectorAll("[data-chep]").forEach(function (b) {
    var nguon = document.getElementById(b.dataset.chep);
    if (!nguon) return;
    b.hidden = false;
    var goc = b.innerHTML, hen;
    b.addEventListener("click", function () {
      chep(nguon.textContent.trim()).then(function () {
        b.innerHTML = goc.replace(/#i-copy/, "#i-check").replace(/<\/svg>[\s\S]*$/, "</svg>") + (EN ? "Copied" : "Đã chép");
      }, function () {
        b.textContent = EN ? "Couldn't copy, select the text to copy it" : "Chưa chép được, hãy bôi đen để chép";
      }).then(function () {
        clearTimeout(hen);
        hen = setTimeout(function () { b.innerHTML = goc; }, 2000);
      });
    });
  });

  // Phần học trong bài (hoc-bai.js, data/hoc-bai.json): đoán trước, kiểm nhanh, nói lại, "Đã thử chưa?", Ôn nhanh, Thử 60 giây
  var hb = document.createElement("script");
  hb.src = goc + "hoc-bai.js" + (me && me.src.indexOf("?") > 0 ? me.src.slice(me.src.indexOf("?")) : "");
  document.head.appendChild(hb);
})();

// SG5 (Sang duyệt 10/12): trang hỏi đáp chống lừa đảo, "Câu hỏi khác" trên điện thoại hiện 3 câu và nút xem thêm (CSS chỉ ẩn dưới 760 px)
(function () {
  var EN = document.documentElement.lang === "en", DAU = 3;
  [].slice.call(document.querySelectorAll(".hl-luoi")).forEach(function (ds) {
    var con = [].slice.call(ds.children), du = con.length - DAU;
    if (du < 2) return;
    con.slice(DAU).forEach(function (c) { c.classList.add("hl-an"); });
    ds.classList.add("hl-gon");
    var nut = document.createElement("button");
    nut.type = "button"; nut.className = "hl-them";
    nut.textContent = EN ? "Show " + du + " more questions" : "Xem thêm " + du + " câu hỏi";
    nut.addEventListener("click", function () { ds.classList.remove("hl-gon"); nut.remove(); con[DAU].focus({ preventScroll: true }); });
    ds.parentNode.insertBefore(nut, ds.nextSibling);
  });
})();
