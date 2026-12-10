// VK1 (Sang duyệt 10/12/2026): trang Video mới trên kênh. ?v=485 trên trang chủ dẫn tới video-moi.html#v-485: tô đậm dòng đó; số chưa có trong danh sách thì báo một dòng.
(function () {
  var EN = document.documentElement.lang === "en", main = document.getElementById("noi-dung");
  function chon() {
    var cu = document.querySelector(".vm-bao"); if (cu) cu.remove();
    [].slice.call(document.querySelectorAll(".vm-dong.is-chon")).forEach(function (d) { d.classList.remove("is-chon"); });
    var m = /^#v-(\d+)$/.exec(location.hash);
    if (!m) return;
    var dong = document.getElementById("v-" + m[1]);
    if (dong) {
      var hop = dong.closest("details"); if (hop) hop.open = true;
      dong.classList.add("is-chon");
      dong.scrollIntoView({ block: "center" });
      return;
    }
    var p = document.createElement("p");
    p.className = "vm-bao"; p.setAttribute("role", "status");
    p.textContent = EN ? "Video #" + m[1] + " is not in this list yet. Here are the newest videos." : "Video #" + m[1] + " chưa có trong danh sách. Dưới đây là các video mới nhất.";
    main.insertBefore(p, main.firstChild);
  }
  chon();
  window.addEventListener("hashchange", chon);
})();
