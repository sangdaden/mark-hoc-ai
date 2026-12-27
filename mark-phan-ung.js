// WM8 (Sang chọn 27/12/2026): Mark phản ứng khi trả lời câu hỏi. Đúng thì vỗ tay, sai thì "từ từ xem lại nào".
// Ảnh động chạy đúng một lần rồi đứng yên. Mỗi file chỉ tải một lần: giữ blob, mỗi lần hiện tạo một địa chỉ mới để ảnh chạy lại từ đầu.
// Người đặt giảm chuyển động thì chỉ thấy ảnh tĩnh.
(function () {
  const goc = document.documentElement.lang === "en" ? "../" : "";
  const tinh = matchMedia("(prefers-reduced-motion: reduce)");
  const kho = {};
  const tai = ten => kho[ten] || (kho[ten] = fetch(goc + "assets/mascot/" + ten + ".webp").then(r => r.ok ? r.blob() : Promise.reject(r.status)));
  // Trả về chuỗi HTML của ảnh tĩnh; gọi mhaiMarkChay(khung) sau khi chèn vào trang để ảnh chạy
  const RONG = { "mark-chien-thang": 114, "mark-dau-dau": 94 }; // rộng khi cao 150 px
  window.mhaiMark = ten => '<img class="mark-pu" data-mark="' + ten + '" src="' + goc + "assets/mascot/" + ten + '-tinh.webp" alt="" width="' + (RONG[ten] || 110) + '" height="150">';
  window.mhaiMarkChay = khung => {
    if (tinh.matches) return;
    khung.querySelectorAll("img[data-mark]").forEach(a => tai(a.dataset.mark).then(b => {
      const u = URL.createObjectURL(b);
      a.onload = () => { a.onload = null; setTimeout(() => URL.revokeObjectURL(u), 6000); };
      a.src = u;
    }).catch(() => {}));
  };
})();
