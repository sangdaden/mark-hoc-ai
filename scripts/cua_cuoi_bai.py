#!/usr/bin/env python3
"""WM7 (Sang chọn 27/12/2026): cuối mỗi bài học là một cánh cửa sang phần sau.

Khung tranh lớn dẫn tới phần kế tiếp; bài liên quan, bài trước và các lối khác gom vào một mục gập lại bên dưới.
Chạy lại được nhiều lần (bài đã có cửa thì bỏ qua). Chạy sau mọi script sinh bài (tao_bai_video_moi.py...):
    python3 scripts/cua_cuoi_bai.py
"""
import re
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
T = {
    "vi": dict(anh="cua", vao="Học tiếp ›", khac="Bài liên quan và lối đi khác", het="Hết loạt này rồi",
               kt=("../kiem-tra.html", "Bạn hiểu AI tới đâu? Thử một bộ câu hỏi")),
    "en": dict(anh="cua-en", vao="Keep learning ›", khac="Related lessons and other ways to go", het="That was the last part",
               kt=("../kiem-tra.html", "How well do you know AI? Try a quiz")),
}
THE_SAU = re.compile(r'<a class="nav-card next" href="([^"]+)"><span class="nav-dir">(.*?)</span><b>(.*?)</b></a>', re.S)


def cua(s, ng):
    m = re.search(r'<div class="doc doc-cuoi">\n(.*?</aside>)\n</div>', s, re.S)
    if not m or 'class="cua-sau"' in s:
        return s
    S, than = T[ng], m[1]
    # Bài có hai series: cửa dẫn theo series đầu tiên có phần sau, thẻ của series kia vẫn nằm trong mục gập
    n = THE_SAU.search(than)
    if n:
        url, nhan, ten = n[1], n[2].replace("›", "").strip(), n[3]
        than = than.replace(n[0], "", 1)
    else:
        (url, ten), nhan = S["kt"], S["het"]
    r = "../../" if ng == "en" else "../"
    moi = (f'<a class="cua-sau" href="{url}"><img src="{r}assets/anh/nha/{S["anh"]}.webp" alt="" width="760" height="507" loading="lazy" decoding="async">'
           f'<span class="cua-chu"><span class="cua-nhan">{nhan}</span><b>{ten}</b><span class="cua-vao" aria-hidden="true">{S["vao"]}</span></span></a>\n'
           f'<details class="cuoi-khac"><summary>{S["khac"]}</summary>\n{than}\n</details>')
    return s[:m.start(1)] + moi + s[m.end(1):]


if __name__ == "__main__":
    n = 0
    for ng, tm in (("vi", "bai"), ("en", "en/bai")):
        for f in sorted((GOC / tm).glob("*.html")):
            s = f.read_text(encoding="utf-8")
            t = cua(s, ng)
            if t != s:
                f.write_text(t, encoding="utf-8")
                n += 1
    print("đã đặt cửa:", n, "bài")
