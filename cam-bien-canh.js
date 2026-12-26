/* Ba phần dùng chung con phố 3D (cam-bien-pho.js) của phòng thí nghiệm cảm biến:
   - do-sang: bắn một xung laser, quay một vòng, rồi ra cả đám mây điểm; vật thật đặt ở đúng số mét trên đường.
   - con-pho: thanh kéo chia khung làm hai nửa cùng một góc nhìn, bên trái là mắt người, bên phải là cảm biến; chạm một vật để xem từng cảm biến biết gì.
   - thu-thach: chọn cảm biến rồi cho xe chạy, đủ thì xe xử lý đúng, thiếu thì xe dừng và nhờ người lái.
   Mức nhận biết lấy từ bảng "muc", chữ lấy từ cach_nhin, vat, ngoai_doi trong data/cam-bien.json. */
import { taoPho } from "./cam-bien-pho.js?v=dev";

const CB = ["camera", "lidar", "radar"], THOI_TIET = ["nang", "dem", "mua", "suong"], VAT = ["nguoi", "xe_may", "den", "bien"], TIN = { nguoi: "nguoi", xe_may: "toc_do", den: "den", bien: "bien" };

export function taoCanh(ctx) {
  const { THREE, D, N, ben, san, canvas, renderer, el, nut, do_, linkVideo, bangMuc, IT_CHUYEN_DONG } = ctx;
  const P = taoPho(ctx), { V, DV, S } = P, khuEl = document.getElementById("cb-khu");
  const cam = new THREE.PerspectiveCamera(44, 1, 0.12, 700);
  const kep = (x, a, b) => Math.min(b, Math.max(a, x)), so = (x, n) => x.toLocaleString(document.documentElement.lang === "en" ? "en-US" : "vi-VN", { minimumFractionDigits: n || 0, maximumFractionDigits: n || 0 });
  let W = 1, H = 1, bat = false, phan = null, gat = 0.5, gio = 2, nhip = 1;

  // ---------- góc nhìn: ngồi trong xe, từ trên cao, hoặc bay tới một vật ----------
  const G = { kieu: "xe", th: 0, ph: 0, z: 1, tam: V(0, 0, 0), r: 20, f: 40 };
  let bay = null;
  function tinh() {
    const ch = Math.cos(G.ph), d = V(Math.sin(G.th) * ch, Math.sin(G.ph), Math.cos(G.th) * ch);
    if (G.kieu === "xe") { const x = P.xe.position, p = V(x.x, 1.46, x.z - 0.5); return { p, l: p.clone().add(V(-d.x, d.y, -d.z).multiplyScalar(18)), f: 44 / G.z }; }
    const t = G.vat ? DV[G.vat].tam : G.tam;
    const p = t.clone().addScaledVector(d, G.r / G.z); p.y = Math.max(0.5, p.y); return { p, l: t.clone(), f: G.f };
  }
  function dat_(g, giay) { // đổi góc nhìn, bay mượt từ góc đang có
    const cu = { p: cam.position.clone(), l: (cam.userData.l || V(0, 0, 0)).clone(), f: cam.userData.f || 44 };
    Object.assign(G, { vat: null, f: 40, z: 1 }, g);
    bay = IT_CHUYEN_DONG || !giay ? null : { cu, k: 0, giay };
  }
  function datCam(dt) {
    let s = tinh();
    if (bay) { bay.k = Math.min(1, bay.k + dt / bay.giay); const x = bay.k, e = x * x * (3 - 2 * x), c = bay.cu; s = { p: c.p.clone().lerp(s.p, e), l: c.l.clone().lerp(s.l, e), f: c.f + (s.f - c.f) * e }; if (x >= 1) bay = null; }
    cam.position.copy(s.p); cam.lookAt(s.l); cam.userData.l = s.l; cam.userData.f = s.f; cam.aspect = W / H;
    cam.fov = Math.atan(Math.tan(s.f * Math.PI / 360) * kep(1.3 / cam.aspect, 1, 1.45)) * 360 / Math.PI; // khung hẹp thì mở rộng góc cho đủ bề ngang
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); P.theoCam(cam);
    P.scene.fog.density = S.T.f[1] * (G.kieu === "xe" ? 1 : 0.42); // nhìn từ ngoài vào thì bớt sương để còn thấy xe của mình
  }
  const xoay = (dx, dy) => { if (G.kieu === "xe") { G.th = kep(G.th + dx * 0.6, -1.15, 1.15); G.ph = kep(G.ph + dy * 0.6, -0.35, 0.5); } else { G.th -= dx; G.ph = kep(G.ph + dy, 0.04, 1.35); } };
  const phong = (k) => { G.z = kep(G.z / k, 0.6, G.kieu === "xe" ? 4 : 2.6); };

  // ---------- nút trên khung ----------
  const cc = el("div", "cbm-cc"); cc.hidden = true; san.appendChild(cc);
  const nhom = (cls, ten) => { const d = el("div", cls); d.setAttribute("role", "group"); d.setAttribute("aria-label", ten); return d; };
  const hinh = (d) => { const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.appendChild(p); return s; };
  const phai = el("div", "cbm-phai");
  const nn = (kh, ten, fn, cls) => { const b = nut(kh, "cbm-o" + (cls || ""), fn); b.setAttribute("aria-label", ten); b.title = ten; phai.appendChild(b); return b; };
  nn("+", N.phong_to, () => phong(0.8), " cbm-chi-rong"); nn("−", N.thu_nho, () => phong(1.25), " cbm-chi-rong");
  nn("", N.ve_dau, () => phan.gocDau(0.9)).appendChild(hinh("M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"));
  const nTo = nn("", N.toan_man, () => toanMan(!khuEl.classList.contains("cbm-full")));
  function toanMan(b, im) {
    khuEl.classList.toggle("cbm-full", b); document.documentElement.classList.toggle("cbm-khoa", b);
    nTo.replaceChildren(hinh(b ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"));
    const t = b ? N.thoat_toan_man : N.toan_man; nTo.setAttribute("aria-label", t); nTo.title = t;
    if (b && !im) do_("cam-bien-toan-man", { cb: phan.ten });
  }
  const nGoc = nut("", "cbm-goc", () => { const xe = G.kieu !== "xe"; phan.gocXe = xe; phan.gocDau(1.3); veGoc(); });
  function veGoc() { nGoc.textContent = phan.gocXe ? N.tu_tren : N.trong_xe; }
  const thanhGat = el("div", "cbm-gat"), num = el("div", "cbm-gat-num"); num.appendChild(hinh("M9 7l-5 5 5 5M15 7l5 5-5 5")); thanhGat.append(el("span", "cbm-gat-ten is-trai", N.mat), num, el("span", "cbm-gat-ten is-phai"));
  num.tabIndex = 0; num.setAttribute("role", "slider"); num.setAttribute("aria-label", N.keo_gat); num.setAttribute("aria-valuemin", 0); num.setAttribute("aria-valuemax", 100); num.setAttribute("aria-valuenow", 50);
  let gatDi = null;
  const datGat = (x) => { gat = kep(x, 0.02, 0.98); gatDi = null; };
  num.addEventListener("pointerdown", (e) => { num.setPointerCapture(e.pointerId); e.preventDefault(); num.focus({ preventScroll: true }); });
  num.addEventListener("pointermove", (e) => { if (num.hasPointerCapture(e.pointerId)) { const r = san.getBoundingClientRect(); datGat((e.clientX - r.left) / r.width); } });
  num.addEventListener("keydown", (e) => { const d = { ArrowLeft: -0.05, ArrowRight: 0.05, Home: -1, End: 1 }[e.key]; if (d) { datGat(gat + d); e.preventDefault(); } });
  const ruong = el("div", "cbm-ruong"); // chứa thanh nút riêng của từng phần
  const lopThe = el("div", "cbm-lop-the");
  cc.append(lopThe, thanhGat, ruong, nGoc, phai);
  toanMan(false, true);

  // ---------- nhãn và khung nhận ra vật ----------
  const NH = {};
  VAT.forEach((k) => { const b = nut("", "cbm-the cbm-the-nut", () => { if (phan && phan.chonVat) phan.chonVat(k); }), kh = el("i", "cbm-khung"); b.hidden = kh.hidden = true; lopThe.append(kh, b); NH[k] = { b, kh, chu: "" }; });
  const muc = (ds, k) => ds.reduce((m, c) => Math.max(m, D.muc[c][TIN[k]][S.tt === "muatoi" ? "mua" : S.tt]), 0);
  const met = (k) => Math.max(1, DV[k].tam.distanceTo(P.gocLd));
  function chuNhan(k, ds) { // cảm biến đang bật nói gì về vật k
    const m = muc(ds, k), co = (c) => ds.includes(c), t = S.tt === "muatoi" ? "mua" : S.tt, kc = so(met(k)) + " m", v = Math.round(Math.abs(P.xm.userData.v || 0) * 3.6);
    if (k === "nguoi") return m === 0 ? null : m === 2 ? N.nguoi + (co("lidar") && D.muc.lidar.nguoi[t] === 2 ? " " + kc : "") : co("camera") || co("lidar") ? N.nguoi + "?" : N.co_vat + " " + kc;
    if (k === "xe_may") return m === 0 ? null : m === 2 ? (ds.length > 1 && t !== "suong" ? N.xe_may + " " : "") + v + " " + N.kmh : co("lidar") ? N.xe_may + " " + kc : N.xe_may;
    if (k === "den") return m === 2 ? N["den_" + S.denMau] : m === 1 ? N["den_" + S.denMau] + "?" : t !== "suong" && co("lidar") ? N.khong_mau : null;
    return m === 2 ? N.bien_40 : m === 1 ? "40?" : t !== "suong" && co("lidar") ? N.khong_chu : null;
  }
  const hopGoc = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z])));
  function hopMan(k) { // khung bao của vật trên màn hình
    const d = DV[k], v = V(0, 0, 0); let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
    for (const [x, y, z] of hopGoc) { v.set(d.tam.x + x * d.s.x / 2, d.tam.y + y * d.s.y / 2, d.tam.z + z * d.s.z / 2).project(cam); if (v.z > 1) return null; const X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H; a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); e = Math.max(e, Y); }
    return { x: a, y: b, w: c - a, h: e - b };
  }
  function veNhan(ds, trai, o) { // ds: cảm biến đang bật; trai: mép trái của nửa cảm biến
    const daDat = [];
    ["den", "xe_may", "bien", "nguoi"].forEach((k) => { // người đi qua đi lại nên xếp sau, tránh ba nhãn kia
      const n = NH[k], co = DV[k].o.visible && (k !== "den" || S.canh === "pho") && !(o && o.chi && !o.chi.includes(k)), h = co && ds.length ? hopMan(k) : null, chu = h ? chuNhan(k, ds) : null, m = ds.length ? muc(ds, k) : 0;
      P.khung[k].visible = !!chu && m > 0 && !(ds.length === 1 && ds[0] !== "lidar");
      const cx = h ? h.x + h.w / 2 : 0, trong = chu && cx > trai + 4 && cx < W + 10 && h.y < H - 30 && h.y + h.h > 0;
      n.kh.hidden = !(trong && ds.length === 1 && ds[0] === "camera" && m > 0);
      if (!n.kh.hidden) { n.kh.className = "cbm-khung" + (m === 1 ? " is-ngo" : ""); n.kh.style.cssText = `transform:translate(${h.x - 4}px,${h.y - 4}px);width:${h.w + 8}px;height:${h.h + 8}px;border-color:#${DV[k].mau.toString(16).padStart(6, "0")}`; }
      n.b.hidden = !trong; if (!trong) return;
      if (n.chu !== chu) { n.chu = chu; n.b.textContent = chu; n.b.setAttribute("aria-label", D.vat[k].ten + ": " + chu); n.r = n.b.offsetWidth; }
      n.b.classList.toggle("is-mo", m === 0);
      const dt = W < 600, ben_ = dt && G.kieu !== "vat" && k !== "nguoi"; // điện thoại: vật nhỏ và sát nhau nên nhãn đứng cạnh vật (đèn, xe máy bên trái, biển bên phải), không chồng lên trên
      const x = Math.min(W - n.r - 6, Math.max(ben_ ? (k === "bien" ? h.x + h.w + 8 : h.x - n.r - 8) : cx - n.r / 2, trai + 6));
      const y0 = dt && ruong.querySelector(".cbm-ba") && (x < 150 || x + n.r > W - 104) ? 112 : 58, g = kep(ben_ ? h.y + h.h / 2 - 14 : h.y - 36, y0, H - 90); // tránh hàng nút thứ hai
      const y = [0, -34, 34, -68, 68, 102, 136].map((d) => g + d).find((t) => t >= y0 && t <= H - 90 && !daDat.some((d) => Math.abs(d.x + d.r / 2 - x - n.r / 2) < (d.r + n.r) / 2 + 4 && Math.abs(d.y - t) < 32)) ?? g;
      daDat.push({ x, y, r: n.r }); n.b.style.transform = `translate(${x}px,${y}px)`;
    });
    P.khung.oto.visible = ds.includes("lidar") && S.tt !== "suong" && S.canh === "pho";
  }
  const anNhan = () => { VAT.forEach((k) => { NH[k].b.hidden = NH[k].kh.hidden = true; }); Object.values(P.khung).forEach((k) => { k.visible = false; }); };

  // ---------- nhịp của con phố: đèn, người qua đường, xe máy ----------
  const CHU_KY = 16, VX = 4.17;
  function chayPho() {
    const v = Math.floor(gio / CHU_KY), t = gio % CHU_KY;
    if (t < 11) P.datDen("do", Math.ceil(11 - t)); else if (t < 14.8) P.datDen("xanh", Math.ceil(14.8 - t)); else P.datDen("vang", Math.ceil(16 - t));
    const u = kep((t - 0.5) / 10, 0, 1), huong = v % 2 ? -1 : 1, di = u > 0 && u < 1;
    P.nguoi.position.set(huong * (-6.2 + u * 12.4), Math.abs(-6.2 + u * 12.4) > 6 ? 0.16 : 0, 8.3); P.nguoi.rotation.y = huong > 0 ? -Math.PI / 2 : Math.PI / 2; P.nguoi.buoc(gio * 6.2, di ? 1 : 0.08);
    P.xm.position.set(4.4, 0, 2 - VX * (t < 9 ? t : t - CHU_KY)); P.xm.userData.v = VX; P.xm.lan(0.07 * nhip);
  }
  function batDauPho(tt, canh, tat) {
    P.datTroi(tt, canh, tat); P.nguoi.visible = P.xm.visible = P.bien.visible = P.xe.visible = true; P.xanh.position.set(-3, 0, -13.4); P.xanh.rotation.y = Math.PI; P.xe.position.set(2.6, 0, 19); P.bien.position.set(6.6, 0.1, -9.5);
    P.nguoi.rotation.set(0, 0, 0); P.xm.rotation.set(0, 0, 0); tiaLa.visible = xung.visible = thuoc.visible = false; P.uL.che.value = 0; P.uL.hien.value = 10; P.uL.mo.value = 1; P.quetLai();
  }

  // ==================== Con phố 4 kiểu trời ====================
  const conPho = (() => {
    const A = { ten: "con-pho", tt: "nang", nhin: "lidar", vat: null, gocXe: true, daMo: false };
    const tren = nhom("cbm-ba", N.chon_cam_bien), duoi = nhom("cbm-duoi cbm-troi", N.chon_troi), nC = {}, nT = {};
    [["camera", D.cb.camera.ten], ["lidar", D.cb.lidar.ten], ["radar", D.cb.radar.ten], ["ghep", N.ca_ba]].forEach(([k, t]) => { nC[k] = nut(t, "cbm-ba-nut", () => { A.nhin = k; A.doi(); do_("cam-bien-nhin", { cb: k }); }); tren.appendChild(nC[k]); });
    THOI_TIET.forEach((k) => { nT[k] = nut(D.thoi_tiet[k], "cbm-cach-nut", () => { A.tt = k; P.datTroi(k); P.quetLai(); A.doi(); do_("cam-bien-thoi-tiet", { tt: k }); }); duoi.appendChild(nT[k]); });
    const ds = () => (A.nhin === "ghep" ? CB : [A.nhin]);
    A.gocDau = (g) => { if (A.vat) return A.bayVat(g); dat_(A.gocXe ? { kieu: "xe", th: 0.06, ph: 0.0 } : { kieu: "tren", tam: V(1, 0.6, 9.5), r: 27, th: -0.24, ph: 0.4 }, g); };
    A.bayVat = (g) => { const k = A.vat, d = { nguoi: [5.2, 0.45, 0.16], xe_may: [6.4, 0.5, 0.22], den: [7.5, -0.35, -0.12], bien: [4.6, -0.45, -0.05] }[k]; dat_({ kieu: "vat", vat: k, r: d[0], th: d[1], ph: Math.max(0.04, d[2]), f: 38 }, g); };
    A.chonVat = (k) => { A.vat = k; A.bayVat(1.4); A.veBen(true); do_("cam-bien-xem-vat", { vat: k }); };
    A.boVat = () => { A.vat = null; A.gocDau(1.2); A.veBen(true); };
    A.doi = () => {
      Object.entries(nC).forEach(([k, b]) => b.setAttribute("aria-pressed", k === A.nhin)); Object.entries(nT).forEach(([k, b]) => b.setAttribute("aria-pressed", k === A.tt));
      thanhGat.lastChild.textContent = A.nhin === "ghep" ? N.ca_ba : D.cb[A.nhin].ten; num.setAttribute("aria-label", N.keo_gat); A.veBen();
    };
    A.veBen = (cuon) => {
      const t = A.tt; ben.innerHTML = "";
      if (A.vat) {
        const x = D.vat[A.vat], i = VAT.indexOf(A.vat);
        const d = el("div", "cbm-chang"); d.append(D.thoi_tiet[t], nut(N.ca_pho, "cbm-lien", A.boVat)); ben.appendChild(d);
        const h = el("h2", "cbm-ten", x.ten); h.tabIndex = -1; ben.appendChild(h);
        const l = el("div", "cbm-ba-mat");
        CB.forEach((c) => { const m = D.muc[c][TIN[A.vat]][t], r = el("div", "cbm-mot-mat muc-" + m + (ds().includes(c) ? " is-dang" : "")); const q = el("p", "cbm-mat-ten"); q.append(el("b", null, D.cb[c].ten), el("span", "cbm-muc", N.muc[m])); r.append(q, el("p", null, x.the[c][m])); l.appendChild(r); });
        ben.appendChild(l);
        const dl = el("dl", "cbm-so"); dl.append(el("dt", null, N.so_that), el("dd", null, x.that)); ben.appendChild(dl);
        const nv = el("div", "cbm-nav"); nv.append(nut(N.vat_tiep, "btn btn-yt", () => A.chonVat(VAT[(i + 1) % 4])), nut(N.ca_pho, "cbm-phu", A.boVat)); ben.appendChild(nv);
        if (cuon) { veDauBang(); h.focus({ preventScroll: true }); }
        return;
      }
      const ten = A.nhin === "ghep" ? N.ca_ba : D.cb[A.nhin].ten;
      ben.appendChild(el("h2", "cbm-ten", ten + " " + N.khi[t])); ben.appendChild(el("p", "cbm-chu", D.cach_nhin[A.nhin][t]));
      ben.appendChild(el("p", "cbm-nhan", N.bon_dieu));
      const b = el("div", "cbm-bon");
      VAT.forEach((k) => { const m = muc(ds(), k), r = nut("", "cbm-hang muc-" + m, () => A.chonVat(k)); r.append(el("span", "cbm-hang-ten", D.thong_tin[TIN[k]]), el("span", "cbm-muc", N.muc[m])); b.appendChild(r); });
      ben.appendChild(b);
      const dl = el("dl", "cbm-so"); dl.append(el("dt", null, N.so_that), el("dd", null, D.ngoai_doi[A.nhin])); ben.appendChild(dl);
      ben.appendChild(linkVideo(A.nhin === "ghep" ? D.thu_thach[4].video : D.cb[A.nhin].video));
      if (cuon) veDauBang();
    };
    A.vao = () => { batDauPho(A.tt); ruong.replaceChildren(tren, duoi); thanhGat.hidden = nGoc.hidden = false; A.gocDau(0); A.doi(); veGoc(); if (!A.daMo) { A.daMo = true; if (!IT_CHUYEN_DONG) { gat = 0.97; gatDi = 0.42; } } };
    A.update = (dt) => { nhip += ((A.vat ? 0.12 : 1) - nhip) * Math.min(1, dt * 3); if (!IT_CHUYEN_DONG) gio += dt * nhip; chayPho(); P.buoc(dt, { lidar: A.nhin === "lidar" || A.nhin === "ghep", radar: A.nhin === "radar" || A.nhin === "ghep" }); };
    A.ve = () => { veNhan(ds(), gat * W); const x = Math.round(gat * W), o = { xe: G.kieu !== "vat" }; P.nhinBang(cam, "mat", 0, x, o); P.nhinBang(cam, A.nhin, x, W, o); };
    return A;
  })();

  // ==================== Đo bằng ánh sáng ====================
  // vạch mét trên đường, tia quét, xung sáng
  const thuoc = new THREE.Group(), X_XE = 2.6, Z_XE = 40; P.scene.add(thuoc);
  { const matSo = [], g0 = new THREE.PlaneGeometry(2.6, 1.3).rotateX(-Math.PI / 2);
    for (let m = 10; m <= 100; m += 10) {
      const t = P.A.anh(256, 128, (c) => { c.fillStyle = "#fff"; c.font = "800 96px Inter, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(m + " m", 128, 68); });
      const mt = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }); matSo.push(mt);
      const o = new THREE.Mesh(g0, mt), z = Z_XE + 0.2 - m, k = 1 + m / 60; o.scale.set(0.82 * k, 1, k * 2.3); o.position.set(-1.55, 0.05, z); const v = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.1 + m / 500).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff })); v.position.set(3, 0.045, z); thuoc.add(o, v);
    } P.dat(thuoc, P.LOP.canh); }
  const xung = new THREE.Group(), loi = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 1.5, 6, 12).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3b3b, fog: false })), qx = P.mSp(0xff5a4a, 1.5); xung.add(loi, qx); P.dat(xung, P.LOP.canh); P.scene.add(xung);
  const noDom = P.mSp(0xff8a5a, 1), vetTia = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 8).rotateX(Math.PI / 2).translate(0, 0, -0.5), new THREE.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: 0.55, fog: false, depthWrite: false })); vetTia.layers.set(P.LOP.canh); xung.visible = false; P.scene.add(noDom, vetTia);
  const tiaLa = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 60, 8).rotateX(Math.PI / 2).translate(0, 0, -30), new THREE.MeshBasicMaterial({ color: 0xff4b4b, transparent: true, opacity: 0.8, fog: false })); tiaLa.layers.set(P.LOP.lidar); P.scene.add(tiaLa);

  const doSang = (() => {
    const A = { ten: "do-sang", buoc: "xung", vat: "nguoi", d: 30, ban: -1, xong: false, gocXe: false }, CHAM = 1e7; // chiếu chậm 10 triệu lần: 100 ns thành 1 giây
    const NS = "http://www.w3.org/2000/svg";
    const tren = nhom("cbm-ba", N.cac_buoc), duoi = el("div", "cbm-duoi"), nB = {};
    [["xung", N.mot_xung], ["vong", N.mot_vong], ["may", N.dam_may]].forEach(([k, t]) => { nB[k] = nut(t, "cbm-ba-nut", () => A.doiBuoc(k)); tren.appendChild(nB[k]); });
    const oSo = el("output", "cbm-met"), keo = el("input", "cbm-keo"); keo.type = "range"; keo.min = 5; keo.max = 100; keo.value = A.d; keo.setAttribute("aria-label", N.khoang); duoi.append(oSo, keo);
    keo.addEventListener("input", () => { A.d = +keo.value; A.ban = -1; A.xong = false; A.datVat(); A.gocDau(0.35); A.veSo(); });
    const ns = () => A.d * 2 / 0.299792458;
    A.datVat = () => {
      const z = Z_XE + 0.2 - A.d; P.nguoi.visible = A.vat === "nguoi"; P.xm.visible = A.vat === "xe_may"; const oto = A.vat === "oto";
      P.nguoi.position.set(X_XE, 0, z); P.nguoi.rotation.y = Math.PI; P.nguoi.buoc(0, 0); P.xm.position.set(X_XE, 0, z - 0.9); P.xm.rotation.y = 0;
      P.xanh.position.set(oto ? X_XE : -3, 0, oto ? z - 2.2 : -13.4); P.xanh.rotation.y = oto ? 0 : Math.PI; oSo.textContent = A.d + " m"; P.quetLai();
    };
    A.dich = () => V(X_XE, { nguoi: 1.2, xe_may: 1.15, oto: 0.85 }[A.vat], Z_XE + 0.2 - A.d + { nguoi: 0.16, xe_may: 0.15, oto: 0 }[A.vat]);
    A.gocDau = (g) => {
      const x = A.d;
      if (A.buoc === "xung") dat_({ kieu: "tren", tam: V(X_XE, 1.25, Z_XE - 7), r: 12.4, th: -0.15, ph: 0.15, f: 40 - Math.min(12, x * 0.12) }, g);
      else dat_({ kieu: "tren", tam: V(2.2, 0.5, Z_XE - 9.5), r: 25, th: -0.2, ph: 0.4, f: 40 }, g);
    };
    A.doiBuoc = (k) => { A.buoc = k; A.ban = -1; A.xong = false; A.vq = 0; P.datTroi(k === "vong" ? "dem" : "nang"); thanhGat.hidden = k !== "may"; thanhGat.lastChild.textContent = D.cb.lidar.ten; if (k === "may") gat = 0.34; A.gocDau(1.2); A.veBen(true); do_("cam-bien-do-buoc", { buoc: k }); };
    A.banNgay = () => { A.ban = 0; A.xong = false; if (IT_CHUYEN_DONG) { A.ban = -1; A.xong = true; } A.veSo(); do_("cam-bien-ban-laser", { m: String(A.d) }); };
    let hinhSong = null, soNs = null, congThuc = null, loiSong = null;
    const sv = (t, a, cha) => { const e = document.createElementNS(NS, t); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (cha) cha.appendChild(e); return e; };
    A.veSo = () => { // đồng hồ và đường tín hiệu
      if (!soNs) return; const T = ns(), t = A.ban >= 0 ? Math.min(A.ban, T) : A.xong ? T : 0, X = (q) => 14 + q / 700 * 292, cao = (d) => 64 * Math.min(1, Math.max(0.1, 9 / (d + 4)));
      soNs.textContent = so(Math.round(t)); congThuc.textContent = A.xong ? so(Math.round(T)) + " ns × 30 cm ÷ 2 ≈ " + so(A.d) + " m" : A.ban >= 0 ? (A.ban < T / 2 ? N.bay_di : N.bay_ve) : N.bam_ban;
      const dinh = (x, h) => `L${x - 5} 84C${x - 2} 84 ${x - 2} ${84 - h} ${x} ${84 - h}S${x + 2} 84 ${x + 5} 84`, het = X(A.ban >= 0 ? Math.max(8, A.ban) : A.xong ? 700 : 0);
      hinhSong.duong.setAttribute("d", A.ban < 0 && !A.xong ? "M8 84L306 84" : "M8 84" + dinh(X(6), 66) + (t >= T ? dinh(X(T), cao(A.d)) : "") + "L" + Math.max(het, t >= T ? X(T) + 5 : 0) + " 84");
      hinhSong.ra.setAttribute("opacity", A.ban < 0 && !A.xong ? 0 : 1); hinhSong.ve.setAttribute("opacity", t >= T && (A.xong || A.ban >= 0) ? 1 : 0); const xv = kep(X(T), 74, 262); hinhSong.ve.setAttribute("x", xv); hinhSong.ve.setAttribute("y", 78 - cao(A.d) - 4);
    };
    A.veBen = (cuon) => {
      Object.entries(nB).forEach(([k, b]) => b.setAttribute("aria-pressed", k === A.buoc)); ben.innerHTML = ""; soNs = null;
      ben.appendChild(el("h2", "cbm-ten", { xung: N.mot_xung, vong: N.mot_vong, may: N.dam_may }[A.buoc])); ben.appendChild(el("p", "cbm-chu", N["chu_" + A.buoc]));
      const nv = el("div", "cbm-nav");
      if (A.buoc === "xung") {
        nv.append(nut(N.ban, "btn btn-yt", A.banNgay), nut(N.mot_vong, "cbm-phu", () => A.doiBuoc("vong")));
        const bang = el("div", "cbm-song"), dau = el("p", "cbm-dong-ho"); soNs = el("b", null, "0"); dau.append(soNs, " ns"); congThuc = el("span", "cbm-tinh"); dau.appendChild(congThuc);
        const s = sv("svg", { viewBox: "0 0 316 104", role: "img", "aria-label": N.ve_song }); hinhSong = { duong: sv("path", { class: "cbm-song-duong", d: "" }, s) };
        [0, 200, 400, 600].forEach((q) => { const x = 14 + q / 700 * 292; sv("line", { x1: x, x2: x, y1: 84, y2: 89, class: "cbm-song-vach" }, s); sv("text", { x, y: 101, class: "cbm-song-so" }, s).textContent = q + (q === 600 ? " ns" : ""); });
        hinhSong.ra = sv("text", { x: 26, y: 24, class: "cbm-song-chu" }, s); hinhSong.ra.textContent = N.ban_ra; hinhSong.ve = sv("text", { class: "cbm-song-chu is-giua" }, s); hinhSong.ve.textContent = N.doi_ve;
        bang.append(dau, s, el("p", "cbm-ghi-nho", N.ghi_song)); ben.appendChild(bang);
      } else nv.append(A.buoc === "vong" ? nut(N.dam_may, "btn btn-yt", () => A.doiBuoc("may")) : nut(N.sang_pho, "btn btn-yt", () => window.__cb.doiTab("con-pho")), nut(N.mot_xung, "cbm-phu", () => A.doiBuoc("xung")));
      ben.appendChild(el("p", "cbm-nhan", N.dat_vat)); const v = nhom("cbm-ds", N.dat_vat);
      [["nguoi", N.nguoi], ["xe_may", N.xe_may], ["oto", N.o_to]].forEach(([k, t]) => { const b = nut(t, "cbm-bp cbm-chon", () => { A.vat = k; A.ban = -1; A.xong = false; A.datVat(); A.veBen(); }); b.setAttribute("aria-pressed", A.vat === k); v.appendChild(b); }); ben.appendChild(v);
      const dl = el("dl", "cbm-so"); dl.append(el("dt", null, N.so_that), el("dd", null, N["that_" + A.buoc])); ben.appendChild(dl);
      ben.append(linkVideo(D.cb.lidar.video), nv); A.veSo(); if (cuon) veDauBang();
    };
    A.vao = () => { batDauPho(A.buoc === "vong" ? "dem" : "nang"); P.xe.position.set(X_XE, 0, Z_XE); P.bien.visible = false; thuoc.visible = true; ruong.replaceChildren(tren, duoi); nGoc.hidden = true; thanhGat.hidden = A.buoc !== "may"; thanhGat.lastChild.textContent = D.cb.lidar.ten; nhip = 0; A.datVat(); A.gocDau(0); A.veBen(); if (!A.daBan) { A.daBan = true; if (!IT_CHUYEN_DONG) A.ban = -900; } };
    A.update = (dt) => {
      if (A.ban < -1) { A.ban += dt * 1000; if (A.ban >= -1) A.ban = 0; } // lần đầu mở: chờ gần 1 giây rồi tự bắn
      P.datDen("xanh", 9); P.scene.updateMatrixWorld();
      const T = ns(), g = V(X_XE, 1.76, Z_XE + 0.2), q = A.dich(), hd = V(0, 0, 0);
      if (A.ban >= 0) { A.ban += dt * 1e9 / CHAM; if (A.ban >= T) { A.ban = -1; A.xong = true; } A.veSo(); }
      const di = A.ban >= 0 && A.buoc === "xung", k = di ? A.ban / T : 0, ve = k > 0.5, s = ve ? 2 - 2 * k : 2 * k;
      xung.visible = di; noDom.visible = di && ve || A.xong && A.buoc === "xung"; vetTia.visible = di || A.xong && A.buoc === "xung";
      if (di) { hd.lerpVectors(g, q, s); xung.position.copy(hd); xung.lookAt(q); const y = ve ? Math.max(0.3, 1 - A.d / 130) : 1; loi.scale.set(ve ? 0.6 : 1, ve ? 0.6 : 1, Math.min(1, A.d / 14) * y); loi.material.color.set(ve ? 0xffa24a : 0xff3b3b); qx.scale.setScalar((ve ? 1.1 : 1.5) * y + hd.distanceTo(cam.position) * 0.018); qx.material.color.set(ve ? 0xffa24a : 0xff5a4a); }
      if (vetTia.visible) { vetTia.position.copy(g); vetTia.lookAt(g.clone().multiplyScalar(2).sub(q)); vetTia.scale.set(1 + A.d / 26, 1 + A.d / 26, g.distanceTo(di && !ve ? hd : q)); vetTia.material.opacity = A.xong ? 0.3 : 0.5; }
      if (noDom.visible) { noDom.position.copy(q); noDom.scale.setScalar((A.xong ? 0.5 : 0.9 + 0.5 * Math.max(0, 1 - (k - 0.5) * 6)) + A.d * 0.012); }
      tiaLa.visible = A.buoc === "vong"; const uL = P.uL;
      if (A.buoc === "vong") { A.vq = IT_CHUYEN_DONG ? 0.999 : (A.vq || 0) + dt / 4.2; const u = Math.min(1, A.vq > 1.35 ? (A.vq = 0) : A.vq), az = -Math.PI + u * 2 * Math.PI, e = Math.atan2(q.y - g.y, A.d) * 180 / Math.PI; let b = 0; for (let h = 0; h < 88; h++) if (Math.abs(-10 + h * 0.17 - e) < Math.abs(-10 + b * 0.17 - e)) b = h; uL.che.value = 1; uL.hangV.value = -10 + b * 0.17; uL.hien.value = u >= 1 ? 10 : az; tiaLa.position.copy(g); tiaLa.rotation.set(-0.02, -az, 0, "YXZ"); tiaLa.visible = u < 1; }
      else { uL.che.value = 0; uL.hien.value = 10; }
      uL.dam.value = A.buoc === "vong" ? 4 : 1;
      P.buoc(dt, { lidar: A.buoc !== "xung" });
    };
    A.ve = () => { anNhan(); const o = { xe: true, lidar: true }; if (A.buoc === "xung") P.nhinBang(cam, "mat", 0, W, o); else if (A.buoc === "vong") P.nhinBang(cam, "phu", 0, W, o); else { const x = Math.round(gat * W); P.nhinBang(cam, "mat", 0, x, o); P.nhinBang(cam, "lidar", x, W, o); } };
    return A;
  })();

  // ==================== Thử thách ====================
  const TT = ctx.TT;
  let toi_ = null; // người mặc áo tối, chỉ dựng khi cần
  const thuThach = (() => {
    const A = { ten: "thu-thach", man: "chon", t: 0, gocXe: false }, duoi = el("div", "cbm-duoi cbm-xe-bao"), tocDo = el("b"), bao = el("span"); duoi.append(tocDo, bao); duoi.setAttribute("role", "status");
    const ca = () => D.thu_thach[TT.i], CANH = {
      "dem-mua-den": { tt: "muatoi", den: "do", z1: 13.6, T: 7, xem: ["den"] }, "suong-phanh": { tt: "suong", canh: "que", theo: true, z1: 0, T: 7, xem: ["xe_may", "nguoi"] },
      "dem-ao-toi": { tt: "dem", tat: true, nguoi: true, z1: 14.6, T: 7, xem: ["nguoi"] }, "nang-bien": { tt: "nang", den: "xanh", bien: true, z1: 0, T: 5.2, xem: ["bien"] }, "suong-ghep": { tt: "suong", den: "do", truoc: true, z1: 18.4, T: 7, xem: ["den", "xe_may"] },
    };
    const du = (ds) => Object.entries(ca().can).every(([k, m]) => ds.reduce((x, c) => Math.max(x, D.muc[c][k][ca().thoi_tiet]), 0) >= m);
    A.gocDau = (g) => dat_({ kieu: "tren", tam: V(2.5, 1.0, 0), r: 16.5, th: -0.17, ph: 0.27, f: 42 }, g);
    function xep(t) { // đặt xe, xe máy, người ở giây thứ t của lượt chạy; trả về tốc độ xe
      const c = CANH[ca().id], ok = A.man === "chon" || du(TT.chon), z0 = 52; let z = z0, v = 0;
      P.xm.visible = !!(c.theo || c.truoc); P.nguoi.visible = ca().id === "suong-phanh" || !!c.nguoi; P.bien.visible = !!c.bien;
      if (c.theo) { P.xm.position.set(3, 0, 27 - VX * t); P.xm.userData.v = VX; P.nguoi.position.set(5.5, 0, 16 - 1.2 * t); P.nguoi.rotation.y = 0; P.nguoi.buoc(t * 6, 1); }
      else if (c.truoc) { const u = Math.min(1, t / 6); P.xm.position.set(3, 0, 12.2 + 17 * (1 - u) * (1 - u)); P.xm.userData.v = 34 / 6 * (1 - u); }
      if (c.nguoi) { const x = kep(-3.6 + t * 1.15, -9, 7.2); P.nguoi.position.set(x, 0, 8.3); P.nguoi.rotation.y = -Math.PI / 2; P.nguoi.buoc(t * 6.2, 1); }
      if (c.bien) P.bien.position.set(6.75, 0.1, 20);
      if (!ok) { const z1 = 35, T = 3.4, u = Math.min(1, t / T); z = z1 + (z0 - z1) * (1 - u) * (1 - u); v = 2 * (z0 - z1) / T * (1 - u); }
      else if (c.theo) { const T = 4; z = t < T ? z0 - 11 * t + (11 - VX) * t * t / (2 * T) : z0 - (11 + VX) / 2 * T - VX * (t - T); v = t < T ? 11 - (11 - VX) * t / T : VX; }
      else if (c.bien) { const a = 16.7, b = 11.1, T = 2.6; z = t < T ? z0 - a * t + (a - b) * t * t / (2 * T) : z0 - (a + b) / 2 * T - b * (t - T); v = t < T ? a - (a - b) * t / T : b; }
      else { const T = 6.4, u = Math.min(1, t / T); z = c.z1 + (z0 - c.z1) * (1 - u) * (1 - u); v = 2 * (z0 - c.z1) / T * (1 - u); }
      P.xe.position.set(3, 0, z); G.tam.set(2.5, 1.0, z - 6.5); return A.man === "chon" ? 0 : v;
    }
    A.dung = () => { const c = CANH[ca().id]; if (!c) return; batDauPho(c.tt, c.canh, c.tat); if (c.den) P.datDen(c.den, c.den === "do" ? 24 : 18); P.xanh.position.z = -13.4; A.t = 0; xep(0); P.scene.updateMatrixWorld(); };
    A.vao = () => { ruong.replaceChildren(duoi); thanhGat.hidden = nGoc.hidden = true; if (TT.i >= D.thu_thach.length) { batDauPho("nang"); xepKet(); } else { A.man = TT.da ? "xong" : "chon"; A.dung(); if (TT.da) A.t = 9; } A.gocDau(0); A.veBen(); };
    const xepKet = () => { P.xe.position.set(2.6, 0, 19); G.tam.set(1.6, 1, 12); };
    A.chay = () => { A.man = "chay"; A.t = 0; A.dung(); if (IT_CHUYEN_DONG) A.t = 9; A.veBen(true); };
    A.xong = () => { A.man = "xong"; if (!TT.da) ctx.chamDiem(); A.veBen(true); };
    A.veBen = (cuon) => { ctx.veThuThach(A); if (cuon) veDauBang(); };
    A.update = (dt) => {
      if (TT.i >= D.thu_thach.length) { gio += dt; chayPho(); xepKet(); duoi.hidden = true; P.buoc(dt, {}); return; }
      const c = CANH[ca().id], ok = du(TT.chon); if (A.man === "chay") { A.t += dt; if (A.t >= c.T) A.xong(); }
      const v = xep(Math.min(A.t, c.T)), dang = A.man !== "chon"; P.xe.lan(A.man === "chay" ? v * dt : 0);
      const sg = dang && !ok && A.t > 1.2 && Math.floor((A.t + tg) * 2.6) % 2 === 0; tg += dt; P.xe.den.nhay.emissiveIntensity = sg ? 3 : 0.25; nhayQ.forEach((q) => { q.visible = sg; }); P.xe.den.hau.emissiveIntensity = dang && A.t > 0.8 ? 2.6 : 0.5;
      duoi.hidden = !dang; if (dang) { const s = Math.round((A.man === "xong" && !c.theo && !c.bien ? 0 : v) * 3.6) + " km/h"; if (tocDo.textContent !== s) tocDo.textContent = s; const q = !ok ? (A.t < 1.2 ? N.dang_nhin : N.chua_chac) : A.t < 1 ? N.dang_nhin : ca().xong; if (bao.textContent !== q) bao.textContent = q; }
      P.buoc(dt, { lidar: dang && TT.chon.includes("lidar"), radar: dang && TT.chon.includes("radar") });
    };
    let tg = 0; const nhayQ = [-1, 1].map((d) => { const s = P.mSp(0xffa21a, 1.3); s.position.set(d * 0.8, 0.72, 2.25); s.visible = false; P.xe.add(s); return s; });
    A.ve = () => {
      const dang = A.man !== "chon" && TT.i < D.thu_thach.length; if (!dang) anNhan(); else veNhan(TT.chon, 0, { chi: CANH[ca().id].xem });
      P.khung.oto.visible = false; P.uL.mo.value = 0.8;
      P.nhinBang(cam, dang ? "phu" : "mat", 0, W, { xe: true, lidar: dang && TT.chon.includes("lidar"), radar: dang && TT.chon.includes("radar") });
    };
    return A;
  })();

  // ---------- cuộn bảng về đầu khi đổi nội dung (điện thoại) ----------
  function veDauBang() {
    ben.scrollTop = 0; if (!bat || document.documentElement.classList.contains("cbm-khoa") || innerWidth > 860) return;
    const t = khuEl.getBoundingClientRect().top - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dau-ghim")) || 0);
    if (t < -4) window.scrollBy({ top: t, behavior: IT_CHUYEN_DONG ? "auto" : "smooth" });
  }

  // ---------- chuột, chạm, bàn phím ----------
  const tay = new Map(); let xuong = null, chum = 0;
  const trungVat = (e) => { if (!phan.chonVat || TT.dangKhoa) return null; const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let g = null, m = e.pointerType === "mouse" ? 14 : 30; VAT.forEach((k) => { const h = DV[k].o.visible && hopMan(k); if (!h) return; const d = Math.hypot(Math.max(h.x - x, 0, x - h.x - h.w), Math.max(h.y - y, 0, y - h.y - h.h)); if (d < m) { m = d; g = k; } }); return g; };
  canvas.addEventListener("pointerdown", (e) => { if (!bat) return; canvas.setPointerCapture(e.pointerId); tay.set(e.pointerId, [e.clientX, e.clientY]); if (tay.size === 1) xuong = { x: e.clientX, y: e.clientY, xa: false }; else if (xuong) xuong.xa = true; });
  canvas.addEventListener("pointermove", (e) => {
    if (!bat) return; const c = tay.get(e.pointerId);
    if (!c) { if (e.pointerType === "mouse") canvas.style.cursor = trungVat(e) ? "pointer" : ""; return; }
    tay.set(e.pointerId, [e.clientX, e.clientY]);
    if (tay.size === 1) { if (Math.hypot(e.clientX - xuong.x, e.clientY - xuong.y) > (e.pointerType === "mouse" ? 5 : 10)) xuong.xa = true; if (xuong.xa) xoay((e.clientX - c[0]) * 0.006, (e.clientY - c[1]) * 0.006); }
    else if (tay.size === 2) { const [a, b] = [...tay.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (chum && d) phong(chum / d); chum = d; }
  });
  const nha = (e) => { if (!tay.delete(e.pointerId)) return; chum = 0; if (tay.size) return; if (bat && e.type === "pointerup" && xuong && !xuong.xa) { const k = trungVat(e); if (k) phan.chonVat(k); } xuong = null; };
  canvas.addEventListener("pointerup", nha); canvas.addEventListener("pointercancel", nha);
  canvas.addEventListener("wheel", (e) => { if (!bat) return; e.preventDefault(); phong(Math.exp(kep(e.deltaY * (e.deltaMode ? 30 : 1), -200, 200) * 0.0014)); }, { passive: false });
  canvas.addEventListener("keydown", (e) => {
    if (!bat) return;
    const f = { ArrowLeft: () => xoay(0.12, 0), ArrowRight: () => xoay(-0.12, 0), ArrowUp: () => xoay(0, 0.1), ArrowDown: () => xoay(0, -0.1), "+": () => phong(0.85), "=": () => phong(0.85), "-": () => phong(1.18), "0": () => phan.gocDau(0.9), "[": () => datGat(gat - 0.1), "]": () => datGat(gat + 0.1) }[e.key];
    if (f) { f(); e.preventDefault(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key !== "Escape" || !bat) return; if (khuEl.classList.contains("cbm-full")) toanMan(false); else if (phan.vat && phan.boVat) phan.boVat(); });

  // ---------- giao cho cam-bien.js ----------
  function khu(A) {
    return {
      camera: cam, tuLai: true, thu: { A, G, P, NH, hopMan, datGat, gat: () => gat, xongBay: () => { if (bay) bay.k = 0.9999; }, tua: (t) => { gio = t; } },
      veBen: () => {},
      bat(b) {
        bat = b; cc.hidden = !b; tay.clear(); xuong = null; canvas.style.cursor = "";
        ben.setAttribute("aria-live", b ? "off" : "polite");
        if (b) { phan = A; P.vao(); A.vao(); } else { anNhan(); toanMan(false); tiaLa.visible = xung.visible = noDom.visible = vetTia.visible = thuoc.visible = false; P.uL.dam.value = 1; nhip = 1; bay = null; }
      },
      coGian(w, h) { W = w; H = h; P.coGian(w, h); },
      update(dt) {
        if (gatDi != null) { gat += (gatDi - gat) * Math.min(1, dt * 1.7); if (Math.abs(gat - gatDi) < 0.004) gatDi = null; }
        A.update(dt); datCam(dt);
        if (!thanhGat.hidden) { thanhGat.style.transform = `translateX(${gat * W}px)`; num.setAttribute("aria-valuenow", Math.round(gat * 100)); thanhGat.classList.toggle("is-sat-trai", gat < 0.24); thanhGat.classList.toggle("is-sat-phai", gat > 0.8); }
      },
      ve() { P.bong(); A.ve(); },
    };
  }
  return { "do-sang": khu(doSang), "con-pho": khu(conPho), "thu-thach": khu(thuThach) };
}
