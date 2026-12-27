#!/usr/bin/env python3
"""Dải "Bài 5/16 của loạt · đọc khoảng 1 phút" ở đầu mỗi bài học (28/12/2026, học từ Khan Academy và Elements of AI).

    python3 scripts/bai_trong_loat.py          # sửa mọi bài, bản Việt và bản Anh
    python3 scripts/bai_trong_loat.py --xem    # chỉ đếm, không ghi

Vạch nào ứng với bài đã xem thì bai-viet.js tô vàng (localStorage "mhai-da-xem"). Phút đọc đếm từ chữ trong <article class="post">,
bỏ phần cuối bài (nút xem video, chia sẻ). Chạy lại bao nhiêu lần cũng ra một kết quả; chạy sau tao_bai_viet.py, ke_lai_bai.py.
Đổi số bộ câu hỏi thì trang Kiểm tra tự tính phút, không cần script này.
"""
import html, json, re, sys
from pathlib import Path

R = Path(__file__).resolve().parent.parent
XEM = "--xem" in sys.argv
TOC_DO = {"vi": 220, "en": 200}  # tiếng Việt đếm theo tiếng (âm tiết)
LOAT = json.loads((R / "data" / "series.json").read_text(encoding="utf-8"))
SLUG = {v["so"]: v["slug"] for v in json.loads((R / "data" / "videos.json").read_text(encoding="utf-8"))}
CU = re.compile(r'\n?<p class="trong-loat".*?</p>', re.S)


def phut(s, ngon_ngu):
    m = re.search(r'<article class="post">(.*?)(?:<div class="post-end">|</article>)', s, re.S)
    if not m:
        return 1
    chu = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(svg|script|style)\b.*?</\1>", " ", m.group(1), flags=re.S)))
    return max(1, round(len(chu.split()) / TOC_DO[ngon_ngu]))


def dai(so, phu, p, en):
    doc = f"about {p} min read" if en else f"đọc khoảng {p} phút"
    loat = None if phu else next((l for l in LOAT if l["tu"] <= so <= l["den"]), None)
    n = loat["den"] - loat["tu"] + 1 if loat else 1
    if n < 2:
        return f'\n<p class="trong-loat"><span class="tl-chu">{doc[0].upper() + doc[1:]}</span></p>'
    vach = "".join(f'<i data-v="{k}"{" class=\"dang\"" if k == so else ""}></i>' for k in range(loat["tu"], loat["den"] + 1))
    chu = f"Lesson {so - loat['tu'] + 1} of {n}" if en else f"Bài {so - loat['tu'] + 1}/{n} của loạt"
    return f'\n<p class="trong-loat"><span class="tl-chu"><b>{chu}</b> · {doc}</span><span class="tl-vach" aria-hidden="true">{vach}</span></p>'


def main():
    doi = tong = 0
    for thu_muc, en in (("bai", False), ("en/bai", True)):
        for f in sorted((R / thu_muc).glob("[0-9]*.html")):
            so = int(re.match(r"\d+", f.name)[0])
            phu = f.stem != f"{so:02d}-{SLUG.get(so)}"  # tập phụ (05-1-...) không nằm trong loạt nào
            s = f.read_text(encoding="utf-8")
            moi = CU.sub("", s)
            m = re.search(r'<p class="lead">.*?</p>', moi, re.S)
            if not m:
                sys.exit(f"không thấy đoạn mở đầu trong {f}")
            moi = moi[:m.end()] + dai(so, phu, phut(moi, "en" if en else "vi"), en) + moi[m.end():]
            tong += 1
            if moi != s:
                doi += 1
                if not XEM:
                    f.write_text(moi, encoding="utf-8")
    print(f"{doi}/{tong} bài {'cần sửa' if XEM else 'đã sửa'}")


if __name__ == "__main__":
    main()
