/* Phòng thí nghiệm cảm biến, phần 1 "Mổ xẻ cảm biến" (cam-bien.js gọi vào).
   Ba mô hình LiDAR, camera, radar dựng bằng khối có bề dày thật, xem theo ba cách:
   - Cắt lớp: thanh kéo mở vỏ ra, mặt cắt sơn vàng như mô hình dạy nghề.
   - Tách rời: thanh kéo đẩy từng bộ phận ra xa nhau.
   - Đi theo tín hiệu: camera bay tới từng bộ phận theo đúng đường ánh sáng / sóng radio đi.
   Kèm trò "Tìm bộ phận": đọc việc làm, chạm đúng bộ phận trong mô hình.
   Trục nhìn ra ngoài của cả ba cảm biến là +x (bên phải), vật cần đo đứng ở bên phải.
   Chữ lấy từ data/cam-bien.json (bo_phan, nhãn). */

const VANG_CAT = 0xfacc15;
const DI = 0xef4444, VE = 0x2563eb; // tín hiệu bắn đi: đỏ, dội về: xanh

export function moXe(ctx) {
  const { THREE, D, N, ben, san, lop, canvas, renderer, el, nut, do_, linkVideo, IT_CHUYEN_DONG } = ctx;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const kep = (v, a, b) => Math.min(b, Math.max(a, v));
  const noi = (a, b, t) => a + (b - a) * t;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);

  // ---------- ánh sáng, nền, bàn đặt ----------
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb6c8e0, 1.15));
  const nang = new THREE.DirectionalLight(0xffffff, 2.1); nang.position.set(-4, 9, 8); scene.add(nang);
  const hat = new THREE.DirectionalLight(0xbfe3ff, 0.9); hat.position.set(8, 3, -4); scene.add(hat);
  { // môi trường phản chiếu tự dựng (vài tấm sáng) để kim loại và kính có độ bóng
    const s = new THREE.Scene(), tam = (w, h, x, y, z, c) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    s.background = new THREE.Color(0x8fa9c8);
    tam(10, 5, 0, 9, 3, 0xffffff); tam(5, 9, -9, 2, 4, 0xffffff); tam(4, 8, 9, 1, 2, 0xdff1ff); tam(14, 6, 0, -8, 0, 0x5b6f8c);
    const p = new THREE.PMREMGenerator(renderer);
    scene.environment = p.fromScene(s, 0.04).texture;
    p.dispose();
  }
  const mauMo = { value: new THREE.Color() }; // màu mà các bộ phận không chọn nhạt về
  function datNen() {
    const goc = document.documentElement.dataset.theme;
    const toi = goc ? goc === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const c = document.createElement("canvas"); c.width = 4; c.height = 256;
    const g = c.getContext("2d"), d = g.createLinearGradient(0, 0, 0, 256);
    (toi ? [[0, "#0b1b33"], [0.7, "#14305a"], [1, "#1d3b63"]] : [[0, "#a9dcff"], [0.62, "#e4f4ff"], [1, "#fff1bf"]]).forEach(([k, m]) => d.addColorStop(k, m));
    g.fillStyle = d; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    if (scene.background && scene.background.dispose) scene.background.dispose();
    scene.background = t;
    mauMo.value.set(toi ? 0x24456f : 0xd3e9f8).convertLinearToSRGB(); // trộn sau bước đổi sang sRGB
  }
  datNen();
  {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), d = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    d.addColorStop(0, "rgba(15,40,80,.42)"); d.addColorStop(0.55, "rgba(15,40,80,.16)"); d.addColorStop(1, "rgba(15,40,80,0)");
    g.fillStyle = d; g.fillRect(0, 0, 128, 128);
    const bong = (x, w, s) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, s), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, -0.01, 0); scene.add(m);
    };
    bong(0, 9.5, 8); bong(5.3, 3, 3);
  }

  // ---------- hình khối ----------
  function gop(ds) { // gộp nhiều hình thành một (vị trí, pháp tuyến)
    const p = [], n = [], ix = [];
    ds.forEach((g) => {
      const b = p.length / 3, P = g.attributes.position, Q = g.attributes.normal;
      for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(Q.getX(i), Q.getY(i), Q.getZ(i)); }
      if (g.index) for (let i = 0; i < g.index.count; i++) ix.push(b + g.index.getX(i));
      else for (let i = 0; i < P.count; i++) ix.push(b + i);
      g.dispose();
    });
    const r = new THREE.BufferGeometry();
    r.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    r.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    r.setIndex(ix);
    return r;
  }
  // khối tròn xoay kín: vòng điểm (bán kính, cao) đi ngược chiều kim đồng hồ, cạnh gập sắc
  const tien = (ds, dau) => gop(ds.map((a, i) => {
    const b = ds[(i + 1) % ds.length];
    return a[0] === 0 && b[0] === 0 ? null : new THREE.LatheGeometry([new THREE.Vector2(...a), new THREE.Vector2(...b)], dau || 72);
  }).filter(Boolean));
  const ongTron = (R, r, y0, y1) => tien([[R, y0], [R, y1], [r, y1], [r, y0]]);
  const nam = (g) => g.rotateZ(-Math.PI / 2); // trục đứng thành trục +x
  const dat = (g, x, y, z) => g.translate(x, y, z);
  const hop = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x || 0, y || 0, z || 0);
  function hinhBo(w, h, r) { // chữ nhật bo góc
    const s = new THREE.Shape(), a = w / 2, b = h / 2;
    s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
    s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    return s;
  }
  // tấm bo góc nằm trong mặt phẳng y-z, dày từ x0 tới x1; lo: khoét (chữ nhật bo góc hoặc bán kính)
  function tam(x0, x1, rong, cao, r, lo, y, z) {
    const s = hinhBo(rong, cao, r);
    if (typeof lo === "number") { const h = new THREE.Path(); h.absarc(0, 0, lo, 0, Math.PI * 2, true); s.holes.push(h); }
    else if (lo) s.holes.push(new THREE.Path(hinhBo(...lo).getPoints(8).reverse()));
    const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false, curveSegments: 24 });
    return g.rotateY(Math.PI / 2).translate(x0, y || 0, z || 0);
  }

  // ---------- vật liệu: mỗi bộ phận có độ mờ riêng ----------
  function ganMo(m, mo) {
    m.onBeforeCompile = (s) => {
      s.uniforms.uMo = mo; s.uniforms.uMauMo = mauMo;
      s.fragmentShader = "uniform float uMo; uniform vec3 uMauMo;\n" +
        s.fragmentShader.replace("#include <fog_fragment>", "#include <fog_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uMauMo, uMo);");
    };
    return m;
  }

  const MO_HINH = {};
  function taoMoHinh(id) {
    const m = { id, nhom: new THREE.Group(), bp: {}, ds: [], quay: null, cat: [], tia: [], hien: 0 };
    m.nhom.visible = false; scene.add(m.nhom);
    MO_HINH[id] = m;
    /* bp: khai báo một bộ phận. tach: hướng đẩy ra khi tách rời; neo: điểm gắn nhãn; nhin: góc camera khi ghé */
    m.them = (k, o) => {
      const g = new THREE.Group(); (o.cha || m.nhom).add(g);
      const b = { id: k, g, mo: { value: 0 }, muonMo: 0, sang: [], tach: o.tach, neo: o.neo, nhin: o.nhin, luoi: [] };
      m.bp[k] = b; m.ds.push(b);
      return b;
    };
    return m;
  }
  /* khoi: thêm một khối vào bộ phận. o.cat: mặt cắt đang dùng (khối kín thì mặt trong sơn vàng khi bị cắt); o.vien: nét mực ở cạnh */
  function khoi(b, geo, mau, o) {
    o = o || {};
    const cp = o.cat ? [o.cat] : null;
    const mat = ganMo(new THREE.MeshStandardMaterial({ color: mau, roughness: o.nham ?? 0.55, metalness: o.kim ?? 0.05, envMapIntensity: 0.9, clippingPlanes: cp, alphaToCoverage: !!cp, transparent: !!o.trong, opacity: o.trong || 1, emissive: o.sang ? mau : 0x000000, emissiveIntensity: o.sang || 0, map: o.map || null }), b.mo);
    const m = new THREE.Mesh(geo, mat);
    m.userData = { bp: b.id, cat: o.cat || null };
    b.g.add(m); b.luoi.push(m); b.sang.push({ mat, goc: mat.emissive.clone(), muc: mat.emissiveIntensity });
    if (o.cat) {
      const t = new THREE.Mesh(geo, ganMo(new THREE.MeshBasicMaterial({ color: o.mauCat ?? VANG_CAT, side: THREE.BackSide, clippingPlanes: cp, alphaToCoverage: true }), b.mo));
      t.userData = { phu: true, bp: b.id, cat: o.cat }; // chạm vào mặt cắt cũng là chạm bộ phận
      b.g.add(t);
    }
    if (o.vien !== false) {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), ganMo(new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: o.vien ?? 0.55, clippingPlanes: cp }), b.mo));
      l.userData = { phu: true };
      b.g.add(l);
    }
    return m;
  }
  function matCat(m, dong, mo) { // mặt cắt z = hằng số: bỏ phần z lớn hơn; dong -> mo theo thanh kéo
    const p = new THREE.Plane(V(0, 0, -1), dong);
    m.cat.push({ p, dong, mo });
    return p;
  }
  // mặt bo mạch: đường đồng vẽ sẵn trên canvas
  function anhMach(nen, dong, hat) {
    const c = document.createElement("canvas"); c.width = c.height = 512;
    const g = c.getContext("2d"); g.fillStyle = nen; g.fillRect(0, 0, 512, 512);
    let s = hat; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.strokeStyle = dong; g.lineCap = "round"; g.lineJoin = "round";
    for (let i = 0; i < 46; i++) {
      let x = Math.round(r() * 32) * 16, y = Math.round(r() * 32) * 16;
      g.lineWidth = r() < 0.2 ? 6 : 3; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { const d = Math.floor(r() * 8) * Math.PI / 4, l = 30 + r() * 90; x += Math.cos(d) * l; y += Math.sin(d) * l; g.lineTo(x, y); }
      g.stroke(); g.fillStyle = dong; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  const XANH_MACH = 0x0f766e, DONG = 0xd08a3a, THEP = 0xb8c4d3, MUC = 0x1e293b;
  function linhKien(ds) { return gop(ds.map((x) => hop(...x))); }

  // ---------- vật cần đo (đứng bên phải) ----------
  const vatMat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {}));
  function themVat(m, ds) { const g = new THREE.Group(); ds.forEach((x) => g.add(x)); m.nhom.add(g); m.vat = g; m.hopVat = ds.map((x) => { x.geometry.computeBoundingBox(); return x.geometry.boundingBox; }); return g; }
  const luoiVat = (geo, c, o) => new THREE.Mesh(geo, vatMat(c, o));

  // ---------- LiDAR ----------
  {
    const m = taoMoHinh("lidar");
    const c = matCat(m, 2.75, -0.02), cK = matCat(m, 0.8, 0.0);
    m.catKinh = cK;
    const q = new THREE.Group(); m.nhom.add(q); m.quay = q;
    const p = m.them("phat", { cha: q, tach: V(-3.1, 1.5, 0), neo: V(-1.2, 4.05, 0.35), nhin: { t: V(-0.75, 3.5, 0), r: 1.7, yaw: 0.25, pitch: 0.02 } });
    khoi(p, hop(1.55, 0.1, 1.0, -1.15, 4.0, 0), XANH_MACH);
    khoi(p, linhKien([[0.3, 0.12, 0.3, -1.6, 4.1, 0.2], [0.5, 0.14, 0.34, -0.9, 4.1, -0.15], [0.16, 0.1, 0.16, -1.25, 4.1, 0.28]]), MUC);
    for (let i = 0; i < 8; i++) {
      khoi(p, dat(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 16), -1.62 + i * 0.12, 3.89, 0), THEP, { kim: 0.8, nham: 0.3, vien: false });
      khoi(p, dat(new THREE.SphereGeometry(0.05, 14, 12), -1.62 + i * 0.12, 3.82, 0), DI, { sang: 1.3, vien: false });
    }
    const g = m.them("guong", { cha: q, tach: V(-2.6, 0.6, 0), neo: V(-1.3, 3.05, 0.45), nhin: { t: V(-0.95, 3.15, 0), r: 1.55, yaw: 0.42, pitch: 0.16 } });
    khoi(g, new THREE.BoxGeometry(1.45, 0.07, 1.05).rotateZ(-Math.PI / 4).translate(-1.23, 3.05, 0), 0xe2efff, { kim: 0.45, nham: 0.08 });
    khoi(g, new THREE.BoxGeometry(1.5, 0.1, 1.12).rotateZ(-Math.PI / 4).translate(-1.3, 2.98, 0), MUC);
    const k = m.them("kinh", { cha: q, tach: V(2.9, 0.4, 0), neo: V(0.66, 3.2, 0), nhin: { t: V(0.9, 2.55, 0), r: 1.9, yaw: 0.3, pitch: 0.06 } });
    [3.05, 1.85].forEach((y) => {
      khoi(k, dat(nam(ongTron(0.66, 0.56, 0.45, 1.4)), 0, y, 0), 0x334155, { cat: cK, kim: 0.5, nham: 0.4 });
      khoi(k, dat(nam(kinhLoi(0.56, 0.1, 0.2, 0.05)), 0.62, y, 0), 0xa5dcff, { cat: cK, mauCat: 0x7cc8f8, nham: 0.05, kim: 0.1, vien: false });
      khoi(k, dat(nam(kinhLoi(0.56, 0.1, 0.05, 0.22)), 1.1, y, 0), 0xa5dcff, { cat: cK, mauCat: 0x7cc8f8, nham: 0.05, kim: 0.1, vien: false });
    });
    const t = m.them("thu", { cha: q, tach: V(-2.8, -1.0, 0), neo: V(-1.05, 1.85, 0.35), nhin: { t: V(-0.6, 1.85, 0), r: 1.5, yaw: 0.55, pitch: 0.08 } });
    khoi(t, hop(0.1, 1.15, 1.0, -1.15, 1.85, 0), XANH_MACH);
    khoi(t, hop(0.05, 0.98, 0.3, -1.08, 1.85, 0), MUC);
    for (let i = 0; i < 8; i++) khoi(t, hop(0.05, 0.08, 0.2, -1.04, 1.43 + i * 0.12, 0), 0x3b82f6, { sang: 0.7, vien: 0.3 });
    khoi(t, linhKien([[0.12, 0.3, 0.3, -1.25, 2.1, 0], [0.12, 0.22, 0.22, -1.25, 1.6, 0.2]]), MUC);
    const b = m.them("mach", { cha: q, tach: V(0, 0.2, -3.2), neo: V(0, 3.5, -1.05), nhin: { t: V(0.1, 2.5, -1), r: 2.2, yaw: -0.3, pitch: 0.16 } });
    khoi(b, hop(3.1, 2.75, 0.1, 0, 2.62, -1.12), XANH_MACH);
    const mb = new THREE.PlaneGeometry(3.06, 2.7).translate(0, 2.62, -1.065);
    khoi(b, mb, 0xffffff, { map: anhMach("#0f766e", "#2fa79b", 7), vien: false, nham: 0.6 });
    khoi(b, linhKien([[0.7, 0.7, 0.14, -0.15, 2.45, -1.0], [0.36, 0.5, 0.12, 0.62, 2.45, -1.0], [0.3, 0.3, 0.12, -0.75, 1.55, -1.0], [0.5, 0.22, 0.12, 0.9, 3.55, -1.0], [0.5, 0.22, 0.12, 0.2, 3.7, -1.0], [0.24, 0.24, 0.12, 0.15, 1.5, -1.0]]), MUC);
    khoi(b, hop(0.42, 0.42, 0.02, -0.15, 2.45, -0.92), THEP, { kim: 0.7, nham: 0.35 });
    // đĩa quay mang cả cụm quang học
    const d = m.them("de", { tach: V(0, -1.4, 0), neo: V(-1.5, 0.55, 1.5), nhin: { t: V(0, 0.9, 0), r: 2.9, yaw: 0.1, pitch: 0.24 } });
    khoi(d, tien([[2.6, 0], [2.6, 0.95], [2.35, 1.05], [2.25, 1.05], [2.25, 0.18], [0, 0.18], [0, 0]]), 0xcbd5e1, { cat: c, kim: 0.55, nham: 0.35 });
    khoi(d, ongTron(1.75, 1.25, 0.2, 0.32), THEP, { kim: 0.8, nham: 0.3 });
    const cuon = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cuon.push(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 18).translate(Math.cos(a) * 1.5, 0.5, Math.sin(a) * 1.5)); }
    khoi(d, gop(cuon), DONG, { kim: 0.7, nham: 0.35, vien: 0.35 });
    khoi(d, new THREE.CylinderGeometry(0.75, 0.75, 0.5, 40).translate(0, 0.45, 0), 0x64748b, { kim: 0.7, nham: 0.3 });
    const dq = new THREE.Group(); q.add(dq); m.diaQuay = dq; // phần quay của động cơ vẽ chung bộ phận "de"
    const dg = d.g; d.g = dq;
    khoi(d, new THREE.CylinderGeometry(2.1, 2.1, 0.12, 72).translate(0, 0.9, 0), 0x94a3b8, { kim: 0.7, nham: 0.3 });
    khoi(d, new THREE.CylinderGeometry(0.2, 0.2, 0.5, 24).translate(0, 0.75, 0), THEP, { kim: 0.9, nham: 0.2 });
    khoi(d, gop([hop(0.12, 3.05, 0.5, 1.75, 2.5, -0.85), hop(0.12, 3.05, 0.5, -1.95, 2.5, -0.45)]), 0x94a3b8, { kim: 0.6, nham: 0.35 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; khoi(d, new THREE.CylinderGeometry(0.09, 0.09, 0.05, 6).translate(Math.cos(a) * 1.75, 0.98, Math.sin(a) * 1.75), MUC, { vien: false }); }
    d.g = dg; d.phu = dq;
    const v = m.them("vo", { tach: V(0, 4.3, 0), neo: V(2.49, 3.5, 0), nhin: { t: V(1.6, 2.7, 0), r: 2.7, yaw: 0.5, pitch: 0.14 } });
    khoi(v, ongTron(2.58, 2.4, 1.05, 4.2), 0x1a1f3a, { cat: c, kim: 0.35, nham: 0.12 });
    khoi(v, tien([[2.6, 4.2], [2.6, 4.5], [2.35, 4.72], [0, 4.72], [0, 4.5], [2.2, 4.5], [2.2, 4.2]]), 0xcbd5e1, { cat: c, kim: 0.55, nham: 0.35 });

    // người đi bộ đang bước về phía LiDAR
    const khuc = (r, x0, y0, x1, y1, z) => { // một khúc tay chân nối hai điểm
      const L = Math.hypot(x1 - x0, y1 - y0);
      return new THREE.CapsuleGeometry(r, L, 6, 18).rotateZ(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2).translate((x0 + x1) / 2, (y0 + y1) / 2, z);
    };
    const giay = (x, y, n, z) => new THREE.CapsuleGeometry(0.13, 0.26, 6, 16).rotateZ(Math.PI / 2 + n).translate(x - 0.1, y, z);
    themVat(m, [
      luoiVat(gop([new THREE.CapsuleGeometry(0.36, 0.95, 8, 28).scale(0.86, 1, 1.08).translate(5.3, 2.45, 0), khuc(0.13, 5.28, 2.92, 5.62, 2.45, -0.42), khuc(0.13, 5.3, 2.92, 5.02, 2.42, 0.42)]), 0x2563eb),
      luoiVat(gop([khuc(0.115, 5.62, 2.45, 5.48, 1.98, -0.42), khuc(0.115, 5.02, 2.42, 4.68, 2.62, 0.42), new THREE.CylinderGeometry(0.13, 0.14, 0.3, 18).translate(5.27, 3.3, 0), new THREE.SphereGeometry(0.4, 32, 26).scale(0.96, 1.06, 0.94).translate(5.22, 3.75, 0), new THREE.SphereGeometry(0.07, 14, 12).translate(4.83, 3.7, 0), new THREE.SphereGeometry(0.1, 14, 12).scale(0.7, 1, 0.5).translate(5.28, 3.72, 0.37)]), 0xf1c27d),
      luoiVat(gop([khuc(0.165, 5.28, 1.82, 5.02, 1.1, 0.19), khuc(0.14, 5.02, 1.1, 4.92, 0.34, 0.19), khuc(0.165, 5.3, 1.82, 5.5, 1.1, -0.19), khuc(0.14, 5.5, 1.1, 5.88, 0.5, -0.19)]), 0x334155),
      luoiVat(gop([giay(4.9, 0.14, 0, 0.19), giay(5.9, 0.36, 0.75, -0.19)]), 0xf8fafc),
      luoiVat(gop([new THREE.SphereGeometry(0.44, 32, 18, 0, 7, 0, 1.5).rotateZ(-0.42).translate(5.26, 3.8, 0), new THREE.SphereGeometry(0.045, 12, 10).translate(4.87, 3.8, 0.14), new THREE.SphereGeometry(0.045, 12, 10).translate(4.87, 3.8, -0.14)]), 0x1e293b),
    ]);
    // đường tia: chang = số thứ tự bộ phận mà tia vừa tới
    [-1, 0, 1].forEach((i) => {
      const e = i * 0.3, yv = 3.05 - e * 1.3, yt = 3.05 - e * 2.3;
      tia(m, DI, [[0, [-1.2 + e, 3.8]], [1, [-1.2 + e, 3.05 - e]], [2, [0.6, 3.05 - e]], [2, [1.25, 3.05 - e]], [3, [2.6, yv]], [3, [4.95, yt]]], i);
      tia(m, VE, [[4, [4.95, yt]], [4, [2.6, 1.85 - e * 0.9]], [4, [1.2, 1.85 - e * 0.9]], [4, [0.6, 1.85 - e * 0.6]], [4, [-1.02, 1.85 + e * 1.1]]], i, true);
    });
    m.thu_tu = ["phat", "guong", "kinh", "vo", "thu", "mach", "de"];
    m.khung = { t: V(1.35, 2.3, 0), r: 3.25, rx: 4.45, yaw: 0.3, pitch: 0.2 };
  }
  // thấu kính tròn xoay: bán kính, nửa bề dày mép, độ phồng mặt trước và mặt sau
  function kinhLoi(R, day, sau, truoc) {
    const ds = [], n = 10;
    for (let i = 0; i <= n; i++) { const r = R * i / n; ds.push([r, -day / 2 - sau * (1 - (r / R) ** 2)]); }
    for (let i = n; i >= 0; i--) { const r = R * i / n; ds.push([r, day / 2 + truoc * (1 - (r / R) ** 2)]); }
    const g = tien(ds, 56);
    return g;
  }

  // ---------- Camera ----------
  {
    const m = taoMoHinh("camera"), Y = 2.05;
    const c = matCat(m, 1.95, -0.02), cK = matCat(m, 1.2, 0.0);
    const k = m.them("kinh", { tach: V(3.0, 0, 0), neo: V(2.1, Y + 0.3, 0), nhin: { t: V(1.9, Y, 0), r: 1.75, yaw: 0.32, pitch: 0.1 } });
    const kinh = (x, R, day, sau, truoc) => khoi(k, dat(nam(kinhLoi(R, day, sau, truoc)), x, Y, 0), 0xa5dcff, { cat: cK, mauCat: 0x7cc8f8, nham: 0.04, kim: 0.1 });
    kinh(2.72, 0.98, 0.12, -0.14, 0.32); kinh(2.12, 0.8, 0.1, 0.16, -0.1); kinh(1.2, 0.72, 0.1, 0.24, 0.12); kinh(0.72, 0.8, 0.12, 0.08, 0.2);
    const kh = m.them("khau", { tach: V(1.55, 1.9, 0), neo: V(1.65, Y + 0.7, 0), nhin: { t: V(1.6, Y, 0), r: 1.15, yaw: 0.75, pitch: 0.14 } });
    khoi(kh, dat(nam(ongTron(0.98, 0.3, -0.05, 0.05)), 1.65, Y, 0), 0x475569, { cat: cK, mauCat: 0x0f172a, kim: 0.7, nham: 0.35 });
    const l = m.them("loc", { tach: V(1.2, -1.75, 0), neo: V(0.13, Y + 0.45, 0), nhin: { t: V(0.15, Y, 0), r: 1.3, yaw: 0.6, pitch: 0.12 } });
    khoi(l, tam(0.08, 0.18, 1.5, 1.5, 0.12, null, Y), 0xf9a8d4, { cat: cK, mauCat: 0xec4899, nham: 0.08, kim: 0.2 });
    const s = m.them("cam", { tach: V(-0.4, 0, 0), neo: V(-0.6, Y + 0.3, 0.6), nhin: { t: V(-0.55, Y, 0.1), r: 1.3, yaw: 0.92, pitch: 0.14 } });
    khoi(s, hop(0.1, 2.5, 2.5, -0.85, Y, 0), XANH_MACH);
    khoi(s, hop(0.14, 1.55, 1.75, -0.73, Y, 0), MUC);
    khoi(s, new THREE.PlaneGeometry(1.45, 1.2).rotateY(Math.PI / 2).translate(-0.655, Y, 0), 0xffffff, { map: anhCamBien(), nham: 0.3, vien: 0.6 });
    khoi(s, linhKien([[0.1, 0.16, 0.3, -0.76, Y + 1.05, 0.5], [0.1, 0.16, 0.3, -0.76, Y + 1.05, -0.5], [0.1, 0.2, 0.2, -0.76, Y - 1.05, 0.7], [0.1, 0.14, 0.4, -0.76, Y - 1.05, 0]]), MUC);
    const a = m.them("chip", { tach: V(-1.9, 0, 0), neo: V(-1.75, Y + 0.45, 0.4), nhin: { t: V(-1.7, Y, 0), r: 1.6, yaw: 0.5, pitch: 0.2 } });
    khoi(a, hop(0.1, 2.5, 2.5, -2.0, Y, 0), XANH_MACH);
    khoi(a, new THREE.PlaneGeometry(2.46, 2.46).rotateY(Math.PI / 2).translate(-1.945, Y, 0), 0xffffff, { map: anhMach("#0f766e", "#2fa79b", 23), vien: false });
    khoi(a, hop(0.18, 1.05, 1.05, -1.86, Y, 0), MUC);
    khoi(a, hop(0.05, 0.74, 0.74, -1.75, Y, 0), 0x2563eb, { sang: 0.35 });
    khoi(a, linhKien([[0.12, 0.3, 0.5, -1.9, Y + 0.95, 0.6], [0.12, 0.3, 0.5, -1.9, Y + 0.95, -0.6], [0.12, 0.3, 0.34, -1.9, Y - 0.95, 0.75], [0.12, 0.3, 0.34, -1.9, Y - 0.95, -0.2]]), MUC);
    khoi(a, gop([0.28, 0.0, -0.28].map((y) => hop(0.42, 0.06, 1.3, -2.28, Y + y * 1.6, 0)).concat(hop(0.08, 1.2, 1.3, -2.08, Y, 0))), THEP, { kim: 0.7, nham: 0.35 });
    const v = m.them("vo", { tach: V(0, 0, -3.3), neo: V(-0.9, Y + 1.5, 0), nhin: { t: V(-0.1, Y, 0), r: 3.0, yaw: 0.45, pitch: 0.24 } });
    const VO = { cat: c, kim: 0.3, nham: 0.45 };
    khoi(v, tam(-2.85, 0.3, 3.4, 3.2, 0.35, [3.02, 2.82, 0.22], Y), 0x334155, VO);
    khoi(v, tam(-3.05, -2.85, 3.4, 3.2, 0.35, null, Y), 0x334155, VO);
    khoi(v, tam(0.3, 0.48, 3.4, 3.2, 0.35, 1.0, Y), 0x334155, VO);
    khoi(v, dat(nam(ongTron(1.2, 1.0, 0.48, 3.05)), 0, Y, 0), 0x1e293b, VO);
    khoi(v, dat(nam(ongTron(1.38, 1.2, 2.55, 3.05)), 0, Y, 0), 0x2563eb, VO);
    khoi(v, hop(0.5, 0.5, 0.9, -3.3, Y - 0.6, 0), MUC, { cat: c });
    khoi(v, hop(2.2, 0.42, 2.2, -1.3, 0.24, 0), 0x64748b, { cat: c, kim: 0.5, nham: 0.4 });

    // đèn giao thông bên phải, ba tia từ ba bóng đèn cắt nhau ở khẩu độ rồi đổ ngược lên cảm biến
    const den = [[0xef4444, 1, 2.0], [0xfacc15, 0, 0.5], [0x22c55e, -1, 0.5]];
    themVat(m, [luoiVat(tam(5.35, 5.85, 1.05, 2.9, 0.25, null, Y + 0.35), 0x1e293b), luoiVat(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 16).translate(5.6, 0.45, 0), 0x64748b)].concat(
      den.map(([mau, i, sg]) => luoiVat(new THREE.SphereGeometry(0.33, 24, 18).scale(0.45, 1, 1).translate(5.35, Y + 0.35 + i * 0.85, 0), mau, { emissive: mau, emissiveIntensity: sg }))));
    den.forEach(([mau, i]) => {
      const y0 = Y + 0.35 + i * 0.85, yd = (y) => y;
      tia(m, i === 0 ? 0xd97706 : mau, [[0, [5.2, y0]], [0, [2.9, Y + i * 0.5 + 0.08]], [0, [2.1, Y + i * 0.26 + 0.04]], [1, [1.65, yd(Y)]], [1, [1.2, Y - i * 0.14]], [2, [0.72, Y - i * 0.24]], [2, [0.13, Y - i * 0.33]], [3, [-0.64, Y - i * 0.42]]], i);
    });
    m.thu_tu = ["kinh", "khau", "loc", "cam", "chip", "vo"];
    m.khung = { t: V(1.05, 1.95, 0), r: 2.75, rx: 4.85, yaw: 0.36, pitch: 0.2 };
  }
  function anhCamBien() { // ảnh đèn giao thông lộn ngược, hiện bằng các điểm đỏ, lục, lam
    const c = document.createElement("canvas"); c.width = 580; c.height = 480;
    const g = c.getContext("2d"), o = 20;
    for (let y = 0; y < 24; y++) for (let x = 0; x < 29; x++) {
      const X = (x - 14) / 4, trong = (cy) => Math.hypot(X, (y - cy) / 4) < 0.85;
      const hopDen = Math.abs(X) < 1.35 && y > 1 && y < 23;
      const sang = trong(20) ? [255, 50, 40] : trong(12) ? [235, 180, 20] : trong(4) ? [30, 170, 80] : hopDen ? [28, 34, 48] : [150, 200, 240];
      const k = y % 2 ? (x % 2 ? 2 : 1) : (x % 2 ? 1 : 0); // lưới Bayer: đỏ-lục / lục-lam
      const v = 40 + sang[k] * 0.84, m = [18, 18, 18]; m[k] = Math.round(v);
      g.fillStyle = `rgb(${m})`; g.fillRect(x * o, y * o, o - 2, o - 2);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }

  // ---------- Radar ----------
  {
    const m = taoMoHinh("radar"), Y = 2.15;
    const cN = matCat(m, 2.2, -1.62), cB = matCat(m, 2.0, 1.22), cV = matCat(m, 2.2, 1.45);
    const ch = m.them("chip", { tach: V(2.2, -1.5, 0.9), neo: V(0.4, Y - 0.95, 0.15), nhin: { t: V(0.3, Y - 0.75, 0.1), r: 1.25, yaw: 0.95, pitch: 0.12 } });
    khoi(ch, hop(0.14, 0.7, 0.7, 0.3, Y - 0.95, 0.1), MUC);
    khoi(ch, hop(0.03, 0.46, 0.46, 0.385, Y - 0.95, 0.1), 0xa78bfa, { sang: 0.3 });
    // hai nhóm ăng-ten: 3 cột phát, 4 cột thu, dây đồng chạy về chip
    const cot = (ds, y0, n) => gop(ds.flatMap((z) => Array.from({ length: n }, (_, i) => hop(0.035, 0.2, 0.24, 0.255, y0 + i * 0.3, z)).concat(hop(0.02, (n - 1) * 0.3 + 0.5, 0.05, 0.25, y0 + (n - 1) * 0.15 - 0.25, z))));
    const day = (ds, z1) => gop(ds.map((z, i) => hop(0.02, 0.04, Math.abs(z - z1) + 0.04, 0.25, Y - 0.62 - i * 0.07, (z + z1) / 2)).concat(ds.map((z, i) => hop(0.02, 0.2 + i * 0.07, 0.04, 0.25, Y - 0.52 - i * 0.035, z))));
    const p = m.them("phat", { tach: V(1.25, 0.5, 0.5), neo: V(0.35, Y + 0.95, 0.8), nhin: { t: V(0.3, Y + 0.35, 0.65), r: 1.5, yaw: 0.95, pitch: 0.12 } });
    const zP = [0.42, 0.74, 1.06], zT = [-0.3, -0.62, -0.94, -1.26];
    khoi(p, cot(zP, Y - 0.2, 5), 0xf97316, { kim: 0.55, nham: 0.3, sang: 0.12, vien: 0.4 });
    khoi(p, day(zP, 0.3), 0xf97316, { kim: 0.55, nham: 0.3, vien: false });
    const t = m.them("thu", { tach: V(1.25, 0.5, -0.5), neo: V(0.35, Y + 0.95, -0.8), nhin: { t: V(0.3, Y + 0.35, -0.75), r: 1.55, yaw: 1.1, pitch: 0.12 } });
    khoi(t, cot(zT, Y - 0.2, 5), 0x3b82f6, { kim: 0.4, nham: 0.3, sang: 0.12, vien: 0.4 });
    khoi(t, day(zT, -0.1), 0x3b82f6, { kim: 0.4, nham: 0.3, vien: false });
    const b = m.them("mach", { tach: V(-0.9, 0, 0), neo: V(-0.1, Y + 0.7, 1.45), nhin: { t: V(-0.1, Y, 1.0), r: 1.9, yaw: 0.62, pitch: 0.18 } });
    khoi(b, tam(0.12, 0.23, 3.3, 2.9, 0.12, null, Y), 0xf1f5f9, { cat: cB, nham: 0.6 }); // bo mạch sóng radio (nền sáng cho nổi ăng-ten)
    khoi(b, tam(-0.5, -0.4, 3.3, 2.9, 0.12, null, Y), XANH_MACH);
    khoi(b, new THREE.PlaneGeometry(3.1, 2.7).rotateY(Math.PI / 2).translate(-0.395, Y, 0), 0xffffff, { map: anhMach("#0f766e", "#2fa79b", 41), vien: false });
    khoi(b, linhKien([[0.14, 0.6, 0.3, -0.33, Y + 0.6, 1.42], [0.14, 0.3, 0.3, -0.33, Y - 0.2, 1.42], [0.14, 0.4, 0.22, -0.33, Y - 0.9, 1.42], [0.16, 0.9, 0.9, -0.32, Y, 0.2]]), MUC);
    const v = m.them("vo", { tach: V(-2.9, 0, 0), neo: V(-0.15, Y + 1.65, 1.45), nhin: { t: V(-0.5, Y, 0), r: 2.8, yaw: 0.1, pitch: 0.28 } });
    khoi(v, gop([tam(-0.75, 0.5, 3.9, 3.5, 0.28, [3.5, 3.1, 0.16], Y)]), 0x94a3b8, { cat: cV, kim: 0.6, nham: 0.35 });
    khoi(v, tam(-0.95, -0.75, 3.9, 3.5, 0.28, null, Y), 0x94a3b8, { cat: cV, kim: 0.6, nham: 0.35 });
    khoi(v, gop([-1.4, -1.0, -0.6, -0.2, 0.2, 0.6, 1.0, 1.4].map((z) => hop(0.36, 2.7, 0.12, -1.12, Y, z))), 0x94a3b8, { cat: cV, kim: 0.6, nham: 0.35 });
    khoi(v, hop(0.6, 0.5, 1.0, -0.4, Y - 1.85, 0), MUC);
    const n = m.them("nap", { tach: V(3.1, 0, 0), neo: V(0.86, Y + 1.1, -1.75), nhin: { t: V(0.6, Y, 0), r: 2.6, yaw: 0.8, pitch: 0.16 } });
    khoi(n, tam(0.68, 0.86, 3.9, 3.5, 0.28, null, Y), 0x1e3a5f, { cat: cN, nham: 0.5 });
    khoi(n, tam(0.5, 0.68, 3.9, 3.5, 0.28, [3.5, 3.1, 0.16], Y), 0x1e3a5f, { cat: cN, nham: 0.5 });

    // xe máy phía trước (đuôi xe quay về radar)
    const banh = (x) => new THREE.TorusGeometry(0.42, 0.13, 12, 32).translate(x, 0.55, 0);
    themVat(m, [luoiVat(gop([banh(4.75), banh(6.15)]), 0x111827), luoiVat(gop([new THREE.CapsuleGeometry(0.24, 0.95, 6, 16).rotateZ(Math.PI / 2).translate(5.35, 1.1, 0), hop(0.14, 0.95, 0.14, 6.05, 1.15, 0), hop(0.1, 0.1, 0.9, 5.95, 1.65, 0)]), 0xdc2626),
      luoiVat(gop([new THREE.CapsuleGeometry(0.28, 0.65, 6, 16).rotateZ(-0.18).translate(5.25, 1.95, 0), new THREE.CapsuleGeometry(0.1, 0.62, 4, 10).rotateZ(1.2).translate(5.62, 2.02, 0.34), new THREE.CapsuleGeometry(0.1, 0.62, 4, 10).rotateZ(1.2).translate(5.62, 2.02, -0.34)]), 0x0ea5e9), luoiVat(gop([0.27, -0.27].flatMap((z) => [new THREE.CapsuleGeometry(0.15, 0.45, 5, 14).rotateZ(1.25).translate(5.5, 1.48, z), new THREE.CapsuleGeometry(0.12, 0.5, 5, 14).rotateZ(0.2).translate(5.72, 1.0, z), new THREE.CapsuleGeometry(0.1, 0.2, 5, 12).rotateZ(Math.PI / 2).translate(5.85, 0.68, z)])), 0x334155), luoiVat(new THREE.SphereGeometry(0.33, 24, 18).translate(5.38, 2.8, 0), 0xfacc15)]);
    // sóng: cung tròn lan từ ăng-ten phát tới xe, rồi từ xe dội về
    m.song = [];
    const cung = (mau, ve) => { // một chỏm cầu mờ có viền, lõm về phía nơi phát
      const g = new THREE.Group(), G = 0.3, mt = new THREE.MeshBasicMaterial({ color: mau, transparent: true, depthWrite: false });
      const mo = new THREE.MeshBasicMaterial({ color: mau, transparent: true, depthWrite: false, side: THREE.DoubleSide });
      const quay = ve ? Math.PI / 2 : -Math.PI / 2;
      g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 6, 0, Math.PI * 2, 0, G).rotateZ(quay), mo),
        new THREE.Mesh(new THREE.TorusGeometry(Math.sin(G), 0.011, 8, 56).rotateX(Math.PI / 2).translate(0, Math.cos(G), 0).rotateZ(quay), mt));
      m.nhom.add(g); return { g, mt, mo, ve };
    };
    for (let i = 0; i < 5; i++) m.song.push(Object.assign(cung(DI, false), { pha: i / 5 }), Object.assign(cung(VE, true), { pha: i / 5 }));
    m.yS = Y;
    m.thu_tu = ["chip", "phat", "nap", "thu", "mach", "vo"];
    m.khung = { t: V(1.9, 2.0, 0), r: 2.75, rx: 4.6, yaw: 0.62, pitch: 0.17 };
  }

  // ---------- đường tín hiệu ----------
  function tia(m, mau, diem, i, ve) {
    const mt = new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: 0.85 });
    const doan = [], pts = diem.map(([c, [x, y]]) => ({ c, p: V(x, y, 0.015) }));
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1].p, b = pts[k].p, L = a.distanceTo(b);
      if (L < 1e-4) continue;
      const o = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, L, 8), mt);
      o.position.copy(a).add(b).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
      m.nhom.add(o); doan.push({ o, c: pts[k].c, L, a, b });
    }
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), new THREE.MeshBasicMaterial({ color: mau }));
    m.nhom.add(hat);
    m.tia.push({ doan, hat, mt, ve: !!ve, i, dai: doan.reduce((s, d) => s + d.L, 0) });
  }

  // ---------- trạng thái ----------
  let dang = "lidar", M = MO_HINH.lidar, che = "cat"; // che: "cat" | "tach"
  const muc = { cat: 0, tach: 0 }, muon = { cat: 0, tach: 0 };
  let man = "nha", chon = null, chang = -1, re = null; // man: nha | the | do; chang: chặng đang đứng khi đi theo tín hiệu
  let chay = !IT_CHUYEN_DONG, hienTen = false, gio = 0, goc = 0;
  const cam = { yaw: 0.3, pitch: 0.2, zoom: 1, t: V(1, 2, 0), r: 3.2, rx: 4.4 };
  let bat = true, bay = null, W = 1, H = 1, daCham = false;
  const chu = (id) => D.cb[dang].bo_phan.find((b) => b.id === id);

  function bayToi(g, giay) {
    const d = { yaw: g.yaw ?? cam.yaw, pitch: g.pitch ?? cam.pitch, zoom: 1, t: g.t.clone(), r: g.r, rx: g.rx || g.r };
    cam.chung = !!g.chung;
    d.yaw = cam.yaw + Math.atan2(Math.sin(d.yaw - cam.yaw), Math.cos(d.yaw - cam.yaw));
    if (IT_CHUYEN_DONG) { Object.assign(cam, d); bay = null; return; }
    bay = { a: Object.assign({}, cam, { t: cam.t.clone() }), b: d, k: 0, giay: giay || 1.5 };
  }
  /* Ô nhìn: phần khung 3D không bị thanh nút che. Khung rộng: cột nút bên phải; khung hẹp: nút xếp hàng dưới bộ chọn cảm biến. */
  function oNhin() {
    const rong = W > 520;
    const l = 14, p = rong ? 70 : 14, t = rong ? 64 : 116, d = 62;
    return { l, p, t, d, w: Math.max(80, W - l - p), h: Math.max(80, H - t - d) };
  }
  const _b = new THREE.Box3();
  function hopBP(b, x) { // hộp bao một bộ phận khi đã tách ra x phần
    if (!b.hop) { b.hop = new THREE.Box3(); b.luoi.forEach((l) => { l.geometry.computeBoundingBox(); b.hop.union(l.geometry.boundingBox); }); }
    return _b.copy(b.hop).translate(V(0, 0, 0).copy(b.tach).multiplyScalar(x));
  }
  const goc8 = (h) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => V(i & 1 ? h.max.x : h.min.x, i & 2 ? h.max.y : h.min.y, i & 4 ? h.max.z : h.min.z));
  function khungChung() { // lùi camera vừa đủ thấy cả mô hình, tính cả lúc tách rời
    const x = muon.tach / 100, { yaw, pitch } = M.khung, o = oNhin(), ds = [];
    M.ds.forEach((b) => ds.push(...goc8(hopBP(b, x))));
    if (x < 0.3) M.hopVat.forEach((h) => ds.push(...goc8(h)));
    const f = V(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    const ph = V(Math.cos(yaw), 0, -Math.sin(yaw)), len = ph.clone().cross(f);
    const tn = Math.tan(camera.fov * Math.PI / 360), ty = tn * o.h / H, tx = tn * o.w / H;
    const q = [-Infinity, -Infinity, -Infinity, -Infinity];
    ds.forEach((v) => {
      const a = v.dot(ph), b = v.dot(len), c = v.dot(f);
      q[0] = Math.max(q[0], a - tx * c); q[1] = Math.max(q[1], -a - tx * c); q[2] = Math.max(q[2], b - ty * c); q[3] = Math.max(q[3], -b - ty * c);
    });
    const sau = Math.min(-(q[0] + q[1]) / 2 / tx, -(q[2] + q[3]) / 2 / ty), giua = V(0, 2, 0).dot(f), d = giua - sau;
    const t = ph.multiplyScalar((q[0] - q[1]) / 2).addScaledVector(len, (q[2] - q[3]) / 2).addScaledVector(f, giua);
    return { t, r: d * ty, rx: 0.01, yaw, pitch, chung: true };
  }
  function toi(id) {
    const n = M.bp[id].nhin, x = muon.tach / 100;
    return { t: n.t.clone().addScaledVector(M.bp[id].tach, x), r: n.r * (1 + 0.15 * x), yaw: n.yaw, pitch: n.pitch };
  }
  function datMo() {
    M.ds.forEach((b) => {
      const a = chon === b.id || re === b.id;
      b.muonMo = man !== "do" && chon && !a ? 0.62 : 0;
      b.sang.forEach((s) => { if (a && man !== "do") { s.mat.emissive.set(0x2563eb); s.mat.emissiveIntensity = Math.max(0.1, s.muc * 0.6); if (s.muc) s.mat.emissive.copy(s.goc); } else { s.mat.emissive.copy(s.goc); s.mat.emissiveIntensity = s.muc; } });
    });
  }

  // ---------- thanh công cụ trên khung 3D ----------
  const cc = el("div", "cbm-cc"); san.appendChild(cc);
  const chonCB = el("div", "cbm-ba"); chonCB.setAttribute("role", "group"); chonCB.setAttribute("aria-label", N.chon_cam_bien);
  const nutCB = {};
  ["lidar", "camera", "radar"].forEach((k) => { nutCB[k] = nut(D.cb[k].ten, "cbm-ba-nut", () => doiCB(k)); chonCB.appendChild(nutCB[k]); });
  const duoi = el("div", "cbm-duoi");
  const haiCach = el("div", "cbm-cach"); haiCach.setAttribute("role", "group"); haiCach.setAttribute("aria-label", N.cach_xem);
  const nutCach = { cat: nut(N.cat_lop, "cbm-cach-nut", () => doiCach("cat")), tach: nut(N.tach, "cbm-cach-nut", () => doiCach("tach")) };
  haiCach.append(nutCach.cat, nutCach.tach);
  const keo = el("input", "cbm-keo"); keo.type = "range"; keo.min = 0; keo.max = 100; keo.value = 0;
  keo.addEventListener("input", () => { muon[che] = muc[che] = +keo.value; daCham = true; if (che === "tach" && man !== "the") bayToi(khungChung(), 0.5); });
  duoi.append(haiCach, keo);
  const ben4 = el("div", "cbm-phai");
  const nn = (kh, ten, fn) => { const b = nut(kh, "cbm-o", fn); b.setAttribute("aria-label", ten); b.title = ten; ben4.appendChild(b); return b; };
  nn("+", N.phong_to, () => thuPhong(0.82));
  nn("−", N.thu_nho, () => thuPhong(1.22));
  const nTen = nn("Aa", N.hien_ten, () => { hienTen = !hienTen; nTen.setAttribute("aria-pressed", hienTen); });
  nTen.setAttribute("aria-pressed", "false");
  const nChay = nn("", N.dung_yen, () => { chay = !chay; veChay(); });
  nn("", N.ve_dau, veDau).appendChild(bieuTuong("M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"));
  const nTo = nn("", N.toan_man, () => toanMan(!document.getElementById("cb-khu").classList.contains("cbm-full")));
  cc.append(chonCB, ben4, duoi);
  function bieuTuong(d) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.appendChild(p); return s;
  }
  function veChay() {
    nChay.replaceChildren(bieuTuong(chay ? "M8 5v14M16 5v14" : "M8 5l11 7-11 7z"));
    nChay.setAttribute("aria-label", chay ? N.dung_yen : N.cho_chay); nChay.title = chay ? N.dung_yen : N.cho_chay;
  }
  function toanMan(bat) {
    const k = document.getElementById("cb-khu");
    k.classList.toggle("cbm-full", bat);
    document.documentElement.classList.toggle("cbm-khoa", bat);
    nTo.replaceChildren(bieuTuong(bat ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"));
    const t = bat ? N.thoat_toan_man : N.toan_man; nTo.setAttribute("aria-label", t); nTo.title = t;
    if (bat) do_("cam-bien-toan-man", { cb: dang });
  }
  veChay(); toanMan(false);

  function veThanh() {
    Object.entries(nutCB).forEach(([k, b]) => b.setAttribute("aria-pressed", k === dang));
    Object.entries(nutCach).forEach(([k, b]) => b.setAttribute("aria-pressed", k === che));
    keo.setAttribute("aria-label", che === "cat" ? N.keo_cat : N.keo_tach);
    keo.value = muon[che];
  }
  function doiCach(k) {
    if (k !== che) { muon[che] = 0; che = k; }
    muon[k] = k === "cat" ? 100 : 85;
    veThanh(); daCham = true;
    bayToi(man === "the" && chon ? toi(chon) : khungChung(), 1.1);
    do_("cam-bien-cach-xem", { cach: k, cb: dang });
  }
  function moVo() { if (!(che === "tach" && muon.tach > 40) && muon.cat < 95) { muon.tach = 0; che = "cat"; muon.cat = 100; veThanh(); } }
  function thuPhong(k) { bay = null; daCham = true; cam.zoom = kep(cam.zoom * k, 0.45, 2.2); }
  function veDau() { daCham = false; muon.tach = 0; che = "cat"; muon.cat = 100; if (man === "the") veNha(); veThanh(); bayToi(khungChung(), 1.1); }

  function doiCB(k) {
    xoaDau();
    dang = k; M = MO_HINH[k];
    Object.values(MO_HINH).forEach((m) => { m.nhom.visible = m === M; });
    taoThe();
    muc.cat = muc.tach = muon.tach = 0; che = "cat"; muon.cat = 100; // mở ra từ lúc còn đóng kín
    veThanh(); veNha();
    const g = khungChung(); Object.assign(cam, { yaw: g.yaw + 0.5, pitch: g.pitch, zoom: 1.1, t: g.t.clone(), r: g.r, rx: g.rx });
    goc = 0;
    bayToi(g, 1.6);
  }

  // ---------- bảng bên cạnh ----------
  function cham_(mau) { const s = el("i", "cbm-cham"); s.style.setProperty("--c", mau); return s; }
  function thanhTien(k) { const b = el("div", "cbm-tien"), i = el("i"); i.style.width = k * 100 + "%"; b.appendChild(i); return b; }
  function veDauBang() {
    ben.scrollTop = 0;
    if (!bat || W >= innerWidth * 0.98 && document.documentElement.classList.contains("cbm-khoa")) return;
    const s = san.getBoundingClientRect(), b = ben.getBoundingClientRect(), d = b.top - s.bottom;
    if (b.left < s.right - 9 && d < -2) window.scrollBy({ top: d, behavior: "instant" });
  }
  function veNha(lay) {
    const cu = chon;
    man = "nha"; chon = null; chang = -1; re = null; datMo(); xoaDau();
    const c = D.cb[dang];
    ben.replaceChildren();
    ben.appendChild(el("h2", "cbm-ten", c.ten));
    ben.appendChild(el("p", "cbm-chu", c.mo_ta));
    const h = el("div", "cbm-hai");
    const a = nut(c.di_theo, "btn btn-yt cbm-chinh", () => { do_("cam-bien-di-theo", { cb: dang }); moBP(M.thu_tu[0], true); });
    h.append(a, nut(N.tim_bp, "cbm-phu", batTim));
    ben.appendChild(h);
    ben.appendChild(el("p", "cbm-nhan", N.hoac_cham));
    const ds = el("div", "cbm-ds");
    M.thu_tu.forEach((id) => { const b = nut("", "cbm-bp", () => moBP(id, false)); b.dataset.bp = id; b.append(cham_(chu(id).mau), chu(id).ten); ds.appendChild(b); });
    ben.appendChild(ds);
    ben.appendChild(linkVideo(c.video));
    if (lay) veDauBang();
    if (lay) (ds.querySelector(`[data-bp="${cu}"]`) || a).focus({ preventScroll: true });
  }
  function moBP(id, theo) {
    const b = chu(id), i = M.thu_tu.indexOf(id), n = M.thu_tu.length;
    man = "the"; chon = id; chang = theo ? i : -1; re = null; datMo(); moVo(); daCham = true;
    ben.replaceChildren();
    const d = el("div", "cbm-chang"); d.append(cham_(b.mau), theo ? N.chang + " " + (i + 1) + "/" + n : D.cb[dang].ten, nut(N.tat_ca, "cbm-lien", () => { veNha(true); bayToi(khungChung()); }));
    ben.appendChild(d);
    if (theo) ben.appendChild(thanhTien((i + 1) / n));
    const t = el("h2", "cbm-ten", b.ten); t.tabIndex = -1; ben.appendChild(t);
    ben.appendChild(el("p", "cbm-chu cbm-chinh-chu", b.chu));
    const dl = el("dl", "cbm-so");
    [[N.so_that, b.so], [N.trong_mh, b.nhan_ra]].forEach(([x, y]) => dl.append(el("dt", null, x), el("dd", null, y)));
    ben.appendChild(dl);
    const nv = el("div", "cbm-nav");
    if (theo) {
      const l = nut(N.quay_lai, "cbm-phu", () => moBP(M.thu_tu[i - 1], true)); l.disabled = i === 0;
      nv.append(l, i < n - 1 ? nut(N.di_tiep, "btn btn-yt", () => moBP(M.thu_tu[i + 1], true)) : nut(N.tim_bp, "btn btn-yt", batTim));
      if (i === n - 1) do_("cam-bien-di-het", { cb: dang });
    } else nv.append(nut(N.di_tu_day, "btn btn-yt", () => moBP(id, true)));
    ben.appendChild(nv);
    veDauBang(); t.focus({ preventScroll: true });
    bayToi(toi(id));
    do_("cam-bien-bo-phan", { cb: dang, bp: id });
  }

  // ---------- trò Tìm bộ phận ----------
  const TIM = { ds: [], i: 0, dung: 0, sai: 0, xong: false, dau: [] };
  const tron = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function xoaDau() { TIM.dau.forEach((d) => d.e.remove()); TIM.dau = []; }
  function batTim() {
    xoaDau(); man = "do"; chon = null; chang = -1; re = null; datMo();
    muon.tach = 0; che = "cat"; muon.cat = 100; veThanh(); daCham = true; bayToi(khungChung());
    Object.assign(TIM, { ds: tron(M.thu_tu.slice()).slice(0, 5), i: 0, dung: 0 });
    tron(M.thu_tu.slice()).forEach((id, i) => {
      const e = nut(String.fromCharCode(65 + i), "cbm-dau", () => traLoi(id));
      e.setAttribute("aria-label", N.dau + " " + e.textContent + ": " + chu(id).nhan_ra);
      cc.appendChild(e); TIM.dau.push({ id, e });
    });
    do_("cam-bien-tim", { cb: dang });
    cauHoi();
  }
  function veTim(loi, loai, nutDs) {
    ben.replaceChildren();
    const n = TIM.ds.length;
    ben.appendChild(el("p", "cbm-chang", N.cau + " " + (TIM.i + 1) + "/" + n));
    ben.appendChild(thanhTien((TIM.i + (TIM.xong ? 1 : 0)) / n));
    const h = el("h2", "cbm-ten cbm-hoi", chu(TIM.ds[TIM.i]).hoi); h.tabIndex = -1; ben.appendChild(h);
    const p = el("p", "cbm-loi" + (loai ? " is-" + loai : ""), loi); p.setAttribute("role", "status"); ben.appendChild(p);
    const nv = el("div", "cbm-nav"); nv.append(...nutDs, nut(N.thoi_tim, "cbm-phu", () => { veNha(true); bayToi(khungChung()); })); ben.appendChild(nv);
    veDauBang();
    return h;
  }
  function cauHoi() {
    TIM.sai = 0; TIM.xong = false; re = null;
    TIM.dau.forEach((d) => d.e.classList.remove("is-dung", "is-sai"));
    veTim(N.cach_tim, "", [nut(N.chi_cho, "cbm-phu", () => chot(false))]).focus({ preventScroll: true });
  }
  function chot(dung) {
    const id = TIM.ds[TIM.i]; TIM.xong = true;
    if (dung && !TIM.sai) TIM.dung++;
    TIM.dau.forEach((d) => { if (d.id === id) d.e.classList.add("is-dung"); });
    const cuoi = TIM.i === TIM.ds.length - 1;
    const t = nut(cuoi ? N.xem_diem : N.cau_tiep, "btn btn-yt", () => { if (cuoi) ketTim(); else { TIM.i++; cauHoi(); } });
    veTim((dung ? N.dung_roi : N.day_ne) + " " + chu(id).ten + ". " + chu(id).nhan_ra + ".", dung ? "dung" : "", [t]);
    t.focus({ preventScroll: true });
  }
  function traLoi(id) {
    if (man !== "do" || TIM.xong || !TIM.dau.length) return;
    if (id === TIM.ds[TIM.i]) { chot(true); return; }
    TIM.sai++;
    TIM.dau.forEach((d) => { if (d.id === id) d.e.classList.add("is-sai"); });
    const p = ben.querySelector(".cbm-loi"); p.className = "cbm-loi is-sai"; p.textContent = N.chua_dung.replace("%s", chu(id).ten);
  }
  function ketTim() {
    xoaDau();
    const d = el("div", "cbm-chang"); d.append(D.cb[dang].ten, nut(N.tat_ca, "cbm-lien", () => { veNha(true); bayToi(khungChung()); }));
    const n = TIM.ds.length, ke = { lidar: "camera", camera: "radar", radar: "lidar" }[dang];
    ben.replaceChildren();
    ben.appendChild(d);
    ben.appendChild(el("p", "cbm-diem", TIM.dung + "/" + n));
    ben.appendChild(el("h2", "cbm-ten", TIM.dung === n ? N.diem_cao : TIM.dung >= 3 ? N.diem_kha : N.diem_thap));
    ben.appendChild(el("p", "cbm-chu", N.diem_chu));
    const nv = el("div", "cbm-nav");
    const a = nut(N.thu_cb.replace("%s", D.cb[ke].ten), "btn btn-yt", () => doiCB(ke));
    nv.append(a, nut(N.tim_lai, "cbm-phu", batTim));
    ben.appendChild(nv); veDauBang(); a.focus({ preventScroll: true });
    do_("cam-bien-tim-xong", { cb: dang, dung: String(TIM.dung) });
  }

  // ---------- nhãn tên ----------
  let the = [];
  function taoThe() {
    the.forEach((t) => t.e.remove());
    the = M.thu_tu.map((id) => { const e = el("span", "cbm-the", chu(id).ten); e.hidden = true; lop.appendChild(e); return { id, e }; });
  }
  const _v = V(0, 0, 0);
  function viTri(id) { // điểm neo trên màn hình
    const b = M.bp[id];
    _v.copy(b.neo).addScaledVector(b.tach, muc.tach / 100);
    if (b.g.parent === M.quay) _v.applyAxisAngle(V(0, 1, 0), M.quay.rotation.y);
    _v.project(camera);
    return _v.z > 1 ? null : { x: (_v.x + 1) / 2 * W, y: (1 - _v.y) / 2 * H };
  }
  function dinh(id) { // điểm giữa cạnh trên của bộ phận trên màn hình
    const b = M.bp[id]; let x0 = 1e9, x1 = -1e9, y0 = 1e9;
    goc8(hopBP(b, muc.tach / 100)).forEach((v) => {
      if (M.catDong && v.z > 0.1 && b.luoi.some((l) => l.userData.cat)) v.z = 0; // vỏ đã cắt nửa trước
      v.project(camera); if (v.z > 1) return;
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, -v.y);
    });
    return x1 < x0 ? null : { x: (kep((x0 + x1) / 2, -1, 1) + 1) / 2 * W, y: (y0 + 1) / 2 * H - 20 };
  }
  function datNhan() {
    M.catDong = muc.cat > 60; const o = oNhin();
    const ds = [];
    the.forEach((t) => {
      const can = man !== "do" && (hienTen || chon === t.id || re === t.id) && (muc.cat > 40 || muc.tach > 25 || t.id === "vo" || t.id === "nap");
      const p = can ? (chon === t.id && !hienTen ? dinh(t.id) : viTri(t.id)) : null;
      t.e.hidden = !p; if (!p) return;
      t.e.classList.toggle("is-chon", chon === t.id || re === t.id);
      ds.push({ e: t.e, x: kep(p.x, t.e.offsetWidth / 2 + 6, W - o.p - t.e.offsetWidth / 2 + 6), y: kep(p.y, o.t + 14, H - o.d - 14), w: t.e.offsetWidth, h: t.e.offsetHeight });
    });
    ds.sort((a, b) => a.y - b.y);
    for (let l = 0; l < 14; l++) for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) { // đẩy các nhãn đè nhau ra hai phía
      const a = ds[i], b = ds[j], h = a.h + 3 - (b.y - a.y);
      if (h > 0 && Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 3) { a.y = Math.max(o.t + 14, a.y - h / 2); b.y = Math.min(H - o.d - 14, b.y + h / 2); }
    }
    ds.forEach((a) => {
      a.e.style.transform = `translate(${(a.x - a.w / 2).toFixed(1)}px,${(a.y - a.h / 2).toFixed(1)}px)`;
    });
    if (!TIM.dau.length) return;
    const q = TIM.dau.map((d) => Object.assign({ e: d.e }, viTri(d.id) || { x: -99, y: -99 }));
    for (let l = 0; l < 6; l++) for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
      const a = q[i], b = q[j], x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y) || 1;
      if (d < 42) { const k = (42 - d) / 2 / d; a.x -= x * k; a.y -= y * k; b.x += x * k; b.y += y * k; }
    }
    q.forEach((a) => { a.e.hidden = a.x < 0 || a.x > W || a.y < 0 || a.y > H; a.e.style.transform = `translate(${(a.x - 18).toFixed(1)}px,${(a.y - 18).toFixed(1)}px)`; });
  }

  // ---------- chạm, kéo, phím ----------
  const rc = new THREE.Raycaster(), tay = new Map();
  let xuong = null, chum = 0, reCuoi = 0;
  function trungO(px, py) {
    rc.setFromCamera(new THREE.Vector2(px / W * 2 - 1, 1 - py / H * 2), camera);
    const h = rc.intersectObject(M.nhom, true).find((x) => x.object.userData.bp && x.object.isMesh && !(x.object.userData.cat && x.object.userData.cat.distanceToPoint(x.point) < 0));
    return h ? h.object.userData.bp : null;
  }
  function trung(px, py, rong) { // bộ phận nhỏ có vùng chạm rộng hơn; vỏ nhường cho bộ phận bên trong
    const g = trungO(px, py), laVo = (x) => x === "vo" || x === "nap";
    if (g && !laVo(g)) return g;
    for (const r of g ? [rong * 0.3] : [rong / 2, rong]) for (let a = 0; a < 8; a++) {
      const x = trungO(px + Math.cos(a * 0.785) * r, py + Math.sin(a * 0.785) * r);
      if (x && !laVo(x)) return x;
    }
    return g;
  }
  const o2 = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const xoay = (dx, dy) => { bay = null; daCham = true; cam.yaw -= dx; cam.pitch = kep(cam.pitch + dy, -0.35, 1.3); };
  canvas.addEventListener("pointerdown", (e) => {
    if (!bat) return;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* con trỏ giả lập */ }
    tay.set(e.pointerId, [e.clientX, e.clientY]); chum = 0;
    if (tay.size === 1) xuong = { x: e.clientX, y: e.clientY, xa: false, tay: e.pointerType !== "mouse" }; else if (xuong) xuong.xa = true;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!bat) return;
    const c = tay.get(e.pointerId);
    if (!c) {
      if (e.pointerType !== "mouse" || performance.now() - reCuoi < 60) return;
      reCuoi = performance.now();
      const id = man === "do" ? null : trung(...o2(e), 4);
      canvas.style.cursor = id ? "pointer" : "";
      if (id !== re) { re = id; datMo(); }
      return;
    }
    tay.set(e.pointerId, [e.clientX, e.clientY]);
    if (tay.size === 1) {
      if (xuong && Math.hypot(e.clientX - xuong.x, e.clientY - xuong.y) > (xuong.tay ? 10 : 5)) xuong.xa = true;
      if (xuong && xuong.xa) xoay((e.clientX - c[0]) * 0.0065, (e.clientY - c[1]) * 0.0065);
    } else if (tay.size === 2) {
      const [a, b] = [...tay.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (chum && d) thuPhong(chum / d);
      chum = d;
    }
  });
  const nha = (e) => {
    if (!tay.delete(e.pointerId)) return;
    chum = 0;
    if (tay.size) return;
    if (bat && e.type === "pointerup" && xuong && !xuong.xa) {
      const id = trung(...o2(e), xuong.tay ? 18 : 8);
      if (id) { if (man === "do") traLoi(id); else moBP(id, chang >= 0); }
    }
    xuong = null;
  };
  canvas.addEventListener("pointerup", nha); canvas.addEventListener("pointercancel", nha);
  canvas.addEventListener("pointerleave", () => { if (re) { re = null; datMo(); } });
  canvas.addEventListener("wheel", (e) => { if (!bat) return; e.preventDefault(); thuPhong(Math.exp(kep(e.deltaY * (e.deltaMode ? 30 : 1), -200, 200) * 0.0014)); }, { passive: false });
  canvas.addEventListener("keydown", (e) => {
    if (!bat) return;
    const f = { ArrowLeft: () => xoay(0.12, 0), ArrowRight: () => xoay(-0.12, 0), ArrowUp: () => xoay(0, 0.1), ArrowDown: () => xoay(0, -0.1), "+": () => thuPhong(0.85), "=": () => thuPhong(0.85), "-": () => thuPhong(1.18), "0": veDau,
      "[": () => { muon[che] = kep(muon[che] - 10, 0, 100); veThanh(); }, "]": () => { muon[che] = kep(muon[che] + 10, 0, 100); veThanh(); } }[e.key];
    if (f) { f(); e.preventDefault(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !bat) return;
    if (document.getElementById("cb-khu").classList.contains("cbm-full")) toanMan(false);
    else if (man !== "nha") { veNha(true); bayToi(khungChung()); }
  });

  // ---------- mỗi khung hình ----------
  function datCamera() {
    const lac = chay && !daCham && !bay ? Math.sin(gio * 0.35) * 0.14 : 0;
    const y = cam.yaw + lac, o = oNhin(), tn = Math.tan(camera.fov * Math.PI / 360);
    const d = Math.max(cam.r * H / o.h, cam.rx * H / o.w) / tn * cam.zoom;
    camera.position.set(cam.t.x + Math.sin(y) * Math.cos(cam.pitch) * d, cam.t.y + Math.sin(cam.pitch) * d, cam.t.z + Math.cos(y) * Math.cos(cam.pitch) * d);
    camera.lookAt(cam.t);
    camera.aspect = W / H;
    camera.setViewOffset(W, H, (o.p - o.l) / 2, (o.d - o.t) / 2, W, H); // tâm hình nằm giữa ô nhìn
  }
  function veTia() {
    const mo = kep((muc.cat - 60) / 40, 0, 1) * (muc.tach < 2 ? 1 : 0) * (Math.abs(goc) < 0.02 ? 1 : 0);
    const T = 3.6, u = (gio / T) % 1;
    const chanTia = chang < 0 ? 99 : chang; // đi theo tín hiệu thì tia chỉ sáng tới chặng đang đứng
    M.tia.forEach((t) => {
      const hien = mo > 0.01 && man !== "do" && !(chon && chang < 0);
      t.mt.opacity = 0.8 * mo;
      let L = 0;
      t.doan.forEach((d) => { d.o.visible = hien && d.c <= chanTia; if (d.o.visible) L += d.L; });
      // hạt sáng: nửa đầu nhịp chạy tia đi, nửa sau chạy tia về (nếu có)
      const co2 = M.tia.some((x) => x.ve) && chanTia >= 4;
      let k = co2 ? (t.ve ? u * 2 - 1 : u * 2) : u;
      t.hat.visible = hien && L > 0 && k >= 0 && k <= 1;
      if (!t.hat.visible) return;
      let s = k * L;
      for (const d of t.doan) { if (!d.o.visible) continue; if (s <= d.L) { t.hat.position.lerpVectors(d.a, d.b, s / d.L); break; } s -= d.L; }
    });
    if (M.song) M.song.forEach((s) => {
      const k = (gio * 0.28 + s.pha) % 1, hien = muc.tach < 2 && man !== "do" && !(chon && chang < 0) && (chang < 0 || (s.ve ? chang === 3 : chang === 1 || chang === 2));
      s.g.visible = hien; if (!hien) return;
      const xa = chang === 1 ? 1.1 : 4.2, r = 0.25 + k * (s.ve ? 3.9 : xa);
      s.g.scale.setScalar(r);
      s.g.position.set(s.ve ? 4.75 : 0.35, s.ve ? M.yS + 0.25 : M.yS + 0.2, s.ve ? -0.4 : 0.6);
      s.mt.opacity = 0.9 * Math.min(1, k * 6) * (1 - k ** 3); s.mo.opacity = s.mt.opacity * 0.2;
    });
  }
  function update(dt) {
    if (chay) gio += dt;
    for (const k of ["cat", "tach"]) muc[k] = IT_CHUYEN_DONG || Math.abs(muon[k] - muc[k]) < 0.2 ? muon[k] : muc[k] + (muon[k] - muc[k]) * Math.min(1, dt * 4.5);
    if (bay) {
      bay.k = Math.min(1, bay.k + dt / bay.giay);
      const x = bay.k, e = x * x * x * (x * (x * 6 - 15) + 10), { a, b } = bay;
      ["yaw", "pitch", "zoom", "r", "rx"].forEach((k) => { cam[k] = noi(a[k], b[k], e); }); cam.t.lerpVectors(a.t, b.t, e);
      if (x >= 1) bay = null;
    }
    // LiDAR: đóng kín hoặc đang ghé động cơ thì đầu quay, còn lại quay về đúng góc để nhìn đường tia
    if (M.quay) {
      const q = chay && muc.tach < 2 && (muon.cat < 3 || chon === "de");
      if (q) goc = (goc + dt * 2.4) % (Math.PI * 2);
      else { if (goc > Math.PI) goc -= Math.PI * 2; goc += -goc * Math.min(1, dt * 5); if (Math.abs(goc) < 0.004) goc = 0; }
      M.quay.rotation.y = goc;
    }
    const k = 1 - (1 - muc.cat / 100) ** 1.4;
    M.cat.forEach((c) => { c.p.constant = c.p === M.catKinh && goc !== 0 ? 9 : muc.cat < 0.5 ? 9 : noi(c.dong, c.mo, k); });
    M.ds.forEach((b) => {
      b.g.position.copy(b.tach).multiplyScalar(muc.tach / 100);
      if (b.phu) b.phu.position.copy(b.g.position);
      b.mo.value += (b.muonMo - b.mo.value) * Math.min(1, dt * 7);
    });
    if (M.vat) M.vat.visible = muc.tach < 30;
    datCamera(); veTia(); datNhan();
  }

  canvas.tabIndex = 0;
  doiCB("lidar");
  return {
    scene, camera, update, tuLai: true,
    veBen: () => { if (man === "nha") veNha(); else veDau(); },
    bat: (b) => { bat = b; cc.hidden = !b; ben.setAttribute("aria-live", b ? "off" : "polite"); the.forEach((t) => { if (!b) t.e.remove(); else lop.appendChild(t.e); }); if (!b) { toanMan(false); canvas.style.cursor = ""; if (man === "do") veNha(); } },
    coGian: (w, h) => {
      if (w === W && h === H) return;
      W = w; H = h;
      if (cam.chung) { const g = khungChung(); [cam].concat(bay ? [bay.a, bay.b] : []).forEach((d) => { d.t.copy(g.t); d.r = g.r; d.rx = g.rx; }); }
    },
    doiNen: datNen,
    thu: { cam, muc, muon, TIM, moBP, batTim, doiCB, doiCach, traLoi, MO_HINH, viTri, trung, trang: () => ({ dang, man, chon, chang }), xongBay: () => { if (bay) bay.k = 0.9999; } },
  };
}
