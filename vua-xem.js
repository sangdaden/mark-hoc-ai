// "Vừa xem video?": người tới từ mạng xã hội (hoặc link có utm_source / ?v=số) thấy ngay lối vào bài học của video vừa xem.
// Link trong bình luận đầu: markhocai.com/?v=64 mở thẳng bài của video #64. Tách từ app.js ngày 27/12/2026 để trang chủ mới (toa nha) và hoc.html dùng chung.
// Danh sách video (videos.json) chỉ tải khi có số video cần tra. Bài làm từ video mới (#400 trở lên) không có trong đó mà nằm ở vua-xem.json.
// 28/12/2026 (số liệu Umami 14/10–28/12): popup mở 340 lần, chỉ 16 lần có người gõ số. Nay mở đầu bằng 3 bài mới nhất có ảnh để bấm
// (3 bài đầu của data/vua-xem.json, scripts/tao_video_moi.py ghi), ô gõ số xuống dưới, ba thẻ trò chơi gom thành một hàng nút.
(async function () {
  const EN = document.documentElement.lang === "en";
  const goc = EN ? "../" : "";
  const S = EN ? {
    vxTieuDe: "Just watched a Mark video?", vxDan: "Tap one to read its short lesson.", vxSoDan: "Watched another one? Type the number shown on the video:", vxO: "Video number",
    vxMo: "Open lesson", vxKhong: n => "Video #" + n + " has no lesson here yet. Try the quick quiz below.", vxMoi: n => "Video #" + n + " is a new channel video, its lesson is not on the site yet.", vxXemKenh: "See it in the new videos list ›",
    vxBai: n => "Lesson for video #" + n, vxDoc: "Read the 1-minute lesson ›", vxQuiz: "Quick quiz (2 min)", vxGame: "Play the AI game", vxDong: "Close",
    vxNho: "Hi, I'm Mark!", vxTikTok: "Just watched Mark on TikTok?", vxLua: "Scam or real?", vxTrang: "Just look around the site ›", vxMang: "Could not load the video list. Check your connection and try again."
  } : {
    vxTieuDe: "Vừa xem video của Mark?", vxDan: "Bấm vào video để đọc bài học ngắn của nó.", vxSoDan: "Bạn xem video khác? Gõ số in trên video:", vxO: "Số video",
    vxMo: "Mở bài", vxKhong: n => "Video #" + n + " chưa có bài trên trang. Thử bài kiểm tra nhanh bên dưới nhé.", vxMoi: n => "Video #" + n + " là video mới trên kênh, bài trên trang chưa làm xong.", vxXemKenh: "Xem trong danh sách video mới ›",
    vxBai: n => "Bài của video #" + n, vxDoc: "Đọc bài 1 phút ›", vxQuiz: "Kiểm tra nhanh (2 phút)", vxGame: "Chơi game học AI", vxDong: "Đóng",
    vxNho: "Chào bạn, mình là Mark!", vxTikTok: "Vừa xem Mark trên TikTok?", vxLua: "Lừa đảo hay thật?", vxTrang: "Mình chỉ muốn xem trang ›", vxMang: "Chưa tải được danh sách video. Bạn kiểm tra mạng rồi bấm lại nhé."
  };
  const thamSo = new URLSearchParams(location.search);
  const vSo = parseInt(thamSo.get("v"), 10);
  const tuMxh = /(^|\.)(facebook|fb|tiktok|instagram|youtube|threads|messenger|zalo)\.(com|net|me|gg)$/i;
  let refHost = "";
  try { refHost = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
  const nguon = thamSo.get("utm_source") || (tuMxh.test(refHost) ? refHost.replace(/^(www|m|l|lm)\./, "").split(".")[0] : "");
  if (!nguon && !vSo) return;
  const ic = n => '<svg class="ic" aria-hidden="true"><use href="' + goc + 'assets/icons.svg#i-' + n + '"/></svg>';
  const esc = s => (s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const load = ten => fetch(goc + "data/" + ten + ".json", { cache: "no-cache" }).then(r => r.json());
  let bySo = null, kenh = {}, soLon = 0, henMoi = null;
  const taiMoi = () => henMoi || (henMoi = load("vua-xem").then(d => d[EN ? "en" : "vi"] || []).catch(() => { henMoi = null; return []; }));
  const taiVideo = async () => {
    if (bySo) return bySo;
    const [videos, k, videosEn, moi] = await Promise.all([load("videos"), load("kenh").catch(() => ({})), EN ? load("en/videos").catch(() => ({})) : {}, taiMoi()]);
    kenh = k; const bang = {};
    videos.forEach(v => { bang[v.so] = Object.assign({}, v, videosEn[v.so] || {}); });
    // Tính trước khi thêm bài từ video mới: #485 chưa có bài thì vẫn phải sang trang Video mới, dù #487 đã có bài
    soLon = Math.max(...Object.keys(bang).map(Number));
    moi.forEach(m => { bang[m.so] = m; });
    return (bySo = bang);
  };
  const baiLink = v => "bai/" + String(v.so).padStart(2, "0") + "-" + v.slug + ".html";
  if (vSo && (await taiVideo())[vSo]) {
    if (window.mhaiDo) window.mhaiDo("vua-xem-video", { hanh_dong: "link-so", so: String(vSo), nguon: nguon || "khac" });
    location.replace(baiLink(bySo[vSo]) + location.search.replace(/[?&]v=\d+/, "").replace(/^&/, "?"));
    return;
  }
  // Popup (Sang 19/10: ô gõ số tập nên là popup, không chen trên đầu trang chủ).
  // Mở khi người xem tới từ mạng xã hội hoặc link có utm_source / ?v=số; đóng rồi thì không mở lại trong phiên này.
  let anVx = false;
  try { anVx = sessionStorage.getItem("mhai-an-vua-xem") === "1"; } catch (e) {}
  if (!anVx && !document.querySelector("dialog[open]")) {
    const moi = (await taiMoi()).filter(m => m.anh).slice(0, 3);
    if (document.querySelector("dialog[open]")) return;
    const theBai = m => '<li><a class="vx-the" href="' + esc(baiLink(m)) + '" data-vx="bam-video" data-so="' + m.so + '"><img src="' + goc + esc(m.anh) + '" alt="" width="480" height="270" decoding="async"><span><small>#' + m.so + "</small><b>" + esc(m.ten) + "</b></span></a></li>";
    const vx = document.createElement("dialog");
    vx.className = "chao-hop vx-hop";
    vx.setAttribute("aria-labelledby", "vx-ten");
    vx.innerHTML = '<button type="button" class="hop-dong vx-dong" aria-label="' + S.vxDong + '"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>' +
      '<div class="chao-in"><div class="chao-dau"><img src="' + goc + 'assets/mark/thac-mac.webp" alt="" width="96" height="91"><div><p class="eyebrow">' + S.vxNho +
      '</p><h2 id="vx-ten" tabindex="-1">' + (/tiktok/i.test(nguon) ? S.vxTikTok : S.vxTieuDe) + '</h2><p>' + (moi.length ? S.vxDan : "") + '</p></div></div>' +
      (moi.length ? '<ul class="vx-ds">' + moi.map(theBai).join("") + "</ul>" : "") +
      '<form class="vx-tim"><label for="vx-so">' + S.vxSoDan + '</label><span class="vx-thang" aria-hidden="true">#</span>' +
      '<input id="vx-so" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="64" autocomplete="off"' + (vSo ? ' value="' + vSo + '"' : "") + '>' +
      '<button class="btn" type="submit">' + S.vxMo + '</button></form><p class="vx-bao" role="status"></p>' +
      '<p class="vx-them"><a class="btn" href="kiem-tra.html" data-vx="kiem-tra">' + S.vxQuiz + '</a><a class="btn" href="lua-dao-hay-that.html" data-vx="lua-dao">' + S.vxLua + '</a><a class="btn" href="phieu-luu.html" data-vx="game">' + S.vxGame + '</a></p>' +
      '<button type="button" class="chao-kham-pha vx-xem-trang">' + S.vxTrang + "</button></div>";
    document.body.appendChild(vx);
    window.mhaiVxMo = true;
    const bao = vx.querySelector(".vx-bao");
    const an = () => { try { sessionStorage.setItem("mhai-an-vua-xem", "1"); } catch (e) {} };
    const dong = () => { an(); if (vx.open) vx.close(); };
    const moSo = async so => {
      try { await taiVideo(); } catch (e) { bao.textContent = S.vxMang; return; }
      if (bySo[so]) {
        an();
        if (window.mhaiDo) window.mhaiDo("vua-xem-video", { hanh_dong: "go-so", so: String(so), nguon: nguon || "khac" });
        location.href = baiLink(bySo[so]);
      } else baoKhong(so);
    };
    // L4 (audit 10/12/2026): số lớn hơn mọi bài đang có là video mới của kênh (#400 trở lên): chỉ sang trang Video mới trên kênh (VK1, video-moi.html#v-N) thay vì báo cụt
    const baoKhong = so => {
      if (so > soLon && kenh.youtube) {
        bao.innerHTML = esc(S.vxMoi(so)) + ' <a href="video-moi.html#v-' + so + '">' + S.vxXemKenh + "</a>";
        if (window.mhaiDo) window.mhaiDo("vua-xem-video", { hanh_dong: "so-moi", so: String(so), nguon: nguon || "khac" });
      } else bao.textContent = S.vxKhong(so);
    };
    if (vSo) baoKhong(vSo);
    vx.querySelector(".vx-tim").addEventListener("submit", e => {
      e.preventDefault();
      const so = parseInt(vx.querySelector("#vx-so").value, 10);
      if (so) moSo(so);
    });
    vx.addEventListener("click", e => {
      const l = e.target.closest("[data-vx]");
      if (l && window.mhaiDo) window.mhaiDo("vua-xem-video", { hanh_dong: l.dataset.vx, so: l.dataset.so || "", nguon: nguon || "khac" });
      if (e.target === vx || e.target.closest(".vx-dong, .vx-xem-trang")) dong();
      else if (e.target.closest("a")) an(); // đã chọn một lối đi: bấm Back về đây thì không hỏi lại
    });
    // Back có thể trả lại nguyên trang cũ đang mở popup (bfcache)
    addEventListener("pageshow", e => { if (e.persisted && vx.open) dong(); });
    vx.addEventListener("cancel", an);
    vx.showModal();
    vx.querySelector("#vx-ten").focus({ preventScroll: true });
    if (window.mhaiDo) window.mhaiDo("vua-xem-video", { hanh_dong: "mo-popup", nguon: nguon || "khac" });
  }
})().catch(e => console.error("vua-xem", e));
