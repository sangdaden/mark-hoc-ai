#!/usr/bin/env python3
"""Đặt cảnh "khung cửa sổ" vào đầu mọi trang trong (Sang 27/12/2026: đồng bộ toàn web theo phong cách mới).

    python3 scripts/canh_dau_trang.py          # sửa mọi trang, bản Việt và bản Anh
    python3 scripts/canh_dau_trang.py --xem    # chỉ đếm, không ghi

Trang công cụ: ảnh theo bảng TRANG. Bài học (bai/): ảnh theo loạt bài, lấy id loạt từ đường dẫn "hoc.html#<id>".
Chạy lại bao nhiêu lần cũng ra một kết quả. Chạy sau các script tạo trang khác.
Ảnh: assets/anh/nha/s-<tên>.webp 800x533, xuất từ bộ dựng (brainstorm/web-phong-cach-moi/nguon/ban-lam-27-12/ser-ds.js).
Bìa sách, trang sản phẩm (cảnh riêng assets/san-pham/*/canh.webp), trang Vũ Trụ Khác và các trang đã có cảnh (tu-dien, kiem-tra, lộ trình, trạm chống lừa đảo) giữ nguyên.
"""
import json, re, sys
from pathlib import Path

R = Path(__file__).resolve().parent.parent
XEM = "--xem" in sys.argv
# trang: (tên ảnh, mô tả Việt, mô tả Anh); mô tả trống là cảnh trang trí
TRANG = {
    "hoc": ("nha/hoc", "", ""), "thuc-hanh": ("nha/thuchanh", "", ""), "game": ("s-tr-game", "", ""),
    "phieu-luu": ("s-tap-dac-biet", "", ""), "chan-lua": ("s-dung-de-ai-lua", "", ""), "dem-lai-xe": ("s-du-lich", "", ""),
    "duong-doan-chu": ("s-tu-dien-song-ngu", "", ""), "ai-choi-game": ("s-ai-tren-may", "", ""), "ban-do-ai-an": ("s-kiem-chung", "", ""),
    "bit-bat-loi": ("s-cham-diem", "", ""), "dan-hay-khong": ("s-an-toan-so-2", "", ""), "do-in-gia-dinh": ("s-gia-dinh-ai", "", ""),
    "dong-thoi-gian-ai": ("s-tong-on", "", ""), "du-bao-lu": ("s-mo-phong", "", ""), "lua-dao-hay-that": ("nha/lua", "", ""),
    "may-tinh-doi-that": ("s-tien-bac", "", ""), "nghe-cua-ban": ("s-nghe-cua-ban", "", ""), "nhap-vai": ("s-video-ngan", "", ""),
    "phong-thi-nghiem-bo-nao": ("s-bo-nao-ai", "", ""), "phong-thi-nghiem-cam-bien": ("s-mat-trai-ai", "", ""), "phong-thi-nghiem-du-lieu": ("s-ai-hoc", "", ""),
    "tach-giong-nhac": ("s-da-giac-quan", "", ""), "tho-ghep-cau-lenh": ("nha/thuchanh", "", ""), "bo-loc-thien-vi": ("s-tr-nhai", "Nhai, con quái vật ăn dữ liệu", "Nhai, the monster that eats data"),
    "cuoc-goi-gia-giong": ("s-tr-ba-nam", "Bà Năm, bà ngoại của Mark, cầm điện thoại", "Bà Năm, Mark's grandmother, holding a phone"),
    "bai-bao": ("s-tu-dien-ai", "", ""), "ban-tin": ("s-tr-ban-tin", "", ""), "video-moi": ("s-hoi-ai-ra-ket-qua", "", ""), "lam-theo": ("s-do-nghe-claude", "", ""),
    "bo-hoc-lieu-ai": ("s-tr-giao-vien", "Cô Hạnh, cô giáo, cầm cuốn sách", "Ms Hạnh the teacher, holding a book"),
    "ho-so": ("s-thu-thach-7-ngay", "", ""), "chung-nhan": ("s-tr-chung-nhan", "", ""),
    "dieu-khoan": ("s-don-tu", "", ""), "quyen-rieng-tu": ("s-tr-rieng-tu", "Chó Lu, chú chó canh cửa, giữ an toàn cho dữ liệu của bạn", "Lu the guard dog, keeping your data safe"),
    "ung-ho": ("s-tr-ung-ho", "", ""), "hop-tac": ("s-tr-hop-tac", "", ""), "dich-vu": ("s-lam-app", "", ""),
    "ai-ban-hang": ("s-tr-ban-hang", "Cô Hạnh chủ tiệm, ôm giỏ rau quả", "Ms Hạnh the shop owner, holding a basket of vegetables"),
    "ai-giao-vien": ("s-tr-giao-vien", "Cô Hạnh, cô giáo, cầm cuốn sách", "Ms Hạnh the teacher, holding a book"),
    "ai-van-phong": ("s-tr-van-phong", "Anh cán bộ phường ở phòng một cửa, ôm bìa hồ sơ", "The ward officer at the public service desk, holding a folder"),
    "ai-y-te": ("s-tr-y-te", "Cô Hạnh mặc áo blouse, cầm bảng kẹp hồ sơ", "Ms Hạnh in a white coat, holding a clipboard"),
    "ai-gia-dinh": ("s-tr-gia-dinh", "Bé Na, em họ lớp 4 của Mark, cầm máy tính bảng", "Na, Mark's fourth-grade cousin, holding a tablet"),
    "ai-hoc-sinh": ("s-sinh-vien-ai", "", ""),
    "hoi-dap-cuoc-goi-video-nguoi-than-gia": ("s-tr-ba-nam", "", ""), "hoi-dap-giong-noi-ai-gia-nguoi-than": ("s-tr-ba-nam-bep", "", ""),
    "hoi-dap-lo-chuyen-tien-cho-ke-lua-dao": ("s-tr-ba-nam-bep", "", ""), "hoi-dap-video-bac-si-quang-cao-thuoc": ("s-tr-ba-nam", "", ""),
    "hoi-dap-lam-nhiem-vu-nhan-tien": ("s-hoi-ai-ra-ket-qua", "", ""), "hoi-dap-ngan-hang-goi-cap-nhat-sinh-trac-hoc": ("s-dung-de-ai-lua", "", ""),
    "hoi-dap-nguoi-la-nhan-tin-lam-quen": ("s-agi", "", ""), "hoi-dap-robot-dau-tu-ai-nguoi-noi-tieng": ("s-mat-trai-ai", "", ""),
    "hoi-dap-tin-nhan-lua-dao-viet-bang-ai": ("nha/lua", "", ""), "hoi-dap-viec-nhe-luong-cao-nuoc-ngoai": ("s-doc-tin-ai", "", ""),
}
SO = json.loads((R / "data" / "series.json").read_text(encoding="utf-8"))


def anh(p, ten, mo_ta="", lop="head-canh", uu_tien=' fetchpriority="high"'):
    if ten.startswith("nha/"):
        f = ten[4:]
        if p.startswith("en/") and (R / f"assets/anh/nha/{f}-en.webp").exists():
            f += "-en"
        cao = 507
        rong = 760
    else:
        f, rong, cao = ten, 800, 533
    if not (R / f"assets/anh/nha/{f}.webp").exists():
        sys.exit(f"thiếu ảnh assets/anh/nha/{f}.webp")
    goc = "../" * p.count("/")
    return f'<img class="{lop}" src="{goc}assets/anh/nha/{f}.webp" alt="{mo_ta}" width="{rong}" height="{cao}"{uu_tien}>'


def dau(s):
    """Khối đầu trang: từ <div class="band-in page-head"> tới hết khối."""
    m = re.search(r'<div class="band-in page-head[^"]*"[^>]*>\n(.*?)\n</div>\n</div>', s, re.S)
    return m


def dat(s, img):
    m = dau(s)
    if not m:
        return None
    t = m[1]
    if 'class="head-row' in t:
        t = re.sub(r'<div class="head-row(?: co-canh)?">', '<div class="head-row co-canh">', t, count=1)
        loi = re.search(r'<span class="hl-canh-loi">.*?</span>', t, re.S)
        moi = f'<figure class="hl-canh co-loi">{img}{loi[0]}</figure>' if loi else img
        t, n = re.subn(r'</div>\s*(?:<img class="head-(?:art|canh)[^>]*>|<figure class="hl-canh.*?</figure>|<span class="hl-dau.*?</span>|<div class="hl-bia">.*?</div>)\s*</div>\s*$', lambda _: f"</div>{moi}</div>", t, count=1, flags=re.S)
        if not n:
            return None
    else:
        t = f'<div class="head-row co-canh"><div>\n{t.strip()}\n</div>{img}</div>'
    return s[:m.start(1)] + t + s[m.end(1):]


def main():
    dem, loi = 0, []
    for ng in ("", "en/"):
        for ten, (a, vi, en) in TRANG.items():
            p = f"{ng}{ten}.html"
            if not (R / p).exists():
                continue
            s = (R / p).read_text(encoding="utf-8")
            moi = dat(s, anh(p, a, en if ng else vi))
            if moi is None:
                loi.append(p); continue
            if moi != s:
                dem += 1
                XEM or (R / p).write_text(moi, encoding="utf-8")
        for f in sorted((R / ng / "bai").glob("*.html")):
            p = f"{ng}bai/{f.name}"
            s = f.read_text(encoding="utf-8")
            so = int(f.name.split("-")[0]) if f.name.split("-")[0].isdigit() else 0
            sid = next((g["id"] for g in SO if g["tu"] <= so <= g["den"]), "do-nghe-claude" if so > 300 else "nen-tang")
            moi = dat(s, anh(p, f"s-{sid}", lop="head-canh canh-bai", uu_tien=' loading="lazy"'))
            if moi is None:
                loi.append(p); continue
            if moi != s:
                dem += 1
                XEM or f.write_text(moi, encoding="utf-8")
    print(f"{dem} trang đổi; không đặt được: {loi}")


if __name__ == "__main__":
    main()
