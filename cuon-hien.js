// Cuộn tới đâu hiện tới đó: các khối nằm dưới màn hình lúc mở trang sẽ mờ dần lên khi cuộn tới (khối đã thấy sẵn thì giữ nguyên).
// Video do app.js vẽ sau cũng được theo dõi. Người xem bật "giảm chuyển động" hoặc trình duyệt cũ thì mọi thứ hiện bình thường.
(function () {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const main = document.querySelector("main");
  if (!main) return;
  // Chỉ làm hiện các khối "trong cùng": khối nào còn chứa khối khác trong danh sách thì để các khối con tự hiện lần lượt
  const SEL = "main section > *, main > aside, main > figure, main .series-grid > *, main .today-list > *, main .nav-cards > *";
  const daXet = new WeakSet();
  const io = new IntersectionObserver(ds => ds.forEach(d => {
    if (!d.isIntersecting) return;
    d.target.classList.add("da-hien");
    io.unobserve(d.target);
  }), { rootMargin: "0px 0px -8% 0px" });
  const quet = () => {
    const ds = main.querySelectorAll(SEL), cao = innerHeight;
    let tre = 0, dongTruoc = -1;
    // Ba lượt tách riêng (lọc, đo, đổi lớp): đo xen với đổi lớp bắt trình duyệt tính lại cả trang ở từng khối
    const moi = [...ds].filter(el => {
      if (daXet.has(el)) return false;
      daXet.add(el);
      if (el.querySelector(SEL) || el.hidden) return false;
      // Khung đã chờ hiện mà nay có khối con (app.js vẽ thêm) thì bỏ khung, để các khối con tự hiện
      const cha = el.parentElement.closest(".cho-hien");
      if (cha) { cha.classList.remove("cho-hien"); io.unobserve(cha); }
      return true;
    });
    moi.map(el => [el, el.getBoundingClientRect()]).forEach(([el, r]) => {
      if (r.bottom <= 0 || r.top < cao) return; // đã ở trên hoặc trong màn hình
      // Khối cùng hàng (lưới thẻ) hiện so le một chút cho thấy thứ tự trái sang phải
      tre = Math.round(r.top) === dongTruoc ? Math.min(tre + 70, 280) : 0;
      dongTruoc = Math.round(r.top);
      if (tre) el.style.transitionDelay = tre + "ms";
      el.classList.add("cho-hien");
      io.observe(el);
    });
  };
  document.documentElement.classList.add("cuon-hien");
  quet();
  // Nhảy thẳng xuống dưới (phím End, link tới #mục, kéo thanh cuộn) thì các khối đã lướt qua không bao giờ "giao" màn hình
  // nên trước đây cứ mờ mãi tới khi cuộn ngược lên: khối nào đã lên trên mép dưới màn hình thì hiện luôn (rà soát 19/10/2026)
  let henCuon = 0;
  addEventListener("scroll", () => {
    if (henCuon) return;
    henCuon = requestAnimationFrame(() => {
      henCuon = 0;
      main.querySelectorAll(".cho-hien:not(.da-hien)").forEach(el => {
        if (el.getBoundingClientRect().bottom < 0) { el.style.transitionDelay = ""; el.classList.add("da-hien"); io.unobserve(el); }
      });
    });
  }, { passive: true });
  let hen = 0;
  new MutationObserver(() => { cancelAnimationFrame(hen); hen = requestAnimationFrame(quet); }).observe(main, { childList: true, subtree: true });
})();
