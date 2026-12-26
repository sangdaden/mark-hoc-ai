/* Phòng thí nghiệm cảm biến 3D (phong-thi-nghiem-cam-bien.html, en/): 4 phần
   1. Mổ xẻ (cam-bien-mo-xe.js): cắt lớp, tách rời, đi theo đường tín hiệu, đố tìm bộ phận trong LiDAR, camera, radar.
   2. Đo bằng ánh sáng, 3. Con phố 4 kiểu trời, 4. Thử thách (cam-bien-canh.js): dùng chung một con phố 3D (cam-bien-pho.js, mô hình ở cam-bien-vat.js),
      chỉ dựng khi mở phần đầu tiên cần tới nó.
   File này lo chuyển phần, vòng vẽ, cỡ khung, luật chấm thử thách và bản không có 3D.
   Dữ liệu và chữ: thẻ <script id="cb-du-lieu"> do scripts/tao_bai_viet.py tạo từ data/cam-bien.json.
   Three.js r160 để sẵn trong assets/vendor/three (giấy phép MIT), không tải gì từ CDN. Không chạy được WebGL thì vẫn dùng được bảng và thử thách. */
import * as THREE from "./assets/vendor/three/three.module.min.js";
import { moXe } from "./cam-bien-mo-xe.js?v=dev";
import { taoCanh } from "./cam-bien-canh.js?v=dev";

const nguon = document.getElementById("cb-du-lieu");
const D = JSON.parse(nguon.textContent);
const N = D.nhan;
const canvas = document.getElementById("cb-canvas");
const san = document.getElementById("cb-san");
const ben = document.getElementById("cb-ben");
const lop = document.getElementById("cb-nhan-3d");
const IT_CHUYEN_DONG = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const THOI_TIET = ["nang", "dem", "mua", "suong"];
const CB = ["camera", "lidar", "radar"];

function el(tag, cls, chu) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (chu != null) e.textContent = chu;
  return e;
}
function nut(chu, cls, fn) {
  const b = el("button", cls, chu);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}
function do_(ten, d) { if (window.mhaiDo) window.mhaiDo(ten, d || {}); }
function linkVideo(v) {
  const a = el("a", "cb-video");
  a.href = v.url;
  a.appendChild(el("span", "cb-video-so", "#" + v.so));
  a.appendChild(el("b", null, v.ten));
  return a;
}

// ---------- WebGL ----------
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
} catch (e) {
  renderer = null;
  document.getElementById("cb-loi").hidden = false;
  canvas.hidden = true;
}

// ---------- bảng mức nhận biết: ds là các cảm biến đang dùng, can là mức cần cho thử thách (bỏ trống thì liệt kê đủ bốn điều) ----------
const mucCao = (ds, k, tt) => ds.reduce((m, c) => Math.max(m, D.muc[c][k][tt]), 0);
function bangMuc(ds, tt, can) {
  const b = el("div", "cbm-bon");
  Object.entries(D.thong_tin).forEach(([k, ten]) => {
    if (can && !can[k]) return;
    const m = mucCao(ds, k, tt), h = el("div", "cbm-hang muc-" + m);
    h.append(el("span", "cbm-hang-ten", ten), el("span", "cbm-muc", N.muc[m]));
    b.appendChild(h);
  });
  return b;
}

// ---------- Thử thách: luật chấm và bảng bên cạnh (cảnh chạy xe ở cam-bien-canh.js) ----------
const TT = { i: 0, chon: [], da: false, gon: 0 };
const THU_TU = ["camera", "lidar", "radar"];
const duDung = (c, ds) => Object.entries(c.can).every(([k, m]) => mucCao(ds, k, c.thoi_tiet) >= m);
function itNhat(c) { // số cảm biến ít nhất mà vẫn đủ
  let nho = 3;
  for (let mask = 1; mask < 8; mask++) { const ds = THU_TU.filter((_, j) => mask & (1 << j)); if (duDung(c, ds)) nho = Math.min(nho, ds.length); }
  return nho;
}
function chamDiem() {
  const c = D.thu_thach[TT.i], du = duDung(c, TT.chon);
  TT.da = true;
  if (du && TT.chon.length === itNhat(c)) TT.gon++;
  do_("cam-bien-thu-thach", { ca: c.id, ket: du ? "du" : "thieu" });
  if (TT.i === D.thu_thach.length - 1) { do_("cam-bien-xong", { gon: String(TT.gon) }); do_("hoc-xong", { loai: "cam-bien" }); }
}
function veThuThach(canh) { // canh: phần 3D đang chạy; không có 3D thì chấm ngay
  const n = D.thu_thach.length, c = D.thu_thach[TT.i], moiCanh = () => (canh ? canh.vao() : veThuThach());
  const chuyen = () => { moiCanh(); const h = ben.querySelector(".cbm-ten"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
  ben.innerHTML = "";
  if (!c) {
    ben.append(el("p", "cbm-diem", TT.gon + "/" + n), el("h2", "cbm-ten", TT.gon === n ? N.gon_het : TT.gon >= 3 ? N.gon_kha : N.gon_thap), el("p", "cbm-chu", N.gon_chu));
    const nv = el("div", "cbm-nav"); nv.append(nut(N.lai, "btn btn-yt", () => { Object.assign(TT, { i: 0, chon: [], da: false, gon: 0 }); chuyen(); }));
    ben.append(nv, linkVideo(D.thu_thach[n - 1].video));
    return;
  }
  const dau = el("p", "cbm-chang", N.thu_thach + " " + (TT.i + 1) + "/" + n), tien = el("div", "cbm-tien"), i = el("i");
  i.style.width = (TT.i + (TT.da ? 1 : 0)) / n * 100 + "%"; tien.appendChild(i); ben.append(dau, tien);
  const nv = el("div", "cbm-nav");
  if (canh && canh.man === "chay") {
    ben.append(el("h2", "cbm-ten cbm-hoi", N.dang_chay), el("p", "cbm-chu", c.de)); nv.append(nut(N.xem_ket, "cbm-phu", () => { canh.t = 99; }));
    ben.appendChild(nv); return;
  }
  if (!TT.da) {
    ben.append(el("h2", "cbm-ten cbm-hoi", c.de), el("p", "cbm-nhan", N.chon_cb));
    const h = el("div", "cbm-ds"), chay = nut(N.cho_xe_chay, "btn btn-yt", () => { if (canh) canh.chay(); else { chamDiem(); veThuThach(); } });
    chay.disabled = !TT.chon.length;
    THU_TU.forEach((cb) => {
      const b = nut(D.cb[cb].ten, "cbm-bp cbm-chon", () => { const on = !TT.chon.includes(cb); TT.chon = on ? THU_TU.filter((x) => x === cb || TT.chon.includes(x)) : TT.chon.filter((x) => x !== cb); b.setAttribute("aria-pressed", on); chay.disabled = !TT.chon.length; });
      b.setAttribute("aria-pressed", TT.chon.includes(cb)); h.appendChild(b);
    });
    nv.append(chay); ben.append(h, nv);
    return;
  }
  const ok = duDung(c, TT.chon), gon = ok && TT.chon.length === itNhat(c);
  const hd = el("h2", "cbm-ten cbm-hoi", ok ? (gon ? N.dung_gon : N.dung_thua) : N.thieu); hd.tabIndex = -1;
  ben.append(hd, el("p", "cbm-loi is-" + (ok ? "dung" : "sai"), ok ? c.xong : N.xe_nho), el("p", "cbm-chu", c.giai));
  ben.append(el("p", "cbm-nhan", N.ban_chon + " " + TT.chon.map((x) => D.cb[x].ten).join(" + ")), bangMuc(TT.chon, c.thoi_tiet, c.can));
  nv.append(nut(TT.i === n - 1 ? N.xem_diem : N.tiep, "btn btn-yt", () => { TT.i++; TT.chon = []; TT.da = false; chuyen(); }));
  if (canh) nv.append(nut(N.xem_lai, "cbm-phu", () => canh.chay()));
  ben.append(nv, linkVideo(c.video));
}

// ---------- chuyển phần ----------
const KHU = {};
let tab = "mo-xe", khu = null;
function dungKhu(k) {
  if (!renderer) return null;
  if (!KHU[k]) {
    if (k === "mo-xe") KHU[k] = moXe({ THREE, D, N, ben, san, lop, canvas, renderer, el, nut, do_, linkVideo, IT_CHUYEN_DONG });
    else Object.assign(KHU, taoCanh({ THREE, D, N, ben, san, canvas, renderer, el, nut, do_, linkVideo, IT_CHUYEN_DONG, TT, veThuThach, chamDiem }));
  }
  return KHU[k];
}
const NET = Math.min(window.devicePixelRatio || 1, 2);
let netPho = NET; // độ nét của con phố, tự giảm trên máy yếu
const datNet = () => { renderer.setPixelRatio(netPho); coGian(); };
function doiTab(k) {
  if (khu) khu.bat(false);
  tab = k; document.getElementById("cb-khu").dataset.phan = k;
  document.querySelectorAll(".cb-tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === k ? "true" : "false"));
  khu = dungKhu(k);
  if (renderer) renderer.setPixelRatio(khu && khu.ve ? netPho : NET);
  coGian(); // cảnh mới dựng cần đúng tỉ lệ khung
  lop.innerHTML = "";
  if (khu) { khu.bat(true); khu.veBen(); } else veKhongCo3D(k);
  do_("cam-bien-tab", { tab: k });
}
let ttPhang = "nang", cbPhang = "lidar"; // lựa chọn của bản không có 3D
function veKhongCo3D(k) {
  ben.innerHTML = "";
  if (k === "mo-xe") {
    ["lidar", "camera", "radar"].forEach((cb) => {
      const c = D.cb[cb], the = el("div", "cb-the"), ul = el("ul", "cb-ds");
      the.append(el("b", null, c.ten), el("p", null, c.mo_ta));
      c.bo_phan.forEach((b) => { const li = el("li"); li.appendChild(el("b", null, b.ten + ": ")); li.appendChild(document.createTextNode(b.chu)); ul.appendChild(li); });
      the.appendChild(ul);
      ben.appendChild(the);
    });
  } else if (k === "do-sang") {
    ["xung", "vong", "may"].forEach((b) => ben.append(el("h2", "cbm-ten cbm-hoi", { xung: N.mot_xung, vong: N.mot_vong, may: N.dam_may }[b]), el("p", "cbm-chu", N["chu_" + b])));
    ben.append(el("p", "cbm-chu", N.cong_thuc), linkVideo(D.cb.lidar.video));
  } else if (k === "con-pho") {
    const hang = (ds, ten, chon, fn) => { const h = el("div", "cbm-ds"); ds.forEach((x) => { const b = nut(ten(x), "cbm-bp cbm-chon", () => { fn(x); veKhongCo3D(k); }); b.setAttribute("aria-pressed", x === chon); h.appendChild(b); }); ben.appendChild(h); };
    hang(THOI_TIET, (x) => D.thoi_tiet[x], ttPhang, (x) => { ttPhang = x; });
    hang(CB.concat("ghep"), (x) => (x === "ghep" ? N.ca_ba : D.cb[x].ten), cbPhang, (x) => { cbPhang = x; });
    ben.append(el("p", "cbm-chu", D.cach_nhin[cbPhang][ttPhang]), bangMuc(cbPhang === "ghep" ? CB : [cbPhang], ttPhang), linkVideo(cbPhang === "ghep" ? D.thu_thach[4].video : D.cb[cbPhang].video));
  } else veThuThach();
}
document.querySelectorAll(".cb-tab").forEach((b) => b.addEventListener("click", () => doiTab(b.dataset.tab)));
document.querySelector(".cb-tabs").addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  const ds = [...document.querySelectorAll(".cb-tab")];
  const i = ds.findIndex((b) => b.dataset.tab === tab);
  const j = (i + (e.key === "ArrowRight" ? 1 : ds.length - 1)) % ds.length;
  ds[j].focus(); doiTab(ds[j].dataset.tab);
});

// vẽ: chỉ khi khung đang hiện trên màn hình và tab trình duyệt đang mở
let hien = true;
if ("IntersectionObserver" in window) new IntersectionObserver((ds) => { hien = ds[0].isIntersecting; }).observe(san);
function coGian() {
  if (!renderer) return;
  const w = san.clientWidth, h = san.clientHeight;
  renderer.setSize(w, h, false);
  Object.values(KHU).forEach((k) => k.coGian(w, h));
}
doiTab("mo-xe");
if (renderer) {
  new ResizeObserver(coGian).observe(san);
  const dong = new THREE.Clock();
  let khungDem = 0, tongGiay = 0;
  renderer.setAnimationLoop(() => {
    const giay = dong.getDelta(), dt = Math.min(giay, 0.05);
    if (!hien || document.hidden || !khu) { khungDem = tongGiay = 0; return; }
    // con phố nặng hơn mô hình rời: máy nào vẽ dưới 28 hình mỗi giây thì giảm độ nét một nấc cho mượt
    if (khu.ve && giay < 0.5) { khungDem++; tongGiay += giay; if (khungDem === 45) { if (tongGiay / 45 > 1 / 28 && netPho > 1) { netPho = Math.max(1, netPho * 0.75); datNet(); } khungDem = tongGiay = 0; } }
    khu.update(dt);
    if (khu.ve) khu.ve(); else renderer.render(khu.scene, khu.camera);
  });
  // đổi nền sáng / tối của trang thì đổi nền phần mổ xẻ
  new MutationObserver(() => { if (KHU["mo-xe"]) KHU["mo-xe"].doiNen(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}
coGian();
window.__cb = { D, KHU, TT, doiTab };
