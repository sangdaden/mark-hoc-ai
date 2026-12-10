// Góc thực hành (thuc-hanh.html): dấu "Đã mở" trên từng trò chơi và số trạm đã làm của 3 trang theo nghề, đọc từ tien-do.js.
(function () {
  var TD = window.mhaiTD;
  if (!TD) return;
  var EN = document.documentElement.lang === "en";
  var mo = TD.daMo();
  [].slice.call(document.querySelectorAll(".gth-the[data-mo]")).forEach(function (a) {
    if (mo.indexOf(a.dataset.mo) >= 0) { a.classList.add("is-mo"); a.querySelector(".gth-da").hidden = false; }
  });
  [].slice.call(document.querySelectorAll(".gth-nghe[data-trang]")).forEach(function (a) {
    var tong = +a.dataset.tong, xong = Math.min(tong, Object.keys(TD.tramCua(a.dataset.trang)).length);
    if (!xong) return;
    a.querySelector(".gth-thanh i").style.width = (xong / tong * 100) + "%";
    a.querySelector(".gth-so").textContent = EN ? xong + "/" + tong + " stations done" : "Đã làm " + xong + "/" + tong + " trạm";
    a.classList.toggle("is-xong", xong >= tong);
  });
})();

// SG1 (Sang duyệt 10/12): trên điện thoại mỗi nhóm hiện 2 trò đầu (một hàng 2 cột; Sang chọn 3, đổi thành 2 vì 3 trò để lẻ một hàng, vẫn còn 9,3 màn), nút "Xem thêm N trò" mở phần còn lại. Máy tính vẫn hiện đủ (CSS chỉ ẩn dưới 760 px).
(function () {
  var EN = document.documentElement.lang === "en", DAU = 2;
  [].slice.call(document.querySelectorAll(".gth-luoi, .gth-nghe-ds")).forEach(function (ds) {
    var con = [].slice.call(ds.children), du = con.length - DAU;
    if (du < 2) return;
    con.slice(DAU).forEach(function (c) { c.classList.add("gth-an"); });
    ds.classList.add("gth-gon");
    var nut = document.createElement("button");
    nut.type = "button"; nut.className = "gth-them";
    nut.setAttribute("aria-expanded", "false");
    nut.textContent = EN ? "Show " + du + " more" : "Xem thêm " + du + (ds.classList.contains("gth-nghe-ds") ? " nghề" : " trò");
    nut.addEventListener("click", function () {
      ds.classList.remove("gth-gon"); nut.remove();
      var dau = ds.querySelector(".gth-an a, a.gth-an"); if (dau) dau.focus({ preventScroll: true });
    });
    ds.parentNode.insertBefore(nut, ds.nextSibling);
  });
})();
