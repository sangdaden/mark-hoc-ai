/* Thay emoji trên trang bằng icon tự vẽ của Mark học AI (luật §5s, Sang duyệt 29/11/2026).
   theo-doi.js nạp file này trên mọi trang. Emoji gốc vẫn nằm trong trang (ẩn khỏi mắt) nên máy đọc màn hình,
   chép chữ và code đọc textContent vẫn thấy như cũ. Chỗ nào cần giữ emoji thật: thêm data-giu-emoji vào thẻ bao.
   File này do lam_sprite.py tạo ra, đừng sửa tay. */
(function () {
  if (window.__iconVe) return; window.__iconVe = true;
  var BANG = {"📅": "lich-bloc", "🧩": "manh-ghep", "📝": "vo-o-ly", "⚠": "bien-bao", "🔒": "khoa-dong", "🎯": "bia-muc-tieu", "🪤": "vo-chuoi", "🏡": "nha-ong", "🛍": "bich-nilon", "🚩": "co-do", "💬": "bong-thoai", "🏥": "vi-thuoc", "📚": "chong-vo", "📄": "giay-ghim", "📋": "giay-ghim", "🎉": "phao-giay", "🎒": "cap-sach", "⚡": "tia-set", "👇": "mui-ten-tay", "✅": "dau-tick", "⭐": "ngoi-sao", "🍎": "qua-tao", "🚫": "bien-cam", "⏰": "dong-ho-bao-thuc", "🏛": "co-quan", "🧮": "ban-tinh", "🔴": "cham-do", "✍": "but-may", "☐": "o-trong", "👀": "doi-mat", "🧠": "bo-nao", "📊": "bieu-do-cot", "📞": "dien-thoai-ban", "⏱": "dong-ho-bam-gio", "📸": "may-anh", "📜": "cuon-giay", "🥐": "banh-sung-bo", "🎲": "xuc-xac", "🗣": "nguoi-noi", "🔍": "kinh-lup", "⏳": "dong-ho-cat", "★": "ngoi-sao", "▶": "nut-phat", "✓": "dau-tick-tran", "✗": "dau-x", "✕": "dau-x", "❌": "dau-x", "☆": "sao-rong", "📱": "dien-thoai", "✉": "phong-bi", "📐": "e-ke", "✂": "keo", "🏷": "nhan-gia", "🔌": "phich-cam", "💯": "diem-100", "❔": "dau-hoi", "🌏": "trai-dat", "📌": "dinh-ghim", "🌡": "nhiet-ke", "🥖": "banh-mi", "🎙": "micro-thu-am", "👥": "nhom-nguoi", "🖨": "may-in", "🎬": "bang-clap", "🖍": "but-sap", "📏": "thuoc-ke", "🐢": "con-rua", "📤": "khay-gui", "🗑": "thung-rac", "🌐": "mang-internet", "🎤": "micro-cam-tay", "❓": "dau-hoi-do", "📍": "ghim-ban-do", "🕹": "can-dieu-khien", "📲": "dien-thoai-mui-ten", "📧": "thu-dien-tu", "📨": "thu-den", "📩": "thu-nhan", "💡": "bong-den", "🏆": "cup", "📘": "sach", "📖": "sach", "📒": "sach", "🚀": "ten-lua", "🛡": "khien", "📢": "loa", "📣": "loa", "💻": "laptop", "🎁": "hop-qua", "💰": "xap-tien", "💵": "xap-tien", "🔐": "o-khoa", "🔎": "kinh-lup", "⌛": "dong-ho-cat", "📆": "lich-bloc", "🗓": "lich-bloc", "🎮": "tay-cam-game", "👍": "ngon-cai-len", "👎": "ngon-cai-xuong", "🤝": "bat-tay", "👋": "ban-tay-vay", "🗂": "the-phan-loai", "🔢": "phim-so", "🩻": "phim-x-quang", "🏢": "toa-van-phong", "🌳": "cay-xanh", "🖼": "khung-tranh", "📈": "bieu-do-tang", "🇻🇳": "co-viet-nam", "🎂": "banh-sinh-nhat", "🧰": "hop-do-nghe", "🍓": "dau-tay", "📎": "kep-giay", "🥚": "qua-trung", "🥧": "banh-nuong", "🍲": "noi-lau", "💸": "tien-bay", "☕": "ly-ca-phe", "☎": "dien-thoai-de-ban", "🧭": "la-ban", "🛠": "bua-co-le", "📽": "may-chieu-phim", "🎨": "bang-mau", "🚨": "den-bao-dong", "🎥": "may-quay-phim", "🏪": "tiem-tap-hoa", "🔔": "chuong", "🏔": "nui-tuyet", "🔭": "kinh-thien-van", "📴": "dien-thoai-tat", "🧬": "chuoi-adn", "🏠": "ngoi-nha", "🔄": "mui-ten-xoay-vong", "♥": "trai-tim", "♡": "trai-tim-rong", "⛔": "bien-cam-vao", "🖥": "may-tinh-ban", "🔥": "ngon-lua", "🗺": "ban-do", "👉": "chi-tay-phai", "💪": "bap-tay", "🤏": "ngon-tay-nhup", "👏": "vo-tay", "👂": "cai-tai", "📦": "thung-hang", "🌱": "mam-cay", "🔓": "khoa-mo", "🕗": "dong-ho-8-gio", "🕓": "dong-ho-4-gio", "🕳": "cai-ho", "🏅": "huy-chuong", "🧱": "tuong-gach", "🌋": "nui-lua", "🌸": "hoa-anh-dao", "🔗": "mat-xich", "☁": "dam-may", "🔁": "mui-ten-lap", "🍰": "lat-banh-kem", "🍪": "banh-quy", "🎓": "mu-cu-nhan", "🧪": "ong-nghiem", "🏫": "truong-hoc", "🔦": "den-pin", "💛": "trai-tim-vang", "💙": "trai-tim-xanh", "🛋": "ghe-sofa", "🗒": "so-lo-xo", "🏁": "co-ca-ro", "🐱": "mat-meo", "🐶": "mat-cho", "🐭": "mat-chuot", "🦉": "con-cu", "🦜": "con-vet", "🫀": "tim-giai-phau", "🗾": "ban-do-nhat", "🗽": "tuong-tu-do", "🎭": "mat-na-kich", "🌊": "song-bien", "🧁": "banh-cupcake", "🇬🇧": "co-anh", "🔀": "mui-ten-tron", "🎩": "mu-chop-cao", "🚗": "xe-hoi", "📰": "to-bao", "🚧": "rao-chan", "🆓": "nhan-free", "🔤": "phim-abc", "🧋": "tra-sua", "🕶": "kinh-ram", "🚪": "canh-cua", "🎛": "nut-van", "🔨": "cay-bua", "💥": "vu-no", "🔬": "kinh-hien-vi", "✈": "may-bay", "💌": "thu-tinh", "🏖": "du-bai-bien", "🐟": "con-ca", "🦴": "khuc-xuong", "➕": "dau-cong", "⇕": "mui-ten-len-xuong", "✦": "ngoi-sao-bon-canh", "◉": "nut-tron-cham", "↔": "mui-ten-trai-phai", "⌨": "ban-phim", "🍜": "to-mi", "➡": "mui-ten-phai", "⬇": "mui-ten-xuong", "🎡": "vong-quay", "⛰": "nui", "🏟": "san-van-dong", "🎞": "khung-phim", "🛺": "xe-tuk-tuk", "🪜": "cai-thang", "🧶": "cuon-len", "🏭": "nha-may", "🎚": "can-gat-am-luong", "🛣": "duong-cao-toc", "📹": "may-quay-video", "⚗": "binh-chung-cat", "🗜": "cai-kep", "🌾": "bo-lua", "🐞": "bo-rua", "🦐": "con-tom", "❄": "bong-tuyet", "🔧": "co-le", "🥗": "dia-salad", "🆘": "nhan-sos", "💅": "son-mong-tay", "🛵": "xe-tay-ga", "🧵": "cuon-chi", "💊": "vien-thuoc", "💝": "trai-tim-no", "💳": "the-ngan-hang", "🐷": "mat-heo", "🖱": "chuot-may-tinh", "🌙": "trang-luoi-liem", "🧺": "cai-gio", "🏍": "xe-mo-to", "💍": "nhan-kim-cuong", "🛎": "chuong-le-tan", "💔": "trai-tim-vo", "🍳": "chao-trung", "🛒": "xe-day-hang", "🍝": "mi-y", "🩺": "ong-nghe", "🔑": "chia-khoa", "⚖": "can-can", "✏": "but-chi", "💼": "cap-tap", "🗄": "tu-ho-so", "📁": "bia-ho-so", "🪪": "can-cuoc", "🏦": "nha-bang", "🗳": "hom-phieu", "🧾": "hoa-don-dong", "▢": "o-trong", "📷": "may-anh", "🚦": "den-giao-thong", "🌫": "suong-mu", "👨‍👩‍👧": "gia-dinh-ba-nguoi", "🧑‍🏫": "giao-vien", "👩‍🏫": "co-giao", "🧑‍💼": "nhan-vien-van-phong", "👩‍💼": "nu-nhan-vien-van-phong", "🧑‍🎓": "sinh-vien-tot-nghiep", "👨‍👧": "bo-va-con-gai", "🙋": "nguoi-gio-tay", "👵": "ba-cu", "🕵": "tham-tu", "🙅": "nguoi-tu-choi", "🏃": "nguoi-chay", "👮": "canh-sat", "👴": "ong-cu", "🧑": "mot-nguoi", "🤳": "chup-selfie", "👶": "em-be", "🤷": "nguoi-nhun-vai", "🤦": "nguoi-om-mat", "🏋": "nguoi-cu-ta", "🙇": "nguoi-cui-dau", "🙈": "khi-che-mat"}, ANH = {"🤖": "assets/bit-vui.svg", "🤔": "assets/mat-mark/dau-suy-nghi.svg", "😬": "assets/mat-mark/dau-nhe-rang.svg", "😩": "assets/mat-mark/dau-dau-dau.svg", "😊": "assets/mat-mark/dau-vui.svg", "😢": "assets/mat-mark/dau-buon.svg", "😅": "assets/mat-mark/dau-xau-ho.svg", "😠": "assets/mat-mark/dau-gian.svg", "😡": "assets/mat-mark/dau-rat-gian.svg", "😤": "assets/mat-mark/dau-phi-khoi.svg", "🙂": "assets/mat-mark/dau-trinh-bay.svg", "😭": "assets/mat-mark/dau-khoc.svg", "😂": "assets/mat-mark/dau-cuoi-lon.svg", "😐": "assets/mat-mark/dau-dung-lai.svg", "😎": "assets/mat-mark/dau-ngau.svg", "😔": "assets/mat-mark/dau-tram-ngam.svg", "😴": "assets/mat-mark/dau-buon-ngu.svg", "🤯": "assets/mat-mark/dau-no-dau.svg", "😰": "assets/mat-mark/dau-lo-lang.svg", "😨": "assets/mat-mark/dau-so-hai.svg", "😱": "assets/mat-mark/dau-om-ma-soc.svg", "🤥": "assets/mat-mark/dau-noi-doi.svg", "😋": "assets/mat-mark/dau-them-an.svg", "🤒": "assets/mat-mark/dau-bi-om.svg", "😵": "assets/mat-mark/dau-choang.svg", "😵‍💫": "assets/mat-mark/dau-chong-mat.svg", "😶": "assets/mat-mark/dau-im-lang.svg"}, BO = ["✨"], NGUOI = {"nguoi-gio-tay": 1, "giao-vien": 1, "ba-cu": 1, "tham-tu": 1, "co-giao": 1, "nhan-vien-van-phong": 1, "nu-nhan-vien-van-phong": 1, "nguoi-tu-choi": 1, "nguoi-chay": 1, "canh-sat": 1, "ong-cu": 1, "sinh-vien-tot-nghiep": 1, "mot-nguoi": 1, "chup-selfie": 1, "em-be": 1, "nguoi-nhun-vai": 1, "nguoi-om-mat": 1, "nguoi-cu-ta": 1, "nguoi-cui-dau": 1, "khi-che-mat": 1};   // NGUOI: hình nằm ở sprite riêng icon-ve-nguoi.svg
  var me = document.currentScript, goc = me && me.src ? me.src.replace(/icon-ve\.js.*$/, "") : "/";
  var ban = me && me.src && me.src.indexOf("?") > 0 ? me.src.slice(me.src.indexOf("?")) : "";
  var ky = Object.keys(BANG).concat(Object.keys(ANH), BO);
  ky.sort(function (a, b) { return b.length - a.length; });   // emoji ghép (🧑‍🏫) phải thử trước emoji gốc (🧑)
  var RE = new RegExp("(" + ky.join("|") + ")\\uFE0F?", "g");
  var BO_QUA = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, SELECT: 1, TITLE: 1, NOSCRIPT: 1, svg: 1, SVG: 1 };
  var NS = "http://www.w3.org/2000/svg";

  var css = document.createElement("style");
  css.textContent = ".icv{display:inline-block;position:relative;white-space:nowrap;line-height:1}" +
    ".icv>svg,.icv>img{width:1.2em;height:1.2em;vertical-align:-.24em;display:inline-block}" +
    ".icv-goc{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}";
  document.head.appendChild(css);

  function bo_qua(n) {
    for (var p = n.parentNode; p && p.nodeType === 1; p = p.parentNode) {
      if (BO_QUA[p.nodeName] || p.isContentEditable) return true;
      if (p.classList && p.classList.contains("icv")) return true;
      if (p.hasAttribute && p.hasAttribute("data-giu-emoji")) return true;
    }
    return false;
  }
  function hinh(e, nguyen) {
    var b = document.createElement("span"); b.className = "icv";
    if (BANG[e]) {
      var s = document.createElementNS(NS, "svg"), u = document.createElementNS(NS, "use");
      s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
      u.setAttribute("href", goc + (NGUOI[BANG[e]] ? "assets/icon-ve-nguoi.svg" : "assets/icon-ve.svg") + ban + "#" + BANG[e]); s.appendChild(u); b.appendChild(s);
    } else if (ANH[e]) {
      var i = document.createElement("img"); i.src = goc + ANH[e]; i.alt = ""; b.appendChild(i);
    }
    var g = document.createElement("span"); g.className = "icv-goc"; g.textContent = nguyen; b.appendChild(g);
    return b;
  }
  function thay(t) {
    if (!t.parentNode) return; // nút đã bị trang khác gỡ khỏi cây (dem-lai-xe): bỏ qua
    var v = t.nodeValue; RE.lastIndex = 0;
    if (!v || !RE.test(v) || bo_qua(t)) return;
    var f = document.createDocumentFragment(), cuoi = 0, m; RE.lastIndex = 0;
    while ((m = RE.exec(v))) {
      if (m.index > cuoi) f.appendChild(document.createTextNode(v.slice(cuoi, m.index)));
      f.appendChild(hinh(m[1], m[0])); cuoi = m.index + m[0].length;
    }
    if (cuoi < v.length) f.appendChild(document.createTextNode(v.slice(cuoi)));
    t.parentNode.replaceChild(f, t);
  }
  function quet(n) {
    if (n.nodeType === 3) return thay(n);
    if (n.nodeType !== 1 || BO_QUA[n.nodeName]) return;
    var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, null), ds = [], x;
    while ((x = w.nextNode())) ds.push(x);
    ds.forEach(thay);
  }
  function chay() {
    quet(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "characterData") thay(m.target);
        else m.addedNodes.forEach(quet);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) chay(); else document.addEventListener("DOMContentLoaded", chay);
})();
