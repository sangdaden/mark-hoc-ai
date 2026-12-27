// "Vừa xem video?": người tới từ mạng xã hội (hoặc link có utm_source / ?v=số) thấy ngay lối vào bài học của video vừa xem.
// Link trong bình luận đầu: markhocai.com/?v=64 mở thẳng bài của video #64. Tách từ app.js ngày 27/12/2026 để trang chủ mới (toa nha) và hoc.html dùng chung.
// Danh sách video (videos.json) chỉ tải khi thật sự có người tới từ mạng xã hội.
(async function () {
  const EN = document.documentElement.lang === "en";
  const goc = EN ? "../" : "";
  const S = EN ? {
    vxTieuDe: "Just watched a Mark video?", vxDan: "Type the number shown on the video to open its 1-minute lesson.", vxO: "Video number",
    vxMo: "Open lesson", vxKhong: n => "Video #" + n + " has no lesson here yet. Try the quick quiz below.", vxMoi: n => "Video #" + n + " is a new channel video, its lesson is not on the site yet.", vxXemKenh: "See it in the new videos list ›",
    vxBai: n => "Lesson for video #" + n, vxDoc: "Read the 1-minute lesson ›", vxQuiz: "Quick quiz (2 min)", vxGame: "Play the AI game", vxDong: "Close",
    vxNho: "Hi, I'm Mark!", vxTikTok: "Just watched Mark on TikTok?", vxAnToan: "Worried about AI scams? Try one in 2 minutes", vxTrang: "Just look around the site ›",
    tro: [["Scam or real?", "Game"], ["The fake-voice call", "Game"], ["Paste or don't paste?", "Game"]]
  } : {
    vxTieuDe: "Vừa xem video của Mark?", vxDan: "Gõ số in trên video để mở bài học 1 phút của video đó.", vxO: "Số video",
    vxMo: "Mở bài", vxKhong: n => "Video #" + n + " chưa có bài trên trang. Thử bài kiểm tra nhanh bên dưới nhé.", vxMoi: n => "Video #" + n + " là video mới trên kênh, bài trên trang chưa làm xong.", vxXemKenh: "Xem trong danh sách video mới ›",
    vxBai: n => "Bài của video #" + n, vxDoc: "Đọc bài 1 phút ›", vxQuiz: "Kiểm tra nhanh (2 phút)", vxGame: "Chơi game học AI", vxDong: "Đóng",
    vxNho: "Chào bạn, mình là Mark!", vxTikTok: "Vừa xem Mark trên TikTok?", vxAnToan: "Đang lo lừa đảo bằng AI? Thử nhận ra trong 2 phút", vxTrang: "Mình chỉ muốn xem trang ›",
    tro: [["Lừa đảo hay thật?", "Trò chơi"], ["Cuộc gọi giả giọng", "Trò chơi"], ["Dán hay không dán?", "Trò chơi"]]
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
  const [videos, kenh, videosEn] = await Promise.all([load("videos"), load("kenh"), EN ? load("en/videos").catch(() => ({})) : {}]);
  const bySo = {};
  videos.forEach(v => { bySo[v.so] = Object.assign({}, v, videosEn[v.so] || {}); });
  const baiLink = v => "bai/" + String(v.so).padStart(2, "0") + "-" + v.slug + ".html";
  if (bySo[vSo]) {
    if (window.mhaiDo) window.mhaiDo("vua-xem-video", { hanh_dong: "link-so", so: String(vSo), nguon: nguon || "khac" });
    location.replace(baiLink(bySo[vSo]) + location.search.replace(/[?&]v=\d+/, "").replace(/^&/, "?"));
    return;
  }
  const AT_TRO = [["lua-dao-hay-that.html", "bit-sai-roi.svg", "lua-dao"], ["cuoc-goi-gia-giong.html", "bit-giai-thich.svg", "cuoc-goi"], ["dan-hay-khong.html", "bit-y-tuong.svg", "dan"]];
  const theTro = (t, i) => '<a class="at-the at-tro at-k-' + t[2] + ' at-nho" href="' + t[0] + '" data-at="' + t[2] + '"><span class="at-anh"><img src="' + goc + "assets/" + t[1] +
    '" alt="" width="72" height="72" loading="lazy" decoding="async"></span><span class="at-chu"><span class="at-nhan">' + ic("gamepad") + S.tro[i][1] + "</span><b>" + S.tro[i][0] + "</b></span></a>";

  // Popup (Sang 19/10: ô gõ số tập nên là popup, không chen trên đầu trang chủ).
  // Mở khi người xem tới từ mạng xã hội hoặc link có utm_source / ?v=số; đóng rồi thì không mở lại trong phiên này.
  let anVx = false;
  try { anVx = sessionStorage.getItem("mhai-an-vua-xem") === "1"; } catch (e) {}
  if (!anVx && !document.querySelector("dialog[open]")) {
    const vx = document.createElement("dialog");
    vx.className = "chao-hop vx-hop";
    vx.setAttribute("aria-labelledby", "vx-ten");
    vx.innerHTML = '<button type="button" class="hop-dong vx-dong" aria-label="' + S.vxDong + '"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>' +
      '<div class="chao-in"><div class="chao-dau"><img src="' + goc + 'assets/mark/thac-mac.webp" alt="" width="96" height="91"><div><p class="eyebrow">' + S.vxNho +
      '</p><h2 id="vx-ten">' + (/tiktok/i.test(nguon) ? S.vxTikTok : S.vxTieuDe) + '</h2><p>' + S.vxDan + '</p></div></div>' +
      '<form class="vx-tim"><label class="sr" for="vx-so">' + S.vxO + '</label><span class="vx-thang" aria-hidden="true">#</span>' +
      '<input id="vx-so" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="64" autocomplete="off"' + (vSo ? ' value="' + vSo + '"' : "") + '>' +
      '<button class="btn btn-yt" type="submit">' + S.vxMo + '</button></form><p class="vx-bao" role="status"></p>' +
      '<p class="ltn-nhom">' + S.vxAnToan + '</p><div class="vx-at">' + AT_TRO.map(theTro).join("") + "</div>" +
      '<p class="vx-them"><a class="btn" href="kiem-tra.html" data-vx="kiem-tra">' + S.vxQuiz + '</a><a class="btn" href="phieu-luu.html" data-vx="game">' + S.vxGame + '</a></p>' +
      '<button type="button" class="chao-kham-pha vx-xem-trang">' + S.vxTrang + "</button></div>";
    document.body.appendChild(vx);
    window.mhaiVxMo = true;
    const bao = vx.querySelector(".vx-bao");
    const an = () => { try { sessionStorage.setItem("mhai-an-vua-xem", "1"); } catch (e) {} };
    const dong = () => { an(); if (vx.open) vx.close(); };
    const moSo = so => {
      if (bySo[so]) {
        if (window.mhaiDo) window.mhaiDo("vua-xem-video", { hanh_dong: "go-so", so: String(so), nguon: nguon || "khac" });
        location.href = baiLink(bySo[so]);
      } else baoKhong(so);
    };
    // L4 (audit 10/12/2026): số lớn hơn mọi bài đang có là video mới của kênh (#400 trở lên): chỉ sang trang Video mới trên kênh (VK1, video-moi.html#v-N) thay vì báo cụt
    const soLon = Math.max(...Object.keys(bySo).map(Number));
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
      if (l && window.mhaiDo) window.mhaiDo("vua-xem-video", { hanh_dong: l.dataset.vx, nguon: nguon || "khac" });
      const l2 = e.target.closest("[data-at]");
      if (l2 && window.mhaiDo) window.mhaiDo("an-toan-so", { the: l2.dataset.at, noi: "popup" });
      if (e.target === vx || e.target.closest(".vx-dong, .vx-xem-trang")) dong();
    });
    vx.addEventListener("cancel", an);
    vx.showModal();
    if (window.mhaiDo) window.mhaiDo("vua-xem-video", { hanh_dong: "mo-popup", nguon: nguon || "khac" });
  }
})().catch(e => console.error("vua-xem", e));
