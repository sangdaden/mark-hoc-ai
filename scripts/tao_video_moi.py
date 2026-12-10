#!/usr/bin/env python3
"""VK1 (Sang duyệt 10/12/2026): dựng video-moi.html và en/video-moi.html từ data/video-kenh.json.

data/video-kenh.json chỉ chứa video CÔNG KHAI đã lên YouTube (lấy từ Metricool, bỏ Short bài học không công khai).
Cập nhật: sửa data/video-kenh.json rồi chạy  python3 scripts/tao_video_moi.py
Khuôn trang lấy từ ban-tin.html / en/ban-tin.html (đầu trang, chân trang giữ nguyên).
"""
import html, json, re
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
DATA = json.loads((GOC / "data/video-kenh.json").read_text(encoding="utf-8"))
# VK2: video đã có bài học trên trang (data/bai-video-moi.json, scripts/tao_bai_video_moi.py)
BAI = {b["so"]: f'bai/{b["so"]}-{b["slug"]}.html'
       for b in json.loads((GOC / "data/bai-video-moi.json").read_text(encoding="utf-8"))["bai"]}
SO_SHORT_DAU = 6

T = {
    "vi": dict(title="Video mới trên kênh YouTube | Mark học AI",
               desc="Danh sách video mới nhất của Mark học AI trên YouTube: video dài và Shorts, mới nhất ở trên.",
               eyebrow="Kênh YouTube", h1="Video mới trên YouTube",
               lead="Video mới đăng trên kênh, mới nhất ở trên. Bài học đầy đủ trên trang sẽ có dần.",
               dai="Video dài", short="Shorts", xem="Xem", them="Xem thêm {} Shorts",
               ngay=lambda d: f"{int(d[8:])}/{int(d[5:7])}/{d[:4]}", cap="Cập nhật {}",
               tat="Toàn bộ video", bai="Học bài này trên trang"),
    "en": dict(title="New videos on the YouTube channel | Mark học AI",
               desc="The latest Mark học AI videos on YouTube, long videos and Shorts, newest first. Videos are in Vietnamese.",
               eyebrow="YouTube channel", h1="New videos on YouTube",
               lead="The channel's latest uploads, newest first. Videos are in Vietnamese; full lessons on the site come later.",
               dai="Long videos", short="Shorts", xem="Watch", them="Show {} more Shorts",
               ngay=lambda d: f"{['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][int(d[5:7])-1]} {int(d[8:])}, {d[:4]}",
               cap="Updated {}", tat="All videos", bai="Read the lesson on the site"),
}


def dong(v, S, en):
    e = html.escape
    idv = f' id="v-{v["so"]}"' if v.get("so") else ""
    so = f'<span class="vm-so">#{v["so"]}</span>' if v.get("so") else ""
    lang = ' lang="vi"' if en else ""
    return (f'<li class="vm-dong"{idv}><a href="{e(v["url"])}" target="_blank" rel="noopener">'
            f'<time datetime="{v["ngay"]}">{S["ngay"](v["ngay"])}</time>'
            f'<span class="vm-ten"{lang}>{so}{e(v["tieu_de"])}</span>'
            f'<span class="vm-xem">{S["xem"]}<span class="sr"> (YouTube)</span></span></a>'
            + (f'<a class="vm-bai" href="{BAI[v["so"]]}">{S["bai"]} ›</a>' if v.get("so") in BAI else "")
            + '</li>')


def trang(ngon):
    en = ngon == "en"
    S = T[ngon]
    mau = (GOC / ("en/ban-tin.html" if en else "ban-tin.html")).read_text(encoding="utf-8")
    vs = sorted(DATA["video"], key=lambda v: (v["ngay"], v.get("gio", "")), reverse=True)
    dai = [v for v in vs if v["loai"] == "video"]
    sh = [v for v in vs if v["loai"] != "video"]
    kenh = "https://www.youtube.com/@markhocai/videos"
    than = (f'<main class="vm-main" id="noi-dung">\n'
            f'<section class="vm-nhom" aria-labelledby="vm-dai"><h2 id="vm-dai">{S["dai"]}<small>{len(dai)}</small></h2>'
            f'<ol class="vm-ds">{"".join(dong(v, S, en) for v in dai)}</ol></section>\n'
            f'<section class="vm-nhom" aria-labelledby="vm-short"><h2 id="vm-short">{S["short"]}<small>{len(sh)}</small></h2>'
            f'<ol class="vm-ds">{"".join(dong(v, S, en) for v in sh[:SO_SHORT_DAU])}</ol>'
            + (f'<details class="vm-them"><summary>{S["them"].format(len(sh) - SO_SHORT_DAU)}</summary>'
               f'<ol class="vm-ds">{"".join(dong(v, S, en) for v in sh[SO_SHORT_DAU:])}</ol></details>' if len(sh) > SO_SHORT_DAU else "")
            + f'</section>\n<p class="vm-cuoi">{S["cap"].format(S["ngay"](DATA["lay_luc"][:10]))} · '
            f'<a href="{kenh}" target="_blank" rel="noopener">{S["tat"]} ›</a></p>\n</main>')
    s = mau
    s = re.sub(r"<title>.*?</title>", f"<title>{S['title']}</title>", s)
    s = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', lambda m: m.group(1) + S["desc"], s)
    s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + S["title"], s)
    s = s.replace("ban-tin.html", "video-moi.html").replace("ban-tin.js", "video-moi.js")
    s = re.sub(r'<div class="band-in page-head">.*?</div>\n</div>',
               f'<div class="band-in page-head">\n<p class="eyebrow">{S["eyebrow"]}</p>\n<h1>{S["h1"]}</h1>\n<p class="lead">{S["lead"]}</p>\n</div>\n</div>', s, count=1, flags=re.S)
    s = re.sub(r'<main class="bt-main".*?</main>', lambda m: than, s, count=1, flags=re.S)
    (GOC / ("en/video-moi.html" if en else "video-moi.html")).write_text(s, encoding="utf-8")


for n in ("vi", "en"):
    trang(n)
print("xong:", len(DATA["video"]), "video")
