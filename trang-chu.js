// Trang chủ "Tòa nhà của Mark" (index.html, en/index.html). Chạy sớm trong <head> để link cũ sang đúng trang ngay:
// danh sách video và 7 vùng dời sang hoc.html ngày 27/12/2026, nên /#id-series, /#video, /?q=... từ bài học, mạng xã hội, Google vẫn mở đúng chỗ.
(function () {
  const O_NHA = /^#?(bat-dau|hoc-tiep|cua-ban|ban-la-ai|lam-thu|tra-cuu|bang-tin|sach|gioi-thieu|lien-he)?$/;
  const chuyen = () => { if (!O_NHA.test(location.hash)) location.replace("hoc.html" + location.search + location.hash); };
  if (/[?&]q=/.test(location.search)) { location.replace("hoc.html" + location.search + (location.hash || "#video")); return; }
  chuyen();
  addEventListener("hashchange", chuyen);
  // UX vòng 2: nút lớn ở sân thượng đưa người mới vào thẳng bài đầu tiên; người đang học dở thì đi tiếp đúng chỗ
  addEventListener("DOMContentLoaded", () => {
    const nut = document.getElementById("nut-hoc"), EN = document.documentElement.lang === "en";
    const doc = k => { try { const a = JSON.parse(localStorage.getItem(k) || "null"); return Array.isArray(a) ? a.map(Number) : []; } catch (e) { return []; } };
    if (!nut) return;
    const xong = doc("mhai-lo-trinh"), con = [1, 2, 3, 4, 5, 6, 7].find(n => xong.indexOf(n) < 0);
    if (xong.length && con) { nut.href = "lo-trinh-7-ngay.html#ngay-" + con; nut.textContent = (EN ? "Continue day " : "Học tiếp ngày ") + con; }
    else if (xong.length || doc("mhai-da-xem").length) { nut.href = "hoc.html"; nut.textContent = EN ? "Pick the next lesson" : "Chọn bài tiếp theo"; }
  });
  // Đếm cửa sổ nào được bấm (DO1), để sau 30 ngày biết tầng nào có người ghé
  addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("[data-tang]");
    if (a && window.mhaiDo) window.mhaiDo("toa-nha", { cua: a.dataset.tang });
  });
})();
