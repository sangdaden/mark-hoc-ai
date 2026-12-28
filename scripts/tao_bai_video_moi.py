#!/usr/bin/env python3
"""VK2 (Sang chọn 10/12/2026): dựng trang bài cho video mới trên kênh (#400 trở lên) từ data/bai-video-moi.json.

    python3 scripts/tao_bai_video_moi.py

Khuôn: bai/233-viec-giao-agent.html và en/bai/233-viec-giao-agent.html (đầu trang, chân trang, script giữ nguyên).
Chỉ ghi các bài có trong data/bai-video-moi.json, không đụng bài khác (KHÔNG chạy tao_bai_viet.py).
Sau đó: python3 scripts/tao_hoc_bai.py (câu hỏi, trò) và python3 scripts/tao_video_moi.py (link Bài học trên trang Video mới).
"""
import html, json, re
from pathlib import Path

R = Path(__file__).resolve().parent.parent
D = json.loads((R / "data/bai-video-moi.json").read_text(encoding="utf-8"))
e = html.escape
KENH = "https://www.youtube.com/@markhocai"
THANG = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
YT_SVG = '<svg viewBox="0 0 68 48" aria-hidden="true"><path class="yt-nen" d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.3 34 .3 34 .3s-21.2 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 1.4 16.3a8.5 8.5 0 0 0 6 6c5.3 1.4 26.5 1.4 26.5 1.4s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z"/><path fill="#fff" d="M27 34.5 45 24 27 13.5z"/></svg>'
S = {
    "vi": dict(trang="Trang chủ", video_moi="Video mới trên kênh", len_kenh=lambda d: f"Lên kênh {d[8:]}/{d[5:7]}/{d[:4]}",
               phat="Phát video: ", xem="Xem video", thu="Thử ngay", trong="Trong bài", ket="Đây là bài viết từ video <b>{}</b> của kênh Mark học AI. Kiến thức soát lại với nguồn ngày {}.",
               chia_h="Thấy bài có ích? Gửi cho một người bạn", chia="Chia sẻ", xt="Xem thêm", duong="Đường dẫn", tat="Toàn bộ video mới trên kênh",
               ngay=lambda d: f"{d[8:]}/{d[5:7]}/{d[:4]}", note=""),
    "en": dict(trang="Home", video_moi="New on the channel", len_kenh=lambda d: f"Published {THANG[int(d[5:7]) - 1]} {int(d[8:])}, {d[:4]}",
               phat="Play video: ", xem="Watch video", thu="Try it now", trong="In this article", ket="This article is based on the video <b>{}</b> from the Mark học AI channel. Facts checked against sources on {}.",
               chia_h="Found this useful? Send it to a friend", chia="Share", xt="Read next", duong="Breadcrumb", tat="All new videos on the channel",
               ngay=lambda d: f"{THANG[int(d[5:7]) - 1]} {int(d[8:])}, {d[:4]}", note='<span class="lang-note">Video in Vietnamese</span>'),
}


def ten(b):
    return f"{b['so']}-{b['slug']}"


def trang(b, lg):
    t, s = b[lg], S[lg]
    en = lg == "en"
    goc = "../../" if en else "../"
    url = f"https://markhocai.com/{'en/' if en else ''}bai/{ten(b)}.html"
    vi_url, en_url = f"https://markhocai.com/bai/{ten(b)}.html", f"https://markhocai.com/en/bai/{ten(b)}.html"
    yt = f"https://www.youtube.com/watch?v={b['yt']}"
    mo_ta = t["lead"]
    mau = (R / ("en/bai" if en else "bai") / "233-viec-giao-agent.html").read_text(encoding="utf-8")
    dau, _, sau = mau.partition("<body")
    # Bài khuôn có thể đã khai video của chính nó với Google (gan_video_bai.py): bỏ đi, không thì bài mới khai nhầm video #233
    dau = re.sub(r'<script type="application/ld\+json">\{"@context":"https://schema.org","@type":"VideoObject".*?</script>\n?', "", dau, flags=re.S)
    # ---- head
    dau = re.sub(r"<title>.*?</title>", f"<title>{e(t['tieu_de'])} | Mark học AI</title>", dau)
    dau = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', lambda m: m.group(1) + e(mo_ta), dau)
    dau = re.sub(r'(<meta property="og:(?:title|image:alt)" content=")[^"]*', lambda m: m.group(1) + e(t["tieu_de"]) + " | Mark học AI", dau)
    dau = re.sub(r'(<meta property="og:image" content=")[^"]*', lambda m: m.group(1) + "https://markhocai.com/assets/og.png", dau)
    dau = dau.replace("https://markhocai.com/en/bai/233-viec-giao-agent.html", en_url).replace("https://markhocai.com/bai/233-viec-giao-agent.html", vi_url)
    ld1 = {"@context": "https://schema.org", "@type": "Article", "headline": t["tieu_de"], "description": mo_ta, "inLanguage": lg, "url": url,
           "datePublished": b["ngay"], "dateModified": b["soat"], "author": {"@type": "Organization", "name": "Mark học AI"},
           "publisher": {"@type": "Organization", "name": "Mark học AI", "logo": {"@type": "ImageObject", "url": "https://markhocai.com/assets/logo.png"}},
           "image": "https://markhocai.com/assets/og.png", "mainEntityOfPage": url}
    ld2 = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Mark học AI", "item": "https://markhocai.com/" + ("en/" if en else "")},
        {"@type": "ListItem", "position": 2, "name": s["video_moi"], "item": "https://markhocai.com/" + ("en/" if en else "") + "video-moi.html"},
        {"@type": "ListItem", "position": 3, "name": t["tieu_de"], "item": url}]}
    dau = re.sub(r'<script type="application/ld\+json">\{"@context":"https://schema.org","@type":"Article".*?</script>',
                 lambda m: '<script type="application/ld+json">' + json.dumps(ld1, ensure_ascii=False, separators=(",", ":")) + "</script>", dau, flags=re.S)
    dau = re.sub(r'<script type="application/ld\+json">\{"@context":"https://schema.org","@type":"BreadcrumbList".*?</script>',
                 lambda m: '<script type="application/ld+json">' + json.dumps(ld2, ensure_ascii=False, separators=(",", ":")) + "</script>", dau, flags=re.S)
    # ---- body
    nut = (f'<a class="btn btn-yt" data-so="{b["so"]}" data-kenh="{KENH}" href="{yt}" target="_blank" rel="noopener">'
           f'<svg class="ic" aria-hidden="true"><use href="{goc}assets/icons.svg#i-play"/></svg>{s["xem"]}</a>')
    head = (f'<div class="band-in page-head">\n<nav class="crumbs" aria-label="{s["duong"]}"><a href="../">{s["trang"]}</a> › '
            f'<a href="../video-moi.html">{s["video_moi"]}</a> › <span>#{b["so"]}</span></nav>\n'
            f'<p class="eyebrow">Video #{b["so"]} · <time class="ngay-dang" datetime="{b["ngay"]}">{s["len_kenh"](b["ngay"])}</time></p>\n'
            f'<h1>{e(t["tieu_de"])}</h1>\n<p class="lead">{e(t["lead"])}</p>\n<div class="cta">{nut}{s["note"]}</div>\n</div>')
    muc = []
    for i, m in enumerate(t["muc"], 1):
        chip = f'<p class="sec-chip">{e(m["chip"])}</p>\n' if m.get("chip") else ""
        muc.append(f'<section>\n{chip}<h2 id="muc-{i}">{e(m["h"])}</h2>\n' + "\n".join(f"<p>{e(p)}</p>" for p in m["p"]) + "\n</section>")
    hinh = (f'<figure class="post-cover yt-lite" data-yt="{b["yt"]}" data-tieu-de="{e(t["tieu_de"])}"><img src="https://i.ytimg.com/vi/{b["yt"]}/hqdefault.jpg" '
            f'width="480" height="360" alt="{e(t["tieu_de"])}" decoding="async" fetchpriority="high"><a class="yt-play" href="{yt}" target="_blank" rel="noopener" '
            f'aria-label="{s["phat"]}{e(t["tieu_de"])}">' + YT_SVG + '</a></figure>')
    thu = (f'<aside class="try" aria-labelledby="thu-{b["so"]}">\n  <img src="{goc}assets/mark/a-ra-the.webp" alt="" width="96" height="91" loading="lazy">\n'
           f'  <div><p class="try-label">{s["thu"]}</p>\n  <h2 id="thu-{b["so"]}">{e(t["thu_h"])}</h2>\n  <p>{e(t["thu_p"])}</p></div>\n</aside>')
    chia = (f'<div class="chia-se">\n<p class="chia-se-h">{s["chia_h"]}</p>\n<div class="cta"><button type="button" class="btn" data-chia-se data-url="{url}" '
            f'data-tieu-de="{e(t["tieu_de"])}" hidden><svg class="ic" aria-hidden="true"><use href="{goc}assets/icons.svg#i-share"/></svg>{s["chia"]}</button></div></div>')
    ket = (f'<div class="post-end">\n<p>{s["ket"].format(e(t["video_ten"]), s["ngay"](b["soat"]))}</p>\n<p class="bai-nguon">{e(t["nguon"])}</p>\n'
           f'<div class="cta">{nut}</div>\n{chia}\n</div>')
    ml = "".join(f'<li><a href="#muc-{i}">{e(m["h"])}</a></li>' for i, m in enumerate(t["muc"], 1)) + f'<li><a href="#thu-{b["so"]}">{e(t["thu_h"])}</a></li>'
    ben = (f'<aside class="doc-ben" aria-label="{s["trong"]}"><div class="ben-dinh"><p class="ben-h">{s["trong"]}</p><ol class="ben-ml">{ml}</ol>'
           f'<div class="ben-xem">{nut}</div></div></aside>')
    khac = [x for x in D["bai"] if x is not b]
    xt = "".join(f'<li><a href="../bai/{ten(x)}.html"><span class="num">#{x["so"]}</span>{e(x[lg]["tieu_de"])}</a></li>' for x in khac)
    xt += f'<li><a href="../video-moi.html"><span class="num">›</span>{s["tat"]}</a></li>'
    cuoi = (f'<div class="doc doc-cuoi">\n<section class="related xem-them" aria-labelledby="xt-{b["so"]}">\n<h2 id="xt-{b["so"]}">{s["xt"]}</h2>\n'
            f'<ul class="xt-ds">{xt}</ul>\n</section>\n')
    sau = re.sub(r'<div class="band-in page-head">.*?</div>\n</div>', lambda m: head, sau, count=1, flags=re.S)
    sau = re.sub(r'<article class="post">.*?</article>', lambda m: '<article class="post">\n' + hinh + "\n" + "\n".join(muc) + "\n" + thu + "\n" + ket + "\n</article>", sau, count=1, flags=re.S)
    sau = re.sub(r'<aside class="doc-ben".*?</aside>', lambda m: ben, sau, count=1, flags=re.S)
    sau = re.sub(r'<div class="doc doc-cuoi">.*?(?=<aside class="next-steps">)', lambda m: cuoi, sau, count=1, flags=re.S)
    out = dau + "<body" + sau
    assert "233" not in re.sub(r"<footer.*", "", out, flags=re.S).split("<body", 1)[1], "còn sót #233 trong thân bài"
    (R / ("en/bai" if en else "bai") / f"{ten(b)}.html").write_text(out, encoding="utf-8")


for b in D["bai"]:
    for lg in ("vi", "en"):
        trang(b, lg)
print("xong:", ", ".join(ten(b) for b in D["bai"]))
