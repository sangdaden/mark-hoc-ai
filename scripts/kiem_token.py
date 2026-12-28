#!/usr/bin/env python3
"""Kiểm bảng token trong style.css (chạy trong GitHub Actions cho mỗi PR).

Đỏ khi:
  1. Phần component chung (từ sau BẢNG TOKEN tới HẾT COMPONENT CHUNG) có mã màu viết cứng (#hex, rgb, hsl) hoặc bo góc viết bằng px.
  2. Phần đó gọi một token chưa khai báo ở đâu trong CSS của trang.
  3. Hai bảng nền tối (theo máy và theo nút đổi nền) lệch nhau, hoặc nền tối có token mà nền sáng không có.
  4. Cặp chữ/nền chính không đạt tương phản 4.5:1 ở một trong hai nền.

Chạy tay: python3 scripts/kiem_token.py
"""
import re
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
MO, DONG, HET = "===== BẢNG TOKEN", "===== HẾT BẢNG TOKEN =====", "===== HẾT COMPONENT CHUNG ====="
CAP = [("ink", "bg"), ("ink", "bg2"), ("ink", "panel"), ("ink", "o"), ("ink", "o2"), ("muted", "bg"), ("muted", "bg2"), ("muted", "panel"), ("muted", "o"),
       ("blue", "bg"), ("blue", "panel"), ("blue", "o"), ("chon-chu", "chon"), ("chu-dam", "yellow"), ("chu-dam", "yellow-re"), ("chu-dam", "nut-sang"),
       ("chu-sang", "yt"), ("chu-sang", "yt-re"), ("chu-sang", "nen-dam"), ("chu-sang-phu", "nen-dam"), ("chu-sang", "dai"), ("chu-sang", "chan"),
       ("dung-chu", "dung-nen"), ("sai-chu", "sai-nen")] + [("chu-sang", f"khu-{i}") for i in range(1, 8)]


def khai(khoi):
    return dict(re.findall(r"--([\w-]+)\s*:\s*([^;]+);", khoi))


def sang_do(hex_):
    v = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    v = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in v]
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]


def main():
    css = (GOC / "style.css").read_text(encoding="utf-8")
    loi = []
    for moc in (MO, DONG, HET):
        if css.count(moc) != 1:
            sys.exit(f"LỖI: style.css phải có đúng một mốc \"{moc}\"")
    tu, den, het = css.index(MO), css.index(DONG), css.index(HET)
    bang = re.sub(r"/\*.*?\*/", "", css[css.index("*/", tu) + 2:css.rindex("/*", 0, den)], flags=re.S)
    phan = css[css.index("*/", den) + 2:css.rindex("/*", 0, het)]
    dong_dau = css[:css.index("*/", den)].count("\n") + 1
    sach = re.sub(r"/\*.*?\*/", lambda m: "\n" * m[0].count("\n"), phan, flags=re.S)

    for i, dong in enumerate(sach.split("\n")):
        for khoi in re.findall(r"\{([^{}]*)\}", dong) or [dong if ":" in dong and "{" not in dong else ""]:
            for m in re.findall(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(", khoi):
                loi.append(f"style.css:{dong_dau + i}: màu viết cứng {m}, hãy dùng token")
            for m in re.findall(r"border-radius:\s*[^;]*\d+px", khoi):
                loi.append(f"style.css:{dong_dau + i}: {m}, hãy dùng --r-*")

    het_css = css + "".join(f.read_text(encoding="utf-8") for f in GOC.glob("assets/**/*.css"))
    co = set(re.findall(r"--([\w-]+)\s*:", het_css))
    for ten in sorted(set(re.findall(r"var\(--([\w-]+)", bang + sach)) - co):
        loi.append(f"token --{ten} chưa được khai báo")

    toi = [khai(m) for m in re.findall(r'data-theme="(?:light|dark)"\]\)?\s*\{([^{}]*)\}', bang)]
    chung = khai(re.sub(r'@media[^{]*\{[^{}]*\{[^{}]*\}\s*\}|[^{}]*data-theme="dark"\][^{}]*\{[^{}]*\}|[^{}]*toa-nha[^{}]*\{[^{}]*\}', "", bang))
    if len(toi) != 2 or toi[0] != toi[1]:
        loi.append("hai bảng nền tối không giống nhau")
    for ten in sorted(set(toi[0] if toi else {}) - set(chung) - {"on"}):
        loi.append(f"--{ten} có ở nền tối mà không có ở nền sáng")

    for nen, b in (("sáng", chung), ("tối", {**chung, **(toi[0] if toi else {})})):
        for chu, mat in CAP:
            x, y = b.get(chu, ""), b.get(mat, "")
            if not (re.fullmatch(r"#[0-9a-fA-F]{6}", x) and re.fullmatch(r"#[0-9a-fA-F]{6}", y)):
                loi.append(f"nền {nen}: thiếu --{chu} hoặc --{mat} dạng #RRGGBB")
                continue
            a, c = sorted((sang_do(x), sang_do(y)), reverse=True)
            if (a + .05) / (c + .05) < 4.5:
                loi.append(f"nền {nen}: --{chu} trên --{mat} chỉ đạt {(a + .05) / (c + .05):.2f}:1")

    if loi:
        print("\n".join("LỖI: " + x for x in loi))
        sys.exit(1)
    print(f"Token ổn: {len(chung)} token, {len(CAP)} cặp chữ/nền đạt 4.5:1 ở cả hai nền.")


if __name__ == "__main__":
    main()
