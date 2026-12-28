#!/usr/bin/env python3
"""Đổi icon Lucide trong assets/icons.svg sang icon tự vẽ của Mark học AI (Sang dặn 10/12/2026:
"chuyển qua dùng icon mới đã có của dự án"). Chỉ đổi khi thư viện tự vẽ (assets/icon-ve.svg, Sang duyệt
29–30/11) có đúng đồ vật đó; id giữ nguyên (i-play, i-link...) nên mọi trang tự đổi theo, không sửa HTML.
Icon còn lại (menu, đóng, tìm, sáng/tối, ngôn ngữ, chép, chia sẻ, tải về...) giữ Lucide cho tới khi Sang duyệt bản vẽ mới.
Chạy lại được nhiều lần: python3 scripts/doi_icon_ui.py"""
import re, pathlib, sys
GOC = pathlib.Path(__file__).resolve().parent.parent
BANG = {  # id Lucide -> id icon tự vẽ
    "compass": "la-ban", "wrench": "co-le", "brain": "bo-nao", "ruler": "thuoc-ke", "briefcase": "cap-tap",
    "graduation-cap": "mu-cu-nhan", "circle-check-big": "dau-tick", "check": "dau-tick-tran",
    "clapperboard": "bang-clap", "play": "nut-phat", "mail": "phong-bi", "lock": "khoa-dong",
    "award": "huy-chuong", "users": "nhom-nguoi", "smartphone": "dien-thoai", "monitor": "may-tinh-ban",
    "images": "khung-tranh", "message-circle": "bong-thoai", "star": "ngoi-sao", "flame": "ngon-lua",
    "gamepad": "tay-cam-game", "link": "mat-xich", "sparkles": "ngoi-sao-bon-canh",
    # 28/12/2026: thêm năm hình đã có bản tự vẽ, để hàng "Bạn là ai?" và các nút không còn lẫn icon nét mảnh với icon vẽ tay
    "gift": "hop-qua", "lightbulb": "bong-den", "book-open": "sach", "file-text": "giay-ghim", "shield-check": "khien", "chong-lua-dao": "khien",
}
ve = (GOC / "assets/icon-ve.svg").read_text(encoding="utf-8")
ui_p = GOC / "assets/icons.svg"
ui = ui_p.read_text(encoding="utf-8")
doi = 0
for cu, moi in BANG.items():
    m = re.search(r'<symbol id="%s"[^>]*>.*?</symbol>' % re.escape(moi), ve, re.S)
    if not m:
        sys.exit("thiếu icon tự vẽ: " + moi)
    sym = m.group(0)
    if "url(#" in sym or ' id="' in sym[len('<symbol id="%s"' % moi):]:
        sys.exit("icon có id con, không chép được: " + moi)
    sym = sym.replace('<symbol id="%s"' % moi, '<symbol id="i-%s" data-tu-ve="%s"' % (cu, moi), 1)
    ui, n = re.subn(r'<symbol id="i-%s"[^>]*>.*?</symbol>' % re.escape(cu), lambda _: sym, ui, count=1, flags=re.S)
    doi += n
if "Icon tự vẽ" not in ui:
    ui = ui.replace("<!-- Lucide", "<!-- Icon có data-tu-ve là icon tự vẽ của Mark học AI (scripts/doi_icon_ui.py). Còn lại: -->\n<!-- Lucide", 1)
ui_p.write_text(ui, encoding="utf-8")
print("đã đổi", doi, "icon")
