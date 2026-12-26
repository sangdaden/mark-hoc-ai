/* Con phố 3D dùng chung cho ba phần "Đo bằng ánh sáng", "Con phố 4 kiểu trời", "Thử thách" (mô hình ở cam-bien-vat.js, bảng điều khiển ở cam-bien-canh.js).
   Một ngã tư thật theo tỉ lệ mét, bốn kiểu trời, và ba cách nhìn của cảm biến dựng lại từ chính cảnh đó:
   - LiDAR: chụp độ sâu quanh xe vào một ảnh nhỏ (4 hướng) rồi đặt từng chấm theo góc bắn của từng tia, nên chấm nằm đúng chỗ tia chạm.
   - Camera: vẽ cảnh từ kính lái rồi thêm nhiễu hạt, nhòe, giọt nước theo thời tiết.
   - Radar: chùm chấm thưa quanh vật, kèm mũi tên tốc độ lại gần hay ra xa.
   Lớp vẽ (layers): 0 vật rắn (LiDAR thấy), 1 chỉ để nhìn (trời, quầng sáng, mưa), 2 LiDAR, 3 radar, 4 xe của mình, 5 khung hộp. */
import { taoVat } from "./cam-bien-vat.js?v=dev";

export function taoPho(ctx) {
  const { THREE, renderer } = ctx, A = taoVat(THREE), { V, Gom, VL, hop, tru, khuc, anh } = A;
  const LOP = { canh: 1, lidar: 2, radar: 3, xe: 4, khung: 5 };
  const dat = (o, l) => { o.traverse((x) => x.layers.set(l)); return o; };
  const scene = new THREE.Scene();
  const rnd = A.ngau(11);

  // ---------- mặt đất, đường, vỉa hè ----------
  const nenDuong = anh(512, 512, (c) => {
    c.fillStyle = "#5b616d"; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) { const s = 70 + rnd() * 60; c.fillStyle = `rgba(${s},${s + 4},${s + 12},.45)`; c.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * 2); }
    for (let i = 0; i < 5; i++) { c.strokeStyle = "rgba(40,44,54,.35)"; c.lineWidth = 1.5; c.beginPath(); let x = rnd() * 512, y = rnd() * 512; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 90; y += rnd() * 50; c.lineTo(x, y); } c.stroke(); }
  }, [1, 1]);
  const gach = anh(256, 256, (c) => { c.fillStyle = "#d9cbb2"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const s = 205 + rnd() * 22; c.fillStyle = `rgb(${s},${s - 14},${s - 40})`; c.fillRect(i * 64 + 1.5, k * 64 + 1.5, 61, 61); } }, [1, 1]);
  const matDuong = new THREE.MeshStandardMaterial({ map: nenDuong, roughness: 0.95 }), matHe = new THREE.MeshStandardMaterial({ map: gach, roughness: 0.9 });
  const matCo = new THREE.MeshStandardMaterial({ color: 0xb7c48a, roughness: 1 });
  function uvMet(g, k) { // toạ độ ảnh theo mét để mặt nào cũng cùng cỡ vân
    const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / k, p.getZ(i) / k); return g;
  }
  const phang = (w, d, x, y, z) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z);
  const them = (g, m, cha) => { const o = new THREE.Mesh(g, m); o.receiveShadow = true; (cha || scene).add(o); return o; };
  const phoThi = new THREE.Group(), dongQue = new THREE.Group(); scene.add(phoThi, dongQue);
  const co = them(phang(700, 700, 0, -0.04, 0), matCo);
  them(uvMet(phang(12, 260, 0, 0, -60), 6), matDuong); them(uvMet(phang(160, 12, 0, 0.004, 0), 6), matDuong, phoThi);
  [-1, 1].forEach((x) => [-1, 1].forEach((z) => {
    const dai = z > 0 ? 64 : 180;
    const g1 = new THREE.BoxGeometry(4.5, 0.32, dai).translate(x * 8.25, 0, z * (6 + dai / 2)), g2 = new THREE.BoxGeometry(70, 0.32, 4.5).translate(x * 45.5, 0, z * 8.25);
    [g1, g2].forEach((g) => { const o = them(uvMet(g, 2.4), matHe, phoThi); o.castShadow = false; });
  }));
  const vach = new Gom(), TR = 0xf4f6f8, VG = 0xf5b921, vachPho = new Gom();
  for (let z = 58; z > -186; z -= 6) { if (Math.abs(z) < 13) continue; [-3, 3].forEach((x) => vach.them(phang(0.14, 2.4, x, 0.014, z), TR)); }
  [[36, 48], [-98, 172]].forEach(([z, d]) => [-0.14, 0.14].forEach((x) => vach.them(phang(0.11, d, x, 0.014, z), VG)));
  [-5.75, 5.75].forEach((x) => [[36, 48], [-98, 172]].forEach(([z, d]) => vach.them(phang(0.12, d, x, 0.014, z), TR)));
  for (let i = 0; i < 13; i++) { const x = -5.4 + i * 0.9; [8.3, -8.3].forEach((z) => vachPho.them(phang(0.46, 2.7, x, 0.016, z), TR)); [8.3, -8.3].forEach((z) => vachPho.them(phang(2.7, 0.46, z, 0.018, x), TR)); }
  vachPho.them(phang(5.7, 0.32, 3, 0.016, 10.6), TR); vachPho.them(phang(5.7, 0.32, -3, 0.016, -10.6), TR);
  const matVach = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  scene.add(vach.luoi(matVach, false)); phoThi.add(vachPho.luoi(matVach, false));

  // ---------- nhà, cây, cột điện, đồ trên vỉa hè ----------
  const G = { g: new Gom(), k: new Gom(), s: new Gom(), b: new Gom() }, MAU_NHA = [0xf6c667, 0x8ecae6, 0xf4a698, 0xa7d7a9, 0xf3e3bf, 0xc9b6e4, 0xf7a072, 0xdfe7ee], HIEN = [0xdc2626, 0x2563eb, 0x15803d, 0xf59e0b];
  let dem = 0;
  const nha = (x, z, ry, w, goc) => { A.motNha(G, x, z, ry, { w, tang: 2 + Math.floor(rnd() * 3), mau: MAU_NHA[dem % 8], hien: HIEN[dem % 4], bang: (dem * 3) % A.SO_BANG, kieu: dem % 2, bon: rnd() < 0.5, goc }, rnd); dem++; };
  [-1, 1].forEach((x) => {
    for (let i = 0; i < 15; i++) nha(x * 10.5, -10.5 - 2.4 - i * 4.8, -x * Math.PI / 2, 4.76, i ? 0 : x);
    for (let i = 0; i < 8; i++) nha(x * 10.5, 10.5 + 2.4 + i * 4.8, -x * Math.PI / 2, 4.76, i ? 0 : -x);
    for (let i = 0; i < 4; i++) { nha(x * (22.2 + i * 4.8), -10.5, 0, 4.76); nha(x * (22.2 + i * 4.8), 10.5, Math.PI, 4.76); }
  });
  [-1, 1].forEach((x) => [15, 30, 44, -16, -29, -42, -56, -70].forEach((z, i) => A.cay(G.g, x * 9.1, z + x * 2.5, 5 + rnd() * 1.4, rnd)));
  A.xeBanhMi(G.g, -8.4, 12.6, Math.PI / 2); A.xeBanhMi(G.g, 8.3, -12.4, -Math.PI / 2);
  const DEN_DUONG = []; [-1, 1].forEach((x) => [24, -21, -44, -67].forEach((z, i) => DEN_DUONG.push([x * 6.55, z + (x > 0 ? 0 : 9), x])));
  DEN_DUONG.forEach(([x, z, d]) => { G.g.dat(x, 0, z, 0); G.g.them(tru(0.1, 7.6, 0, 3.8, 0, 14), 0x9aa4b2); G.g.them(khuc(0.05, V(0, 7.4, 0), V(-d * 2.1, 7.8, 0), 10), 0x9aa4b2); G.g.them(A.hopBo(0.75, 0.13, 0.3, 0.05, -d * 2.3, 7.8, 0), 0x64748b); });
  const luoiNha = G.g.luoi(VL.mo), luoiKinh = G.k.luoi(VL.kinh, false), cuaSang = G.s.luoi(VL.sang, false), bang = G.b.luoi(A.matBang, false);
  phoThi.add(luoiNha, luoiKinh, bang, dat(cuaSang, LOP.canh));
  const day = []; // dây điện võng giữa các cột
  [-1, 1].forEach((d) => { const c = DEN_DUONG.filter((q) => q[2] === d).sort((a, b) => b[1] - a[1]); for (let i = 0; i < c.length - 1; i++) for (let k = 0; k < 5; k++) for (let s = 0; s < 12; s++) [s, s + 1].forEach((q) => { const t = q / 12; day.push(c[i][0] + (k - 2) * 0.09, 6.9 - k * 0.13 - Math.sin(t * Math.PI) * (0.8 + k * 0.12), c[i][1] + (c[i + 1][1] - c[i][1]) * t); }); });
  const dayG = new THREE.BufferGeometry(); dayG.setAttribute("position", new THREE.Float32BufferAttribute(day, 3));
  phoThi.add(dat(new THREE.LineSegments(dayG, new THREE.LineBasicMaterial({ color: 0x2b3140 })), LOP.canh));
  // quốc lộ ngoài đồng: ruộng lúa, hàng cây, cọc cây số
  const Q = new Gom();
  for (let i = 0; i < 24; i++) [-1, 1].forEach((d) => { Q.dat(0, 0, 0, 0); Q.them(phang(26, 6.6, d * 21, -0.01, 40 - i * 7.4), i % 2 ? 0x86bf4f : 0x9ccc5c); });
  for (let i = 0; i < 15; i++) [-1, 1].forEach((d) => { if (i % 3 !== 1) A.cay(Q, d * 9.4, 46 - i * 11 + d * 3, 5.5 + rnd() * 1.5, rnd); });
  Q.dat(0, 0, 0, 0); for (let i = 0; i < 22; i++) [-1, 1].forEach((d) => { const z = 52 - i * 9; Q.them(hop(0.14, 0.95, 0.14, d * 6.7, 0.47, z), 0xf4f6f8); Q.them(hop(0.15, 0.2, 0.15, d * 6.7, 0.75, z), 0xdc2626); });
  dongQue.add(Q.luoi(VL.mo));

  // ---------- vật chuyển động và vật cảm biến phải đọc ----------
  const xe = A.xeHoi(); dat(xe, LOP.xe); scene.add(xe);
  const nguoi = A.nguoi({ ao: 0x2563eb, quan: 0x334155 }), xm = A.xeMay(), xanh = A.xeHoi({ son: 0x38a3e8, camBien: false }), den = A.denGiaoThong(), bien = A.bienBao("40");
  const co2 = A.nguoi({ ao: 0xf472b6, quan: 0x475569, toc: 0, non: true, balo: 0 });
  scene.add(nguoi, xm, bien); phoThi.add(xanh, den, co2);
  xanh.position.set(-3, 0, -13.4); xanh.rotation.y = Math.PI; den.position.set(7, 0, -7.2); bien.position.set(6.7, 0.1, 3.0); co2.position.set(7.4, 0.16, 11.5); co2.rotation.y = 1.9; co2.buoc(0.3, 0.12);
  bien.position.set(6.75, 0.1, 12.2);
  const DV = { // hộp bao (tâm so với gốc vật, kích thước)
    nguoi: { o: nguoi, c: V(0, 0.9, 0), s: V(0.75, 1.85, 0.75), mau: 0xfacc15 }, xe_may: { o: xm, c: V(0, 0.95, 0.1), s: V(0.85, 1.95, 2.1), mau: 0x38bdf8 },
    den: { o: den, c: V(-2.85, 5.0, 0.05), s: V(0.75, 2.05, 0.6), mau: 0xf87171 }, bien: { o: bien, c: V(0, 2.55, 0.05), s: V(0.95, 0.95, 0.25), mau: 0xf8fafc }, oto: { o: xanh, c: V(0, 0.8, 0), s: V(2.0, 1.65, 4.6), mau: 0x94a3b8 },
  };
  Object.values(DV).forEach((d) => { d.tam = V(0, 0, 0); });

  // ---------- trời, sáng ----------
  const uT = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, may: { value: 1 }, sao: { value: 0 }, t: { value: 0 } };
  const matTroi = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: uT,
    vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}",
    fragmentShader: `varying vec3 d;uniform vec3 a,b,c;uniform float may,sao,t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 m=mix(c,b,smoothstep(0.,.22,y));m=mix(m,a,smoothstep(.15,.75,y));
if(may>0.){vec2 p=v.xz/(y+.18)*1.5+t*.01;float k=n(p*1.3)*.55+n(p*2.7)*.3+n(p*5.6)*.15;m=mix(m,vec3(1.),smoothstep(.5,.78,k)*may*smoothstep(.03,.2,y));}
if(sao>0.){vec2 p=floor(v.xz/(y+.3)*120.);m+=vec3(step(.9965,h(p))*sao*smoothstep(.05,.3,y));}
gl_FragColor=vec4(m,1.);
#include <colorspace_fragment>
}` });
  const troi = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), matTroi); troi.frustumCulled = false; troi.renderOrder = -10; dat(troi, LOP.canh); scene.add(troi);
  const troiMT = new THREE.Scene(); const troi2 = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), matTroi); troiMT.add(troi2);
  const pm = new THREE.PMREMGenerator(renderer), KHO_MT = {};
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1), nang = new THREE.DirectionalLight(0xffffff, 1);
  nang.position.set(16, 30, 20); nang.target.position.set(0, 0, -4); nang.castShadow = true; nang.shadow.mapSize.set(2048, 2048); nang.shadow.normalBias = 0.04; nang.shadow.bias = -0.0004;
  Object.assign(nang.shadow.camera, { left: -26, right: 26, top: 34, bottom: -34, near: 1, far: 90 });
  const pha = new THREE.SpotLight(0xfff3d0, 0, 60, 0.42, 0.6, 1.1), d1 = new THREE.PointLight(0xffc877, 0, 26, 1.3), d2 = new THREE.PointLight(0xffc877, 0, 26, 1.3);
  d1.position.set(-4.2, 7.4, -5); d2.position.set(4.2, 7.4, 22);
  scene.add(hemi, nang, nang.target, pha, pha.target, d1, d2);
  [hemi, nang, pha, d1, d2].forEach((l) => l.layers.enableAll());

  // quầng sáng: đèn đường, đèn giao thông, đèn xe
  const tron = anh(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const mQ = (mau) => new THREE.MeshBasicMaterial({ map: tron, color: mau, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const mSp = (mau, co_) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tron, color: mau, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(co_); s.layers.set(LOP.canh); return s; };
  const vungSang = new THREE.Group(), matVung = mQ(0xffc877), matVet = mQ(0xffd9a0); phoThi.add(vungSang);
  DEN_DUONG.forEach(([x, z, d]) => { const o = new THREE.Mesh(phang(15, 15, x - d * 2.3, 0.03, z), matVung); o.renderOrder = 2; vungSang.add(o); const s = mSp(0xffd28a, 2.6); s.position.set(x - d * 2.3, 7.7, z); vungSang.add(s); });
  dat(vungSang, LOP.canh);
  const vetUot = new THREE.Group(); phoThi.add(vetUot); // vệt đèn loang trên đường ướt
  DEN_DUONG.forEach(([x, z, d]) => { const o = new THREE.Mesh(phang(1.5, 13, x - d * 2.4, 0.035, z + 4), matVet); o.renderOrder = 3; vetUot.add(o); });
  const matVetDen = mQ(0xef4444), vetDen = new THREE.Mesh(phang(1.7, 15, 4.1, 0.036, -2), matVetDen); vetDen.renderOrder = 3; vetUot.add(vetDen); dat(vetUot, LOP.canh);
  const quangDen = [mSp(0xef4444, 2.4), mSp(0xef4444, 1.7)]; phoThi.add(...quangDen);
  const quangPha = [-1, 1].map((d) => { const s = mSp(0xfff1c4, 1.5); s.position.set(d * 0.62, 0.7, -2.35); xanh.add(s); return s; });
  const quangHau = mSp(0xef4444, 0.9); quangHau.position.set(0, 0.77, 1.1); xm.add(quangHau);
  const chum = new THREE.Mesh(phang(5.4, 26, 0, 0.03, -15), mQ(0xfff0c8)); chum.renderOrder = 2; chum.layers.set(LOP.canh); xe.add(chum);

  // mưa: vạch rơi và chấm nước bắn trên mặt đường
  const tMua = { value: 0 }, SM = 2600, mp = new Float32Array(SM * 6), sp = new Float32Array(900 * 3);
  for (let i = 0; i < SM; i++) { const x = rnd() * 34, y = rnd() * 15, z = rnd() * 40; mp.set([x, y, z, x, y + 0.42 + rnd() * 0.3, z], i * 6); }
  for (let i = 0; i < 900; i++) sp.set([rnd(), rnd(), rnd()], i * 3);
  const muaG = new THREE.BufferGeometry(); muaG.setAttribute("position", new THREE.BufferAttribute(mp, 3));
  const mua = new THREE.LineSegments(muaG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tMua, o: { value: V(0, 0, 0) } },
    vertexShader: "uniform float t;uniform vec3 o;varying float k;void main(){vec3 p=position;float f=mod(p.y-t*13.,15.);bool d=gl_VertexID%2==1;float b=d?mod((p.y-.5)-t*13.,15.)+.5:f;p.y=b;p.x=mod(p.x-o.x,34.)+o.x-17.+p.y*.05;p.z=mod(p.z-o.z,40.)+o.z-34.;vec4 v=viewMatrix*vec4(p,1.);k=smoothstep(40.,3.,-v.z);gl_Position=projectionMatrix*v;}",
    fragmentShader: "varying float k;void main(){gl_FragColor=vec4(vec3(.86,.91,.97),.5*k);}" }));
  const ban = new THREE.BufferGeometry(); ban.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const batNuoc = new THREE.Points(ban, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tMua, px: { value: 1 } },
    vertexShader: "uniform float t,px;varying float k;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){float q=t*5.+position.z*9.;float i=floor(q);k=fract(q);vec3 p=vec3(mix(-6.,6.,h(position.xy+i)),.04+k*(1.-k)*.35,mix(-30.,22.,h(position.yz+i)));vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*.04/-v.z,1.,3.);}",
    fragmentShader: "varying float k;void main(){vec2 c=gl_PointCoord-.5;if(dot(c,c)>.25)discard;gl_FragColor=vec4(.9,.95,1.,.6*(1.-k));}" }));
  [mua, batNuoc].forEach((o) => { o.frustumCulled = false; o.layers.set(LOP.canh); scene.add(o); });

  /* bốn kiểu trời; toi = trời đã tối (đêm hoặc mưa buổi tối) */
  const TROI = {
    nang: { a: 0x2f94ea, b: 0x9ed6ff, c: 0xffefbf, may: 0.85, sao: 0, h: [0xe4f2ff, 0xd9c79a, 0.85], n: [0xfff0d2, 2.7], f: [0xe9f0e0, 0.0028], uot: 0, den: 0, co: 0xb9c98a },
    dem: { a: 0x050a1f, b: 0x0e1a3f, c: 0x2a3768, may: 0, sao: 1, h: [0x8fa6e6, 0x20243a, 0.32], n: [0x9db4ff, 0.22], f: [0x121a38, 0.009], uot: 0, den: 1, co: 0x2c3a2c },
    mua: { a: 0x55657a, b: 0x8493a5, c: 0xb4bec8, may: 0, sao: 0, h: [0xd2dce8, 0x8a8a86, 0.95], n: [0xdfe8f2, 0.3], f: [0x98a5b2, 0.02], uot: 1, den: 0.3, co: 0x7f9366 },
    muatoi: { a: 0x141c33, b: 0x25304c, c: 0x46526e, may: 0, sao: 0, h: [0x9fb0da, 0x2c3040, 0.42], n: [0xa9bbe6, 0.15], f: [0x2c3650, 0.019], uot: 1, den: 1, co: 0x3c4a3a },
    suong: { a: 0xb9c4cd, b: 0xc6d0d7, c: 0xd3dadd, may: 0, sao: 0, h: [0xeef3f6, 0xb9b8ad, 1.25], n: [0xffffff, 0.35], f: [0xcdd6da, 0.165], uot: 0, den: 0.25, co: 0xa4b088 },
  };
  scene.fog = new THREE.FogExp2(0xffffff, 0.01);
  const S = { tt: "nang", canh: "pho", dm: 1, denMau: "do" };
  function datTroi(tt, canh, tatDen) { // tatDen: đêm không đèn đường
    const T = TROI[tt]; S.tt = tt; S.canh = canh || "pho"; S.T = T;
    uT.a.value.set(T.a); uT.b.value.set(T.b); uT.c.value.set(T.c); uT.may.value = T.may; uT.sao.value = T.sao;
    hemi.color.set(T.h[0]); hemi.groundColor.set(T.h[1]); hemi.intensity = T.h[2] * (tatDen ? 0.55 : 1); nang.color.set(T.n[0]); nang.intensity = T.n[1];
    scene.fog.color.set(T.f[0]); scene.fog.density = T.f[1]; matCo.color.set(T.co);
    if (!KHO_MT[tt]) KHO_MT[tt] = pm.fromScene(troiMT, 0, 1, 100).texture;
    scene.environment = KHO_MT[tt];
    const pho = S.canh === "pho", dd = tatDen ? 0 : T.den; S.dd = dd;
    phoThi.visible = pho; dongQue.visible = !pho;
    matDuong.roughness = T.uot ? (tt === "muatoi" ? 0.42 : 0.22) : 0.95; matDuong.color.set(T.uot ? 0x8b93a3 : 0xffffff); matHe.roughness = T.uot ? 0.45 : 0.9; matHe.color.set(T.uot ? 0xb5b9bf : 0xffffff); matVach.roughness = T.uot ? 0.3 : 0.7;
    cuaSang.visible = dd > 0.2; VL.sang.color.setScalar(dd > 0.9 ? 0.95 : 0.6); A.matBang.emissiveIntensity = tatDen ? 0 : 0.04 + dd * 0.62;
    vungSang.visible = dd > 0.2; matVung.opacity = tt === "suong" ? 0 : dd * 0.34; vungSang.children.forEach((o) => { if (o.isSprite) o.material.opacity = tt === "suong" ? 0 : dd; });
    vetUot.visible = !!T.uot && dd > 0; matVet.opacity = dd * 0.24; matVetDen.opacity = 0.35 + dd * 0.55;
    d1.intensity = d2.intensity = dd > 0.9 && pho ? 62 : 0;
    const toi = tt === "dem" || tt === "muatoi"; pha.intensity = toi ? 95 : tt === "suong" ? 30 : tt === "mua" ? 16 : 0; chum.material.opacity = toi ? 0.2 : 0; chum.visible = toi;
    quangPha.forEach((s) => { s.material.opacity = tt === "nang" ? 0 : tt === "suong" ? 0 : 0.95; }); quangHau.material.opacity = tt === "nang" ? 0 : tt === "suong" ? 0 : 0.9;
    [xanh, xe].forEach((x) => { x.den.pha.emissiveIntensity = tt === "nang" ? 0.3 : 1.4; x.den.hau.emissiveIntensity = tt === "nang" ? 0.25 : 1.1; }); xm.denHau.emissiveIntensity = tt === "nang" ? 0.4 : 1.8;
    bien.mat.emissiveIntensity = toi ? 0.32 : 0.05; // biển phản quang hắt lại đèn pha
    mua.visible = batNuoc.visible = !!T.uot;
    renderer.shadowMap.needsUpdate = true;
  }

  // ---------- LiDAR ----------
  const CW = 512, CH = 352, TY = 0.688, GAN = 0.35, XA = 130;
  const atlas = new THREE.WebGLRenderTarget(CW * 2, CH * 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(CW * 2, CH * 2, THREE.UnsignedIntType) });
  atlas.scissorTest = true;
  const matSau = new THREE.MeshBasicMaterial({ colorWrite: false, fog: false, side: THREE.DoubleSide });
  const camSau = [0, 1, 2, 3].map((i) => { const c = new THREE.PerspectiveCamera(Math.atan(TY) * 360 / Math.PI, 1 / TY, GAN, XA); c.rotation.y = -i * Math.PI / 2; return c; });
  const HANG = 128, goc_ = [];
  for (let i = -225; i < 225; i++) goc_.push((i + 0.5) * 0.2); // trước mặt dày, hai bên và sau thưa hơn
  for (let i = 0; i < 336; i++) goc_.push(45 + (i + 0.5) * 270 / 336);
  const TIA = goc_.length * HANG, tp = new Float32Array(TIA * 3), th = new Float32Array(TIA);
  { let k = 0; goc_.forEach((g) => { for (let h = 0; h < HANG; h++) { const e = h < 88 ? -10 + h * 0.17 : h < 108 ? -10 - (h - 87) * 0.72 : 5 + (h - 107) * 0.55; tp.set([(g > 180 ? g - 360 : g) * Math.PI / 180, e * Math.PI / 180, rnd()], k * 3); th[k++] = e; } }); }
  const ldG = new THREE.BufferGeometry(); ldG.setAttribute("position", new THREE.BufferAttribute(tp, 3)); ldG.setAttribute("hang", new THREE.BufferAttribute(th, 1));
  const uL = { sau: { value: atlas.depthTexture }, goc: { value: [0, 1, 2, 3].map(() => V(0, 0, 0)) }, px: { value: 1 }, quet: { value: 0 }, xa: { value: 120 }, duc: { value: 0 }, nhieu: { value: 0 }, hat: { value: 0 }, che: { value: 0 }, hien: { value: 1 }, hangV: { value: 0 }, mo: { value: 1 }, dam: { value: 1 }, gan: { value: 0 } };
  const matDiem = new THREE.ShaderMaterial({ uniforms: uL, transparent: true, depthWrite: true, fog: false,
    vertexShader: `uniform sampler2D sau;uniform vec3 goc[4];uniform float px,dam,gan,quet,xa,duc,nhieu,hat,che,hien,hangV;attribute float hang;varying vec3 vm;varying float vo;
float h(float n){return fract(sin(n*91.345+hat)*47453.5453);}
vec3 dai(float k){vec3 a=vec3(1.,.86,.2),b=vec3(.16,.94,.66),c=vec3(.22,.74,1.),d=vec3(.55,.45,1.);return k<.33?mix(a,b,k*3.):k<.66?mix(b,c,(k-.33)*3.):mix(c,d,min((k-.66)*3.,1.));}
void main(){float az=position.x,e=position.y;float f=mod(floor((az+.7853982)/1.5707963)+4.,4.);int i=int(f+.5);float la=az-(f>2.5?-1.:f)*1.5707963;if(f>1.5&&f<2.5&&az<0.)la=az+3.1415927;
vec2 n=vec2(tan(la),tan(e)/cos(la)/${TY});vec2 uv=(n*.5+.5+vec2(mod(f,2.),floor(f/2.)))*.5;float s=texture2D(sau,uv).x;
float z=${GAN}*${XA}./(${XA}.-s*(${XA}.-${GAN}));float r=z/(cos(la)*cos(e));vec3 g=i==0?goc[0]:i==1?goc[1]:i==2?goc[2]:goc[3];
float q=h(position.z),con=exp(-2.*duc*r);bool tat=s>.99995||r>xa||q>con*1.6+step(duc,.0001);float sang=1.;
if(q<nhieu*(tat?1.:.35)){r=1.2-log(max(h(position.z+3.1),.01))*3.2;tat=false;sang=.0;}
r+=(h(position.z+7.7)-.5)*.03;vec3 d=vec3(sin(az)*cos(e),sin(e),-cos(az)*cos(e));vec3 p=g+d*r;
if(che>.5&&abs(hang-hangV)>.1)tat=true;if(che>1.5)tat=true;if(az>hien)tat=true;
vec4 v=viewMatrix*vec4(p,1.);v.xyz*=1.-gan;gl_Position=tat?vec4(2.,2.,2.,1.):projectionMatrix*v;bool nh=sang<.5;if(nh&&-v.z<2.2)gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=clamp(px*(nh?.03:.052)*dam/-v.z,1.6,nh?4.:9.*max(1.,dam*.5));
float tuoi=mod(quet-az,6.2831853)/6.2831853;vm=sang>.5?dai(clamp(r/62.,0.,1.)):vec3(.62,.68,.78);vo=.72+.28*exp(-tuoi*7.);}`,
    fragmentShader: "uniform float mo;varying vec3 vm;varying float vo;void main(){vec2 c=gl_PointCoord-.5;if(dot(c,c)>.25)discard;gl_FragColor=vec4(vm*vo,mo);}" });
  const diem = new THREE.Points(ldG, matDiem); diem.frustumCulled = false; diem.layers.set(LOP.lidar); diem.renderOrder = 5; scene.add(diem);
  const gocLd = V(0, 0, 0); let huong = 0, choQuet = 4;
  function chupSau(i) { // chụp độ sâu một hướng quanh LiDAR
    const cu = renderer.getRenderTarget(), tuDo = renderer.autoClear, sm = renderer.shadowMap.autoUpdate, c = camSau[i], x = (i % 2) * CW, y = Math.floor(i / 2) * CH;
    c.position.copy(gocLd); uL.goc.value[i].copy(gocLd);
    atlas.viewport.set(x, y, CW, CH); atlas.scissor.set(x, y, CW, CH);
    const moi = scene.environment; scene.environment = null; scene.overrideMaterial = matSau; renderer.shadowMap.autoUpdate = false; renderer.autoClear = true;
    renderer.setRenderTarget(atlas); renderer.render(scene, c); renderer.setRenderTarget(cu);
    scene.overrideMaterial = null; scene.environment = moi; renderer.shadowMap.autoUpdate = sm; renderer.autoClear = tuDo;
  }
  function quetHet() { [0, 1, 2, 3].forEach(chupSau); }
  const XA_LD = { nang: [120, 0, 0], dem: [120, 0, 0], mua: [70, 0.021, 0.045], muatoi: [70, 0.021, 0.045], suong: [13, 0.26, 0.2] }; // tầm xa, độ đục, phần tia bị hạt hắt lại

  // ---------- radar ----------
  const rd = new THREE.Group(); scene.add(rd);
  const RC = 220, rp = new Float32Array(RC * 3), rc = new Float32Array(RC * 3), rs = new Float32Array(RC), rG = new THREE.BufferGeometry();
  rG.setAttribute("position", new THREE.BufferAttribute(rp, 3)); rG.setAttribute("color", new THREE.BufferAttribute(rc, 3)); rG.setAttribute("co", new THREE.BufferAttribute(rs, 1));
  const uR = { px: { value: 1 }, map: { value: tron } };
  const rDiem = new THREE.Points(rG, new THREE.ShaderMaterial({ uniforms: uR, transparent: true, depthWrite: false, depthTest: false, vertexColors: true, blending: THREE.AdditiveBlending,
    vertexShader: "uniform float px;attribute float co;varying vec3 m;void main(){m=color;vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*co/-v.z,3.,120.);}",
    fragmentShader: "uniform sampler2D map;varying vec3 m;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,d)*.5+smoothstep(.34,.26,d);gl_FragColor=vec4(m*a,1.);}" }));
  rDiem.frustumCulled = false; rDiem.renderOrder = 6; rd.add(rDiem);
  const lR = []; for (let r = 10; r <= 60; r += 10) for (let i = -30; i < 30; i++) [i, i + 1].forEach((q) => { const a = q * Math.PI / 90; lR.push(Math.sin(a) * r, 0.04, -Math.cos(a) * r); }); for (let i = -3; i <= 3; i++) { const a = i * Math.PI / 9; lR.push(0, 0.04, 0, Math.sin(a) * 60, 0.04, -Math.cos(a) * 60); }
  const lG = new THREE.BufferGeometry(); lG.setAttribute("position", new THREE.Float32BufferAttribute(lR, 3));
  const luoi = new THREE.LineSegments(lG, new THREE.LineBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.6, fog: false })); rd.add(luoi);
  const muiTen = new THREE.Group(), matTen = new THREE.MeshBasicMaterial({ color: 0xfb923c, fog: false, depthTest: false, transparent: true });
  const than = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 12).rotateX(-Math.PI / 2).translate(0, 0, -0.5), matTen), dau = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 18).rotateX(-Math.PI / 2), matTen);
  than.renderOrder = dau.renderOrder = 7; muiTen.add(than, dau); rd.add(muiTen); dat(rd, LOP.radar);
  const TINH = []; // vật đứng yên dội lại: cột, xe đỗ, mép nhà
  DEN_DUONG.forEach(([x, z]) => { TINH.push([x, 0.6, z], [x, 1.5, z]); });
  for (let i = 0; i < 90; i++) TINH.push([(i % 2 ? 1 : -1) * (10.2 + rnd() * 0.5), 0.3 + rnd() * 1.4, 16 - rnd() * 80]);
  const TINH_Q = []; for (let i = 0; i < 40; i++) TINH_Q.push([(i % 2 ? 1 : -1) * 6.7, 0.6, 30 - Math.floor(i / 2) * 9 % 90]);
  let choRd = 0;
  const radarXuyen = { xm: 4.17 };
  function capRadar(dt) {
    choRd -= dt; if (choRd > 0) return; choRd = 0.085;
    let k = 0; const mauT = new THREE.Color(0x6d8fb0), r = Math.random;
    const cham = (x, y, z, m, c) => { if (k < RC) { rp.set([x, y, z], k * 3); rc.set([m.r, m.g, m.b], k * 3); rs[k++] = c; } };
    (S.canh === "pho" ? TINH : TINH_Q).forEach((q) => { if (q[2] < xe.position.z - 3 && r() < 0.62) cham(q[0] + (r() - 0.5) * 0.7, q[1], q[2] + (r() - 0.5) * 0.7, mauT, 0.75); });
    const cum = (d, n, m, c) => { for (let i = 0; i < n; i++) cham(d.tam.x + (r() - 0.5) * d.s.x * 1.25, Math.max(0.2, d.tam.y + (r() - 0.5) * d.s.y * 0.8), d.tam.z + (r() - 0.5) * d.s.z * 1.1, m, c); };
    const M = { v: new THREE.Color(0xfacc15), x: new THREE.Color(0xfb923c), t: new THREE.Color(0x7dd3fc) };
    if (nguoi.visible) cum(DV.nguoi, 6, M.v, 0.95); if (xm.visible) cum(DV.xe_may, 13, M.x, 1.05);
    if (S.canh === "pho") { cum(DV.oto, 15, M.t, 1.0); cum(DV.den, 3, mauT, 0.9); } if (bien.visible) cum(DV.bien, 4, mauT, 0.7);
    for (; k < RC; k++) { rp.set([0, -99, 0], k * 3); rs[k] = 0; }
    ["position", "color", "co"].forEach((a) => { rG.attributes[a].needsUpdate = true; });
  }

  // ---------- khung hộp 3D quanh vật ----------
  const khung = {};
  Object.entries(DV).forEach(([k, d]) => {
    const g = new Gom(), { x, y, z } = d.s, b = 0.045;
    [-1, 1].forEach((i) => [-1, 1].forEach((j) => { g.them(hop(x + b, b, b, 0, i * y / 2, j * z / 2), 0xffffff); g.them(hop(b, y + b, b, i * x / 2, 0, j * z / 2), 0xffffff); g.them(hop(b, b, z + b, i * x / 2, j * y / 2, 0), 0xffffff); }));
    const m = new THREE.Mesh(g.hinh(), new THREE.MeshBasicMaterial({ color: d.mau, fog: false })); m.layers.set(LOP.khung); m.visible = false; scene.add(m); khung[k] = m;
  });

  // ---------- camera của xe: nhiễu hạt, nhòe, giọt nước ----------
  const anhCam = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType });
  const uC = { anh: { value: anhCam.texture }, t: { value: 0 }, tl: { value: 1 }, nhoe: { value: 0 }, hat: { value: 0.02 }, sang: { value: 1 }, giot: { value: 0 }, bac: { value: 0 }, buoc: { value: new THREE.Vector2() }, nen: { value: new THREE.Color() } };
  const giay = new THREE.Scene(), camG = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  giay.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: uC, depthTest: false, depthWrite: false, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 u;uniform sampler2D anh;uniform float t,tl,nhoe,hat,sang,giot,bac;uniform vec2 buoc;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 p=u;float mo=nhoe;
if(giot>0.){vec2 g=vec2(u.x*tl,u.y)*9.;vec2 i=floor(g);for(int k=0;k<2;k++){vec2 q=i+float(k)*17.3;vec2 c=vec2(h(q),h(q+4.1))*.6+.2;vec2 d=fract(g)-c;float r=.1+.17*h(q+9.);float l=length(d);if(h(q+2.2)>.45&&l<r){p-=d*.07*giot;mo+=2.;}}}
vec3 m=texture2D(anh,p).rgb;if(mo>0.){m*=.2;for(int k=0;k<8;k++){float a=float(k)*.7854;m+=texture2D(anh,p+vec2(cos(a),sin(a))*buoc*mo).rgb*.1;}}
m*=sang;float s=dot(m,vec3(.3,.59,.11));m=mix(m,vec3(s),bac);
vec3 n=vec3(h(floor(u/buoc*.5)+fract(t)*91.),h(floor(u/buoc*.5)+fract(t)*53.),h(floor(u/buoc*.5)+fract(t)*37.))-.5;
gl_FragColor=vec4(max(m,0.),1.);
#include <colorspace_fragment>
gl_FragColor.rgb+=n*hat*(1.1-s*.6);
float v=length((u-.5)*vec2(1.,.9));gl_FragColor.rgb*=1.-.28*smoothstep(.35,.8,v);}` })));
  const HIEU_CAM = { nang: [0, 0.03, 1, 0, 0], dem: [1.2, 0.15, 0.85, 0, 0.3], mua: [1.1, 0.08, 0.95, 1, 0.2], muatoi: [1.2, 0.13, 0.95, 1, 0.2], suong: [1.2, 0.08, 1, 0, 0.35] };

  // ---------- vẽ một cách nhìn vào một phần khung ----------
  const nenToi = new THREE.Color(0x070d1f), nenTroi = new THREE.Color();
  let W = 1, H = 1;
  function nhinBang(cam, cach, x0, x1, thay) { // cach: mat | camera | lidar | radar | ghep; vẽ từ cột x0 tới x1
    if (x1 - x0 < 1) return;
    const L = cam.layers, xeHien = thay && thay.xe;
    renderer.setScissorTest(true); renderer.setScissor(x0, 0, x1 - x0, H); renderer.setViewport(0, 0, W, H);
    const px = H * renderer.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360));
    uL.px.value = uR.px.value = batNuoc.material.uniforms.px.value = px;
    uL.gan.value = cach === "phu" ? 0.012 : 0; // vẽ chồng lên cảnh thật thì kéo chấm nhích về phía người xem cho khỏi chìm vào tường
    if (cach === "mat" || cach === "phu") {
      L.set(0); L.enable(LOP.canh); if (xeHien) L.enable(LOP.xe); if (cach === "phu") { if (thay.lidar) { L.enable(LOP.lidar); } if (thay.radar) L.enable(LOP.radar); L.enable(LOP.khung); }
      renderer.render(scene, cam);
    } else if (cach === "camera" || cach === "ghep") {
      L.set(0); L.enable(LOP.canh); if (xeHien) L.enable(LOP.xe);
      const c = HIEU_CAM[S.tt], k = Math.min(renderer.getPixelRatio(), 1.25), w = Math.round(W * k), h = Math.round(H * k);
      if (anhCam.width !== w || anhCam.height !== h) anhCam.setSize(w, h);
      uC.nhoe.value = c[0]; uC.hat.value = c[1]; uC.sang.value = c[2] * (cach === "ghep" ? 0.42 : 1); uC.giot.value = c[3]; uC.bac.value = cach === "ghep" ? 0.6 : c[4]; uC.buoc.value.set(1.4 / W, 1.4 / H); uC.tl.value = W / H; uC.t.value += 0.13;
      anhCam.scissorTest = true; anhCam.scissor.set(Math.floor(x0 * k), 0, Math.ceil((x1 - x0) * k), h); // chỉ vẽ phần sẽ hiện
      renderer.setRenderTarget(anhCam); renderer.render(scene, cam); renderer.setRenderTarget(null);
      renderer.setScissorTest(true); renderer.render(giay, camG);
      uL.mo.value = 1; if (cach === "ghep") { uL.mo.value = 0.62; renderer.autoClear = false; renderer.clearDepth(); L.set(LOP.lidar); L.enable(LOP.radar); L.enable(LOP.khung); renderer.render(scene, cam); renderer.autoClear = true; uL.mo.value = 1; }
    } else {
      const cu = renderer.getClearColor(new THREE.Color()), a = renderer.getClearAlpha(); renderer.setClearColor(nenToi, 1);
      L.set(cach === "lidar" ? LOP.lidar : LOP.radar); L.enable(LOP.khung); if (xeHien) L.enable(LOP.xe); renderer.render(scene, cam);
      renderer.setClearColor(cu, a);
    }
    renderer.setScissorTest(false);
  }
  /* bước thời gian của thế giới; o.lidar, o.radar: có cần quét không */
  function buoc(dt, o) {
    tMua.value += dt; uT.t.value += dt; uL.hat.value = Math.floor(tMua.value * 10) % 97 * 0.13;
    scene.updateMatrixWorld();
    Object.values(DV).forEach((d) => { d.o.localToWorld(d.tam.copy(d.c)); });
    Object.entries(khung).forEach(([k, m]) => { if (m.visible) { m.position.copy(DV[k].tam); m.rotation.y = DV[k].o.rotation.y; } });
    const p = xe.position; gocLd.set(p.x, 1.76, p.z + 0.2);
    pha.position.set(p.x, 0.75, p.z - 2.2); pha.target.position.set(p.x, 0.4, p.z - 24);
    luoi.position.set(p.x, 0, p.z - 2.2);
    const v = o.vXe || 0, sd = xm.userData.v || 0;
    if (o.radar) { capRadar(dt); const t = DV.xe_may.tam, L = 0.5 + Math.abs(sd) * 0.42; muiTen.visible = xm.visible && Math.abs(sd) > 0.3; muiTen.position.set(t.x, 0.9, t.z - 1.1); than.scale.z = L; dau.position.z = -L - 0.2; }
    const x = XA_LD[S.tt]; uL.xa.value = x[0]; uL.duc.value = x[1]; uL.nhieu.value = x[2];
    uL.quet.value = (uL.quet.value + dt * 6.2831853 * (ctx.IT_CHUYEN_DONG ? 0 : 1.2)) % 6.2831853;
    if (o.lidar) { if (choQuet > 0) { quetHet(); choQuet = 0; } else { chupSau(0); huong = huong % 3 + 1; chupSau(huong); } }
  }
  function datDen(mau, so) { // đèn giao thông
    den.dat(mau, so); S.denMau = mau; S.denSo = so;
    const c = { do: 0xef4444, vang: 0xfbbf24, xanh: 0x22c55e }[mau], y = { do: 0.5, vang: 0.16, xanh: -0.18 }[mau];
    const m = { nang: 0.35, dem: 0.95, mua: 0.75, muatoi: 0.95, suong: 0.3 }[S.tt];
    quangDen.forEach((q, i) => { q.material.color.set(c); q.material.opacity = m; q.scale.setScalar((i ? 1.6 : 2.3) * (S.tt === "suong" ? 1.9 : S.tt === "nang" ? 0.7 : 1.15)); q.position.set(i ? 7 : 4.15, (i ? 3.0 : 5.0) + y * (i ? 0.8 : 1.15), -6.7); });
    matVetDen.color.set(c);
  }
  return {
    THREE, A, V, scene, S, DV, khung, xe, nguoi, xm, xanh, den, bien, co2, uL, diem, muiTen, LOP, gocLd, troi, mSp, dat,
    datTroi, datDen, buoc, nhinBang, quetHet, quetLai() { choQuet = 4; }, coGian(w, h) { W = w; H = h; },
    vao() { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; },
    bong() { if (S.tt === "nang") renderer.shadowMap.needsUpdate = true; },
    theoCam(cam) { troi.position.copy(cam.position); mua.material.uniforms.o.value.copy(cam.position); },
  };
}
