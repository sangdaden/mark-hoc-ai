#!/usr/bin/env python3
"""Kể lại bài học theo chuyện của video phong cách mới (WM6).

Đọc data/bai-ke-lai.json, thay phần thân bài (các <section> trong article.post) bằng
từng đoạn chuyện kèm khung hình cắt từ video mới (assets/anh/bai/<số>/<đoạn>.webp).
Giữ nguyên địa chỉ trang, tựa bài, video nhúng, nút chia sẻ và cửa sang phần sau.

  python3 scripts/ke_lai_bai.py --den 2027-01-14          # các bài có tu_ngay <= ngày này
  python3 scripts/ke_lai_bai.py --den 2027-01-14 --xem    # chỉ in, không ghi
  python3 scripts/ke_lai_bai.py --bai 197,198             # chỉ các bài này, bỏ qua ngày

Chạy lại nhiều lần được. Chạy trước cua_cuoi_bai.py (script đó không đụng thân bài).
"""
import argparse, glob, html, json, os, re, sys

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHU = {
    "vi": {"chep": "Chép câu lệnh", "gh": "Câu Mark gõ cho AI", "nguon": "Nguồn", "anh": "Ảnh trong khung hình: ",
           "minh": "Nhân vật và con số trong chuyện là ví dụ minh họa.", "alt": "Khung hình trong video: "},
    "en": {"chep": "Copy prompt", "gh": "What Mark typed", "nguon": "Sources", "anh": "Photo in the frame: ",
           "minh": "People and numbers in this story are made-up examples.", "alt": "Video frame (Vietnamese on screen): "},
}


def e(s):
    return html.escape(s, quote=True)


def co_anh(so, k):
    """(rộng, cao) của khung hình webp, đọc từ đầu file."""
    p = os.path.join(GOC, "assets/anh/bai", so, f"{k}.webp")
    with open(p, "rb") as f:
        b = f.read(32)
    if b[12:16] != b"VP8 ":
        sys.exit(f"{p}: không phải webp nén mất dữ liệu")
    return int.from_bytes(b[26:28], "little") & 0x3FFF, int.from_bytes(b[28:30], "little") & 0x3FFF


def than_bai(so, bai, nn, len_goc):
    d, c = bai[nn], CHU[nn]
    ra = []
    for k, x in enumerate(d["doan"], 1):
        w, h = co_anh(so, k)
        cap = f'<figcaption>{c["anh"]}{e(x["nguon_anh"])}</figcaption>' if x.get("nguon_anh") else ""
        ra.append(
            f'<section class="canh">\n'
            f'<figure><img src="{len_goc}assets/anh/bai/{so}/{k}.webp" alt="{e(c["alt"] + x["h"])}" width="{w}" height="{h}" loading="lazy" decoding="async">{cap}</figure>\n'
            f'<h2 id="muc-{k}">{e(x["h"])}</h2>\n<p>{e(x["p"])}</p>\n</section>')
    if d.get("prompt"):
        ra.append(
            f'<section class="lt-prompt canh-prompt">\n<h2>{c["gh"]}</h2>\n<p class="try-prompt" id="prompt-{so}">{e(d["prompt"])}</p>\n'
            f'<button class="btn copy-btn" type="button" data-chep="prompt-{so}" hidden><svg class="ic" aria-hidden="true"><use href="{len_goc}assets/icons.svg#i-copy"/></svg>{c["chep"]}</button>\n</section>')
    cuoi = []
    if bai.get("minh_hoa"):
        cuoi.append(c["minh"])
    if d.get("nguon"):
        cuoi.append(f'{c["nguon"]}: ' + "; ".join(d["nguon"]) + ".")
    if cuoi:
        ra.append('<section class="canh-ghi">\n' + "\n".join(f"<p>{e(x)}</p>" for x in cuoi) + "\n</section>")
    return "\n".join(ra) + "\n"


def lam(f, so, bai, nn):
    s = goc = open(f, encoding="utf-8").read()
    d, len_goc = bai[nn], "../" if nn == "vi" else "../../"
    dau, giua, cuoi = re.match(r'(.*?<article class="post">\n.*?</figure>\n)(.*?)(<aside class="try".*)', s, re.S).groups()
    if "<section" not in giua:
        sys.exit(f"{f}: không thấy thân bài")
    giu = "".join(re.findall(r'<div class="post-(?:tools|xem)".*?</div>\n', giua, re.S))
    s = dau + giu + than_bai(so, bai, nn, len_goc) + cuoi
    s = re.sub(r'(<p class="lead">).*?(</p>)', lambda m: m[1] + e(d["mo"]) + m[2], s, count=1, flags=re.S)
    muc = "".join(f'<li><a href="#muc-{k}">{e(x["h"])}</a></li>' for k, x in enumerate(d["doan"], 1))
    s = re.sub(r'(<ol class="ben-ml">).*?(</ol>)', lambda m: m[1] + muc + m[2], s, count=1, flags=re.S)
    if d.get("thu"):
        s, n = re.subn(r'(<aside class="try".*?<h2 id="[^"]*">).*?(</h2>\s*<p>).*?(</p>)',
                       lambda m: m[1] + e(d["thu"]["h"]) + m[2] + e(d["thu"]["p"]) + m[3], s, count=1, flags=re.S)
        if not n:
            sys.exit(f"{f}: không thấy khung Thử ngay")
    cu = re.search(r'data-yt="([\w-]{11})"', s)
    if bai.get("yt") and cu and cu[1] != bai["yt"]:
        s = s.replace(cu[1], bai["yt"])
    return s if s != goc else None


def sua_cau_hoi(chon):
    """Câu hỏi trong bài (data/hoc-bai/vi.json, en.json) theo chuyện mới. Trả về số bài đổi."""
    doi = 0
    for nn in ("vi", "en"):
        p = os.path.join(GOC, "data/hoc-bai", nn + ".json")
        d = json.load(open(p, encoding="utf-8"))
        truoc = json.dumps(d, ensure_ascii=False)
        for so, bai in chon.items():
            ten = next((t for t in d["bai"] if t.startswith(so + "-")), None)
            if not ten:
                continue
            h, b = bai[nn]["hoc"], d["bai"][ten]
            b["doan"].update(h["doan"])
            for cu, moi in zip(b["kiem"], h["kiem"]):
                cu.update(moi)
            b["noi_lai"].update(h.get("noi_lai", {}))
            if h.get("thu"):
                b["thu"] = h["thu"]
        if json.dumps(d, ensure_ascii=False) != truoc:
            doi += 1
            open(p, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    return doi


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--den", help="YYYY-MM-DD: làm các bài có tu_ngay tới ngày này")
    a.add_argument("--bai", help="số bài, cách nhau dấu phẩy")
    a.add_argument("--xem", action="store_true")
    o = a.parse_args()
    if not (o.den or o.bai):
        a.error("cần --den hoặc --bai")
    chon = set(o.bai.split(",")) if o.bai else None
    dl = json.load(open(os.path.join(GOC, "data/bai-ke-lai.json"), encoding="utf-8"))["bai"]
    dl = {so: b for so, b in dl.items() if (so in chon if chon else b["tu_ngay"] <= o.den)}
    doi = 0
    for so, bai in dl.items():
        for nn, thu in (("vi", "bai"), ("en", "en/bai")):
            for f in glob.glob(os.path.join(GOC, thu, f"{so}-*.html")):
                s = lam(f, so, bai, nn)
                if s:
                    doi += 1
                    print("đổi", os.path.relpath(f, GOC))
                    if not o.xem:
                        open(f, "w", encoding="utf-8").write(s)
    print(doi, "trang đổi")
    if not o.xem and sua_cau_hoi(dl):
        print("Câu hỏi đã đổi, chạy tiếp: python3 scripts/tao_hoc_bai.py && python3 scripts/tao_hoi_dap.py")


if __name__ == "__main__":
    main()
