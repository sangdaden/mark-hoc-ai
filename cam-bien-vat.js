/* Mô hình dùng chung cho ba phần "Đo bằng ánh sáng", "Con phố 4 kiểu trời", "Thử thách" của phòng thí nghiệm cảm biến.
   Mọi thứ tự dựng bằng code, đơn vị mét, mặt trước quay về -z. Khối cùng vật liệu được gộp làm một (màu nằm ở từng đỉnh) để điện thoại vẽ nhẹ. */
export function taoVat(THREE) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- gộp hình, màu theo đỉnh ----------
  class Gom {
    constructor() { this.ds = []; this.mt = new THREE.Matrix4(); }
    dat(x, y, z, ry) { this.mt.makeRotationY(ry || 0).setPosition(x, y, z); return this; }
    them(geo, mau) { this.ds.push([geo.applyMatrix4(this.mt), mau]); return this; }
    hinh() {
      let n = 0, k = 0;
      this.ds.forEach(([g]) => { n += g.attributes.position.count; k += g.index ? g.index.count : g.attributes.position.count; });
      const p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Float32Array(n * 3), u = new Float32Array(n * 2), id = new Uint32Array(k), m = new THREE.Color();
      let a = 0, b = 0;
      this.ds.forEach(([g, mau]) => {
        const s = g.attributes.position.count;
        p.set(g.attributes.position.array, a * 3); q.set(g.attributes.normal.array, a * 3);
        if (g.attributes.uv) u.set(g.attributes.uv.array, a * 2);
        m.set(mau);
        for (let i = 0; i < s; i++) { c[(a + i) * 3] = m.r; c[(a + i) * 3 + 1] = m.g; c[(a + i) * 3 + 2] = m.b; }
        if (g.index) for (let i = 0; i < g.index.count; i++) id[b++] = g.index.array[i] + a; else for (let i = 0; i < s; i++) id[b++] = i + a;
        a += s;
      });
      const r = new THREE.BufferGeometry();
      r.setAttribute("position", new THREE.BufferAttribute(p, 3)); r.setAttribute("normal", new THREE.BufferAttribute(q, 3));
      r.setAttribute("color", new THREE.BufferAttribute(c, 3)); r.setAttribute("uv", new THREE.BufferAttribute(u, 2));
      r.setIndex(new THREE.BufferAttribute(id, 1));
      this.ds = [];
      return r;
    }
    luoi(mat, bong) { const l = new THREE.Mesh(this.hinh(), mat); l.castShadow = l.receiveShadow = bong !== false; return l; }
  }

  // ---------- vật liệu dùng chung ----------
  const VL = {
    mo: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 }),
    son: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.15 }),
    kinh: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.35 }),
    sang: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), // cửa sổ, đèn đường sáng ban đêm
  };

  // ---------- hình cơ bản ----------
  const hop = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x || 0, y || 0, z || 0);
  const tru = (r, h, x, y, z, s) => new THREE.CylinderGeometry(r, r, h, s || 20).translate(x || 0, y || 0, z || 0);
  const cau = (r, x, y, z, sx, sy, sz) => new THREE.SphereGeometry(r, 26, 18).scale(sx || 1, sy || 1, sz || 1).translate(x || 0, y || 0, z || 0);
  const _y = V(0, 1, 0);
  function khuc(r, a, b, s) { // khúc tròn đầu nối hai điểm
    const d = b.clone().sub(a), L = d.length();
    return new THREE.CapsuleGeometry(r, L, 6, s || 16).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(_y, d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  }
  function dun(ve, rong, bo, x) { // hình cắt dọc xe (trục z, y) kéo ra bề ngang rong, mép bo tròn
    const s = new THREE.Shape(); ve(s);
    const g = new THREE.ExtrudeGeometry(s, { depth: rong - bo * 2, bevelEnabled: true, bevelThickness: bo, bevelSize: bo, bevelSegments: 5, curveSegments: 18 });
    return g.translate(0, 0, -(rong - bo * 2) / 2).rotateY(-Math.PI / 2).translate(x || 0, 0, 0); // (sx, sy) -> (z, y)
  }
  function hopBo(w, h, d, r, x, y, z) { // hộp bo góc
    const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
    s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: d - r * 2, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 4 }).translate(x || 0, y || 0, (z || 0) - d / 2 + r);
  }
  function anh(w, h, ve, lap) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; ve(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (lap) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(lap[0], lap[1]); }
    return t;
  }
  function ngau(hat) { let s = hat; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  // ---------- bánh xe ----------
  function banh(r, day, nan, mau) {
    const g = new Gom();
    g.them(new THREE.TorusGeometry(r - day * 0.42, day * 0.46, 14, 40).scale(1, 1, 1.15).rotateY(Math.PI / 2), 0x14161c);
    g.them(new THREE.CylinderGeometry(r * 0.68, r * 0.68, day * 0.5, 36, 1, true).rotateZ(Math.PI / 2), 0x9aa4b2);
    g.them(tru(r * 0.17, day * 0.7).rotateZ(Math.PI / 2), 0xd5dbe3);
    for (let i = 0; i < nan; i++) g.them(hop(day * 0.42, r * 0.56, r * 0.13, 0, r * 0.38, 0).rotateX(i / nan * Math.PI * 2), mau || 0xd5dbe3);
    return g.luoi(VL.son);
  }

  // ---------- xe tự lái ----------
  function xeHoi(o) {
    o = Object.assign({ son: 0xf4f7fb, camBien: true }, o);
    const n = new THREE.Group(), s = new Gom(), k = new Gom(), m = new Gom();
    const bx = 1.36, rb = 0.4;
    s.them(dun((h) => { // thân dưới, chừa hai hốc bánh
      h.moveTo(-2.02, 0.3); h.quadraticCurveTo(-2.16, 0.32, -2.17, 0.52); h.quadraticCurveTo(-2.16, 0.74, -1.95, 0.8);
      h.quadraticCurveTo(-1.5, 0.93, -0.98, 0.95); h.lineTo(1.62, 0.99); h.quadraticCurveTo(2.02, 1.0, 2.08, 0.84); h.lineTo(2.12, 0.5); h.quadraticCurveTo(2.1, 0.32, 1.98, 0.3);
      h.lineTo(bx + rb, 0.3); h.absarc(bx, 0.33, rb, 0, Math.PI, false); h.lineTo(-bx + rb, 0.3); h.absarc(-bx, 0.33, rb, 0, Math.PI, false); h.lineTo(-2.02, 0.3);
    }, 1.82, 0.09), o.son);
    m.them(hop(1.5, 0.3, 4.0, 0, 0.36, 0), 0x1b1f2a); // gầm
    k.them(dun((h) => { h.moveTo(-1.08, 0.94); h.quadraticCurveTo(-0.62, 1.34, -0.3, 1.42); h.quadraticCurveTo(0.35, 1.5, 0.95, 1.4); h.quadraticCurveTo(1.5, 1.24, 1.74, 0.96); h.closePath(); }, 1.52, 0.1), 0x1c2a44);
    s.them(dun((h) => { h.moveTo(-0.36, 1.44); h.quadraticCurveTo(0.35, 1.545, 1.02, 1.42); h.lineTo(1.02, 1.46); h.quadraticCurveTo(0.35, 1.6, -0.36, 1.485); h.closePath(); }, 1.36, 0.03), o.son); // nóc
    [-1, 1].forEach((d) => {
      s.them(khuc(0.028, V(d * 0.72, 0.99, -1.0), V(d * 0.66, 1.46, -0.3)), o.son); s.them(khuc(0.028, V(d * 0.72, 1.0, 1.68), V(d * 0.66, 1.44, 0.98)), o.son); // trụ kính
      m.them(hop(0.03, 0.4, 0.07, d * 0.755, 1.2, 0.34), 0x111520);
      m.them(hop(0.012, 0.52, 0.012, d * 0.912, 0.68, -0.72), 0x8b97a8); m.them(hop(0.012, 0.56, 0.012, d * 0.912, 0.7, 0.33), 0x8b97a8); // khe cửa
      s.them(hopBo(0.03, 0.035, 0.2, 0.012, d * 0.922, 0.84, 0.12), 0xcbd5e1); s.them(hopBo(0.03, 0.035, 0.2, 0.012, d * 0.922, 0.85, 1.0), 0xcbd5e1);
      s.them(cau(0.1, d * 1.0, 1.02, -0.78, 1.15, 0.75, 0.7), o.son); m.them(hop(0.12, 0.03, 0.05, d * 0.9, 0.98, -0.8), 0x111520);
      m.them(hop(0.08, 0.1, 1.9, d * 0.87, 0.33, 0), 0x1b1f2a);
    });
    m.them(hopBo(1.25, 0.16, 0.06, 0.025, 0, 0.42, -2.24), 0x161a24); // hốc gió
    m.them(hop(0.5, 0.12, 0.02, 0, 0.62, 2.215), 0xf8fafc);
    m.them(hopBo(1.3, 0.14, 0.06, 0.025, 0, 0.4, 2.18), 0x161a24);
    n.add(s.luoi(VL.son), k.luoi(VL.kinh), m.luoi(VL.mo));
    const den = (mau) => new THREE.MeshStandardMaterial({ color: mau, emissive: mau, emissiveIntensity: 0.25, roughness: 0.3 });
    n.den = { pha: den(0xfdf6d8), hau: den(0xdc2626), nhay: den(0xf59e0b) };
    const lg = (g, mt) => { const x = new THREE.Mesh(g, mt); n.add(x); };
    [-1, 1].forEach((d) => {
      lg(hopBo(0.42, 0.1, 0.1, 0.035, d * 0.62, 0.7, -2.18).applyMatrix4(new THREE.Matrix4()), n.den.pha);
      lg(hopBo(0.36, 0.1, 0.08, 0.03, d * 0.66, 0.83, 2.14), n.den.hau);
      lg(hopBo(0.1, 0.07, 0.08, 0.025, d * 0.86, 0.6, -2.08), n.den.nhay); lg(hopBo(0.12, 0.07, 0.06, 0.022, d * 0.8, 0.71, 2.17), n.den.nhay);
    });
    n.banh = [[-0.8, -bx], [0.8, -bx], [-0.8, bx], [0.8, bx]].map(([x, z]) => { const b = banh(0.335, 0.2, 5); b.position.set(x, 0.335, z); n.add(b); return b; });
    if (o.camBien) {
      const c = new Gom();
      c.them(hopBo(0.7, 0.07, 0.42, 0.03, 0, 1.58, 0.2), 0x334155); c.them(tru(0.17, 0.05, 0, 1.64, 0.2, 40), 0xcbd5e1); c.them(tru(0.16, 0.19, 0, 1.76, 0.2, 40), 0x151b30); c.them(tru(0.17, 0.05, 0, 1.88, 0.2, 40), 0xcbd5e1);
      c.them(hopBo(0.16, 0.08, 0.1, 0.02, 0, 1.4, -0.46), 0x0f172a); c.them(tru(0.025, 0.03, 0, 0, 0, 16).rotateX(Math.PI / 2).translate(0, 1.4, -0.52), 0x60a5fa); // camera sau kính lái
      c.them(hopBo(0.22, 0.12, 0.05, 0.02, 0, 0.55, -2.27), 0x334155); // radar ở cản trước
      n.add(c.luoi(VL.son));
      n.matLidar = new THREE.Mesh(new THREE.CylinderGeometry(0.163, 0.163, 0.09, 12, 1, true, -0.35, 0.7).translate(0, 1.76, 0.2), new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide }));
      n.add(n.matLidar);
    }
    n.lan = (s2) => n.banh.forEach((b) => { b.rotation.x -= s2 / 0.335; });
    return n;
  }

  // ---------- người ----------
  const DA = 0xf0bd86;
  function dauNguoi(g, y, o) { // đầu nhìn về -z
    g.them(cau(0.128, 0, y, 0, 0.94, 1.08, 1), DA);
    g.them(cau(0.02, 0, y - 0.015, -0.128), 0xe3a970);
    [-1, 1].forEach((d) => { g.them(cau(0.03, d * 0.122, y - 0.005, 0.01, 0.5, 1, 0.8), 0xe3a970); g.them(cau(0.0155, d * 0.046, y + 0.02, -0.117), 0x1b2030); });
    if (o.toc) { g.them(new THREE.SphereGeometry(0.143, 28, 16, 0, Math.PI * 2, 0, 1.78).scale(0.96, 1.06, 1).rotateX(0.62).translate(0, y + 0.012, 0.01), o.toc); if (o.duoi) g.them(khuc(0.05, V(0, y + 0.03, 0.14), V(0, y - 0.2, 0.2)), o.toc); }
    if (o.non) { g.them(new THREE.ConeGeometry(0.27, 0.17, 40, 1, true).translate(0, y + 0.15, 0), 0xead9ab); g.them(new THREE.CircleGeometry(0.262, 40).rotateX(Math.PI / 2).translate(0, y + 0.068, 0), 0xc9b27c); }
  }
  function nguoi(o) {
    o = Object.assign({ ao: 0x2563eb, quan: 0x334155, giay: 0xf8fafc, toc: 0x1e2433, balo: 0xf59e0b }, o);
    const n = new THREE.Group(), th = new Gom();
    th.them(cau(0.175, 0, 0.93, 0, 1, 0.72, 0.76), o.quan);
    th.them(new THREE.CapsuleGeometry(0.165, 0.27, 8, 26).scale(1.12, 1, 0.76).translate(0, 1.18, 0), o.ao);
    th.them(tru(0.05, 0.1, 0, 1.43, 0), DA);
    dauNguoi(th, 1.57, o);
    if (o.balo) { th.them(hopBo(0.27, 0.36, 0.15, 0.05, 0, 1.2, 0.2), o.balo); th.them(hopBo(0.19, 0.14, 0.05, 0.02, 0, 1.13, 0.29), o.balo); [-1, 1].forEach((d) => th.them(khuc(0.018, V(d * 0.11, 1.36, -0.09), V(d * 0.11, 1.1, -0.125)), 0x1e293b)); }
    n.than = new THREE.Group(); n.than.add(th.luoi(VL.mo)); n.add(n.than);
    const chi = (cha, x, y, r1, L1, m1, r2, L2, m2, cuoi) => {
      const a = new THREE.Group(), b = new THREE.Group(), g1 = new Gom(), g2 = new Gom();
      a.position.set(x, y, 0); b.position.set(0, -L1, 0);
      g1.them(khuc(r1, V(0, 0, 0), V(0, -L1, 0)), m1); g2.them(khuc(r2, V(0, 0, 0), V(0, -L2, 0)), m2); cuoi(g2, L2);
      a.add(g1.luoi(VL.mo), b); b.add(g2.luoi(VL.mo)); cha.add(a);
      return { a, b };
    };
    const chan = [-1, 1].map((d) => chi(n, d * 0.088, 0.9, 0.082, 0.4, o.quan, 0.064, 0.38, o.quan, (g, L) => g.them(hopBo(0.1, 0.085, 0.25, 0.04, 0, -L - 0.055, -0.045), o.giay)));
    const tay = [-1, 1].map((d) => { const c = chi(n.than, d * 0.215, 1.34, 0.054, 0.25, o.ao, 0.042, 0.23, o.tayDai ? o.ao : DA, (g, L) => g.them(cau(0.05, 0, -L - 0.035, 0, 0.75, 1.15, 0.95), DA)); c.a.rotation.z = d * 0.12; return c; });
    n.buoc = (p, manh) => { // p: pha bước chân; manh 0..1
      [0, 1].forEach((i) => {
        const x = Math.sin(p + i * Math.PI);
        chan[i].a.rotation.x = x * 0.52 * manh; chan[i].b.rotation.x = -Math.max(0, Math.sin(p + i * Math.PI + 1.9)) * 0.95 * manh - 0.03;
        tay[i].a.rotation.x = -x * 0.5 * manh; tay[i].b.rotation.x = (0.25 + 0.3 * Math.max(0, -x)) * manh + 0.12;
      });
      n.than.position.y = -Math.abs(Math.sin(p)) * 0.03 * manh; n.than.rotation.x = -0.05 * manh;
    };
    n.buoc(0, 0);
    return n;
  }

  // ---------- xe tay ga, có hoặc không người lái ----------
  function xeMay(o) {
    o = Object.assign({ mau: 0xdc2626, nguoi: true, thung: 0x0ea5e9, ao: 0x16a34a, mu: 0xfacc15 }, o);
    const n = new THREE.Group(), s = new Gom(), m = new Gom();
    s.them(khuc(0.032, V(0, 0.27, -0.66), V(0, 0.95, -0.42)), 0x9aa4b2);
    s.them(cau(0.3, 0, 0.36, -0.64, 0.32, 0.42, 0.95), o.mau); // chắn bùn trước
    s.them(dun((h) => { h.moveTo(-0.44, 1.0); h.quadraticCurveTo(-0.63, 0.86, -0.52, 0.55); h.quadraticCurveTo(-0.46, 0.38, -0.3, 0.32); h.lineTo(-0.27, 0.38); h.quadraticCurveTo(-0.4, 0.48, -0.42, 0.62); h.quadraticCurveTo(-0.44, 0.86, -0.34, 0.98); h.closePath(); }, 0.44, 0.05), o.mau); // yếm
    s.them(cau(0.13, 0, 1.0, -0.42, 1.25, 0.72, 0.95), o.mau);
    m.them(hopBo(0.32, 0.07, 0.52, 0.03, 0, 0.33, -0.08), 0x2b3140); // sàn để chân
    s.them(dun((h) => { h.moveTo(0.1, 0.34); h.quadraticCurveTo(0.08, 0.66, 0.2, 0.71); h.lineTo(0.72, 0.8); h.quadraticCurveTo(0.96, 0.84, 1.0, 0.74); h.quadraticCurveTo(0.86, 0.56, 0.62, 0.52); h.quadraticCurveTo(0.42, 0.36, 0.3, 0.33); h.closePath(); }, 0.32, 0.06), o.mau); // thân sau
    m.them(cau(0.4, 0, 0.82, 0.48, 0.38, 0.17, 1), 0x1c202b); // yên
    m.them(khuc(0.017, V(-0.32, 1.06, -0.34), V(0.32, 1.06, -0.34)), 0x1c202b);
    [-1, 1].forEach((d) => { m.them(khuc(0.026, V(d * 0.22, 1.06, -0.34), V(d * 0.33, 1.05, -0.32)), 0x1c202b); m.them(khuc(0.008, V(d * 0.2, 1.07, -0.36), V(d * 0.27, 1.24, -0.38)), 0x1c202b); m.them(cau(0.06, d * 0.28, 1.27, -0.38, 1, 0.75, 0.3), 0x1c202b); });
    m.them(khuc(0.055, V(0.19, 0.3, 0.35), V(0.2, 0.36, 0.86)), 0x566173); m.them(hop(0.05, 0.12, 0.5, -0.13, 0.27, 0.45), 0x39404f);
    m.them(hop(0.19, 0.14, 0.015, 0, 0.56, 0.93).rotateX(0), 0xf8fafc);
    n.add(s.luoi(VL.son));
    n.denHau = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.4 });
    n.denPha = new THREE.MeshStandardMaterial({ color: 0xfff6d5, emissive: 0xfff1bf, emissiveIntensity: 0.4 });
    n.add(new THREE.Mesh(cau(0.07, 0, 0.77, 0.97, 1.5, 0.7, 0.6), n.denHau), new THREE.Mesh(cau(0.075, 0, 1.0, -0.52, 1.4, 0.8, 0.6), n.denPha));
    n.banh = [-0.68, 0.66].map((z) => { const b = banh(0.27, 0.13, 5, 0x5d6878); b.position.set(0, 0.27, z); n.add(b); return b; });
    if (o.nguoi) {
      m.them(cau(0.17, 0, 0.98, 0.34, 1, 0.75, 0.85), 0x1f2a44);
      m.them(khuc(0.158, V(0, 1.1, 0.33), V(0, 1.38, 0.25), 24).translate(0, 0, 0), o.ao);
      [-1, 1].forEach((d) => {
        m.them(khuc(0.085, V(d * 0.1, 0.96, 0.27), V(d * 0.15, 0.88, -0.12)), 0x1f2a44); m.them(khuc(0.064, V(d * 0.15, 0.88, -0.12), V(d * 0.12, 0.47, -0.02)), 0x1f2a44); m.them(hopBo(0.095, 0.08, 0.25, 0.035, d * 0.12, 0.41, -0.08), 0xf8fafc);
        m.them(khuc(0.056, V(d * 0.2, 1.42, 0.22), V(d * 0.29, 1.2, 0.02)), o.ao); m.them(khuc(0.042, V(d * 0.29, 1.2, 0.02), V(d * 0.27, 1.1, -0.28)), DA); m.them(cau(0.048, d * 0.27, 1.09, -0.31), DA);
      });
      m.them(tru(0.05, 0.1, 0, 1.54, 0.21), DA); m.dat(0, 0, 0.21); dauNguoi(m, 1.67, {}); m.dat(0, 0, 0); // phần đầu dựng quanh gốc nên dời ra sau
      n.nguoi = true;
      const h = new Gom();
      h.them(new THREE.SphereGeometry(0.162, 32, 18, 0, Math.PI * 2, 0, 1.68).rotateX(0.2).translate(0, 1.7, 0.215), o.mu);
      h.them(hopBo(0.2, 0.018, 0.1, 0.008, 0, 1.73, 0.035), 0x1c202b); h.them(khuc(0.009, V(-0.12, 1.66, 0.19), V(0, 1.53, 0.12)), 0x1c202b); h.them(khuc(0.009, V(0.12, 1.66, 0.19), V(0, 1.53, 0.12)), 0x1c202b);
      n.add(h.luoi(VL.son));
      if (o.thung) { const t = new Gom(); t.them(hopBo(0.44, 0.42, 0.4, 0.04, 0, 1.12, 0.78), o.thung); t.them(hop(0.445, 0.03, 0.405, 0, 1.22, 0.78), 0xf8fafc); n.add(t.luoi(VL.son)); }
    }
    n.add(m.luoi(VL.mo));
    n.lan = (x) => n.banh.forEach((b) => { b.rotation.x -= x / 0.27; });
    return n;
  }

  // ---------- đèn giao thông có số đếm ngược ----------
  function denGiaoThong() {
    const n = new THREE.Group(), g = new Gom(), DEN = { do: 0xef4444, vang: 0xfbbf24, xanh: 0x22c55e };
    g.them(tru(0.17, 0.5, 0, 0.25, 0), 0x64748b); g.them(tru(0.085, 5.7, 0, 2.85, 0), 0x94a3b8); g.them(khuc(0.06, V(0, 5.5, 0), V(-3.0, 5.72, 0)), 0x94a3b8);
    const m = {}; Object.entries(DEN).forEach(([k, c]) => { m[k] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0, roughness: 0.4 }); });
    const cv = document.createElement("canvas"); cv.width = cv.height = 128; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const soMat = new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
    const hopDen = (x, y, k) => { // mặt đèn quay về phía xe (+z)
      g.them(hopBo(0.42 * k, 1.62 * k, 0.24, 0.05, x, y, 0), 0x1b1f2a);
      ["do", "vang", "xanh"].forEach((c, i) => {
        const yy = y + (0.5 - i * 0.34) * k * 1.0 + 0.0;
        n.add(new THREE.Mesh(new THREE.SphereGeometry(0.13 * k, 24, 12).scale(1, 1, 0.45).translate(x, yy, 0.12), m[c]));
        g.them(new THREE.CylinderGeometry(0.15 * k, 0.15 * k, 0.2, 24, 1, true, Math.PI * 0.5, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI).translate(x, yy, 0.2), 0x1b1f2a);
      });
      n.add(new THREE.Mesh(new THREE.PlaneGeometry(0.3 * k, 0.3 * k).translate(x, y - 0.57 * k, 0.125), soMat));
    };
    hopDen(-2.85, 5.0, 1.15); hopDen(-0.0, 3.0, 0.8);
    g.them(hop(0.1, 0.5, 0.1, -2.85, 5.75, 0), 0x94a3b8);
    const v = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide });
    n.add(g.luoi(v));
    let cu = "";
    n.mat = m;
    n.dat = (mau, so) => {
      const k = mau + so; if (k === cu) return; cu = k;
      Object.entries(m).forEach(([c, x]) => { x.emissiveIntensity = c === mau ? 2.6 : 0; x.color.set(c === mau ? DEN[c] : { do: 0x4a1a1f, vang: 0x4a3a16, xanh: 0x173a26 }[c]); });
      const c = cv.getContext("2d"); c.fillStyle = "#0b0f18"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#" + DEN[mau].toString(16).padStart(6, "0"); c.font = "700 92px 'JetBrains Mono', monospace"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(so, 64, 70); t.needsUpdate = true;
    };
    n.dat("do", 9);
    return n;
  }
  function bienBao(so) {
    const n = new THREE.Group(), g = new Gom();
    g.them(tru(0.045, 2.9, 0, 1.45, 0), 0xcbd5e1); g.them(tru(0.43, 0.03, 0, 0, 0, 48).rotateX(Math.PI / 2).translate(0, 2.55, 0.05), 0x94a3b8);
    n.add(g.luoi(VL.mo));
    const t = anh(256, 256, (c) => { c.fillStyle = "#dc2626"; c.beginPath(); c.arc(128, 128, 127, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(128, 128, 94, 0, 7); c.fill(); c.fillStyle = "#111827"; c.font = "800 116px Inter, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(so, 128, 136); });
    n.mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.05 });
    n.add(new THREE.Mesh(new THREE.CircleGeometry(0.43, 48).translate(0, 2.55, 0.07), n.mat));
    return n;
  }

  // ---------- nhà phố ----------
  const BANG = [["PHỞ BÒ", "#b91c1c", "#fde68a"], ["CÀ PHÊ", "#5b3a21", "#fef3c7"], ["TẠP HÓA", "#1d4ed8", "#ffffff"], ["BÁNH MÌ", "#f59e0b", "#7c2d12"], ["SỬA XE", "#0f766e", "#ffffff"], ["NHÀ THUỐC", "#15803d", "#ffffff"], ["TRÀ SỮA", "#db2777", "#ffffff"], ["HOA TƯƠI", "#7c3aed", "#fef9c3"]];
  const matBang = new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.05, map: anh(1024, 1024, (c) => BANG.forEach(([chu, nen, mau], i) => {
    const x = (i % 2) * 512, y = Math.floor(i / 2) * 256; c.fillStyle = nen; c.fillRect(x, y, 512, 256); c.strokeStyle = mau; c.lineWidth = 8; c.strokeRect(x + 14, y + 18, 484, 220);
    c.fillStyle = mau; c.font = "800 96px 'Be Vietnam Pro', Inter, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(chu, x + 256, y + 136, 450); })) });
  matBang.emissiveMap = matBang.map;
  /* dãy nhà: g khối tường, k kính, s cửa sổ sáng đêm, b bảng hiệu. Mỗi nhà mặt tiền ở z = 0, quay về +z */
  function motNha(G, x, z, ry, o, rnd) {
    const { g, k, s, b } = G, w = o.w, T = o.tang, H1 = 3.7, H = 3.2, cao = H1 + H * T;
    [g, k, s, b].forEach((q) => q.dat(x, 0, z, ry));
    const nhat = new THREE.Color(o.mau).lerp(new THREE.Color(0xffffff), 0.55).getHex();
    g.them(hop(w - 0.04, cao, 9, 0, cao / 2, -4.5), o.mau);
    g.them(hop(w, 0.35, 0.25, 0, cao + 0.1, -0.02), nhat); g.them(hop(0.16, 0.6, 9, -w / 2 + 0.08, cao + 0.25, -4.5), nhat); g.them(hop(0.16, 0.6, 9, w / 2 - 0.08, cao + 0.25, -4.5), nhat);
    // tầng trệt: cửa hàng mở
    g.them(hop(w - 0.5, 2.75, 0.06, 0, 1.38, 0.02), 0x2a3040); s.them(new THREE.PlaneGeometry(w - 0.7, 2.5).translate(0, 1.3, 0.06), 0xffd58a);
    k.them(new THREE.PlaneGeometry(w - 0.7, 2.5).translate(0, 1.3, 0.055), 0x3a4a66);
    [-1, 1].forEach((d) => g.them(hop(0.28, 3.1, 0.3, d * (w / 2 - 0.16), 1.55, 0.06), nhat));
    for (let i = 0; i < 3; i++) g.them(hop(0.5 + rnd() * 0.4, 0.5 + rnd() * 0.5, 0.4, -w / 2 + 1 + i * (w - 1.6) / 2.4, 0.4, 0.35), [0xf97316, 0x38bdf8, 0xfacc15, 0xf43f5e, 0x34d399][Math.floor(rnd() * 5)]);
    const soc = 8; // mái hiên sọc
    for (let i = 0; i < soc; i++) g.them(hop((w - 0.3) / soc, 0.05, 1.35).rotateX(0.32).translate(-w / 2 + 0.15 + (i + 0.5) * (w - 0.3) / soc, 2.82, 0.68), i % 2 ? 0xf8fafc : o.hien);
    g.them(hop(w - 0.3, 0.85, 0.14, 0, 3.45, 0.1), 0x334155);
    const q = o.bang, pl = new THREE.PlaneGeometry(w - 0.44, 0.74).translate(0, 3.45, 0.18), uv = pl.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setXY(i, (q % 2 + uv.getX(i)) / 2, 1 - (Math.floor(q / 2) + 1 - uv.getY(i)) / 4);
    b.them(pl, 0xffffff);
    for (let t = 0; t < T; t++) {
      const y = H1 + t * H + 0.25, bc = (t + o.kieu) % 2 === 0, sg = rnd() < 0.55;
      g.them(hop(w + 0.06, 0.12, 0.2, 0, y - 0.02, 0.04), nhat);
      if (bc) { // ban công, cửa kính
        g.them(hop(w - 0.5, 0.14, 1.0, 0, y + 0.05, 0.5), nhat); g.them(hop(1.9, 2.3, 0.08, 0, y + 1.25, 0.03), 0xf1f5f9);
        [-1, 1].forEach((d) => { k.them(new THREE.PlaneGeometry(0.82, 2.1).translate(d * 0.45, y + 1.23, 0.08), 0x4b6a93); if (sg) s.them(new THREE.PlaneGeometry(0.82, 2.1).translate(d * 0.45, y + 1.23, 0.085), 0xffcf85); });
        g.them(hop(w - 0.5, 0.05, 0.05, 0, y + 1.02, 0.97), 0x39404f); [-1, 1].forEach((d) => g.them(hop(0.05, 0.05, 0.95, d * (w / 2 - 0.27), y + 1.02, 0.5), 0x39404f));
        for (let i = 0; i <= 12; i++) g.them(hop(0.025, 0.9, 0.025, -w / 2 + 0.28 + i * (w - 0.56) / 12, y + 0.57, 0.97), 0x39404f);
        if (rnd() < 0.7) { const cx = (rnd() < 0.5 ? -1 : 1) * (w / 2 - 0.65); g.them(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 14).translate(cx, y + 0.26, 0.7), 0xc2673a); g.them(new THREE.IcosahedronGeometry(0.3, 2).translate(cx, y + 0.6, 0.7), 0x3f9b52); }
      } else { // hai cửa sổ
        [-1, 1].forEach((d) => {
          const cx = d * w * 0.24; g.them(hop(1.16, 1.6, 0.1, cx, y + 1.35, 0.02), 0xf8fafc); k.them(new THREE.PlaneGeometry(0.98, 1.42).translate(cx, y + 1.35, 0.075), 0x4b6a93);
          if (rnd() < 0.55) s.them(new THREE.PlaneGeometry(0.98, 1.42).translate(cx, y + 1.35, 0.08), rnd() < 0.8 ? 0xffd08a : 0xcfe6ff);
          g.them(hop(0.05, 1.42, 0.03, cx, y + 1.35, 0.09), 0xf8fafc); g.them(hop(1.3, 0.09, 0.24, cx, y + 0.52, 0.1), nhat);
        });
        if (rnd() < 0.6) { g.them(hopBo(0.8, 0.5, 0.3, 0.03, 0, y + 0.45, 0.2), 0xe2e8f0); g.them(tru(0.18, 0.02, 0, 0, 0, 24).rotateX(Math.PI / 2).translate(-0.12, y + 0.45, 0.36), 0x64748b); }
      }
    }
    if (o.goc) for (let t = 0; t < T; t++) for (let i = 0; i < 3; i++) { // nhà góc phố: cửa sổ ở vách bên
      const y = H1 + t * H + 1.55, z0 = -1.9 - i * 2.6, d = o.goc, sg = rnd() < 0.5;
      g.them(hop(0.1, 1.6, 1.16, d * w / 2, y, z0), 0xf8fafc); g.them(hop(0.26, 0.09, 1.3, d * (w / 2 + 0.08), y - 0.84, z0), nhat); g.them(hop(0.03, 1.42, 0.05, d * (w / 2 + 0.075), y, z0), 0xf8fafc);
      const pk = () => new THREE.PlaneGeometry(0.98, 1.42).rotateY(d * Math.PI / 2); k.them(pk().translate(d * (w / 2 + 0.06), y, z0), 0x4b6a93); if (sg) s.them(pk().translate(d * (w / 2 + 0.065), y, z0), 0xffd08a);
    }
    if (o.goc) { const d = o.goc; g.them(hop(0.1, 2.3, 5.6, d * (w / 2 + 0.02), 1.75, -4.4), nhat); const pg = new THREE.PlaneGeometry(5.3, 2.0).rotateY(d * Math.PI / 2).translate(d * (w / 2 + 0.09), 1.75, -4.4), u2 = pg.attributes.uv; for (let i = 0; i < 4; i++) u2.setXY(i, ((q + 1) % 2 + u2.getX(i)) / 2, 1 - (Math.floor(((q + 1) % 8) / 2) + 1 - u2.getY(i)) / 4); b.them(pg, 0xffffff); }
    if (o.bon) { g.them(tru(0.62, 1.3, w * 0.12, cao + 1.5, -2.4, 28), 0xcfd8e3); g.them(cau(0.62, w * 0.12, cao + 2.15, -2.4, 1, 0.35, 1), 0xb8c3d1); g.them(hop(1.3, 0.7, 1.3, w * 0.12, cao + 0.5, -2.4), 0x64748b); }
    else g.them(hop(w * 0.5, 1.9, 2.6, -w * 0.15, cao + 0.95, -4.5), nhat);
  }
  function cay(g, x, z, cao, rnd) {
    g.dat(x, 0, z, rnd() * 6);
    g.them(hop(1.0, 0.16, 1.0, 0, 0.2, 0), 0xb8a489); g.them(khuc(0.11, V(0, 0.2, 0), V(0.08, cao * 0.55, 0.05), 12), 0x7a5a3f); g.them(khuc(0.07, V(0.08, cao * 0.5, 0.05), V(0.6, cao * 0.75, 0.2), 10), 0x7a5a3f);
    const M = [0x3f9b52, 0x348a47, 0x55ad5f, 0x2f7d40];
    [[0, 0.82, 0, 0.95], [0.75, 0.78, 0.2, 0.75], [-0.7, 0.74, 0.15, 0.78], [0.1, 0.72, -0.75, 0.72], [0.05, 0.75, 0.75, 0.7], [0.1, 1.0, 0.05, 0.72]].forEach(([a, b, c, r], i) => g.them(new THREE.IcosahedronGeometry(r * (0.92 + rnd() * 0.2), 2).scale(1, 0.82, 1).translate(a, cao * b, c), M[i % 4]));
  }
  function xeBanhMi(g, x, z, ry) {
    g.dat(x, 0, z, ry);
    g.them(hopBo(1.5, 0.75, 0.7, 0.04, 0, 0.75, 0), 0xef4444); g.them(hop(1.52, 0.06, 0.74, 0, 1.15, 0), 0xf8fafc); g.them(hopBo(1.2, 0.42, 0.5, 0.03, 0, 1.38, 0), 0xbfe3f5);
    for (let i = 0; i < 5; i++) g.them(khuc(0.055, V(-0.42 + i * 0.2, 1.3, 0.1), V(-0.34 + i * 0.2, 1.3, 0.27), 10), 0xd9953f);
    [-0.55, 0.55].forEach((d) => g.them(new THREE.TorusGeometry(0.22, 0.04, 8, 24).translate(d, 0.26, 0.36), 0x1c202b));
    g.them(tru(0.025, 1.7, 0.3, 2.0, -0.25), 0x94a3b8);
    for (let i = 0; i < 8; i++) g.them(new THREE.ConeGeometry(1.25, 0.5, 3, 1, true, i * Math.PI / 4, Math.PI / 4).translate(0.3, 2.85, -0.25), i % 2 ? 0xf8fafc : 0x2563eb);
  }
  return { V, Gom, VL, hop, tru, cau, khuc, hopBo, dun, anh, ngau, xeHoi, nguoi, xeMay, denGiaoThong, bienBao, motNha, cay, xeBanhMi, matBang, SO_BANG: BANG.length };
}
