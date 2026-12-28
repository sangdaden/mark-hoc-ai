#!/usr/bin/env python3
"""VK1 (Sang duyệt 10/12/2026): dựng video-moi.html và en/video-moi.html từ data/video-kenh.json.

data/video-kenh.json chỉ chứa video CÔNG KHAI đã lên YouTube (lấy từ Metricool, bỏ Short bài học không công khai).
Cập nhật: sửa data/video-kenh.json rồi chạy  python3 scripts/tao_video_moi.py
Video dài có ảnh bìa ở assets/anh/kenh/<mã YouTube>.webp; bìa thiếu thì script tự tải từ YouTube và thu nhỏ (cần mạng và Pillow).
Script cũng ghi data/vua-xem.json (bài làm từ video mới, cho popup "Vừa xem video?" và ô tìm ở trang Học).
Chạy xong thì chạy tiếp  python3 scripts/tao_trang_chu.py  để bảng tin trang chủ có video mới.
Khuôn trang lấy từ ban-tin.html / en/ban-tin.html (đầu trang, chân trang giữ nguyên).
"""
import html, io, json, re, urllib.request
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
DATA = json.loads((GOC / "data/video-kenh.json").read_text(encoding="utf-8"))
# VK2: video đã có bài học trên trang (data/bai-video-moi.json, scripts/tao_bai_video_moi.py)
BAI = {b["so"]: f'bai/{b["so"]}-{b["slug"]}.html'
       for b in json.loads((GOC / "data/bai-video-moi.json").read_text(encoding="utf-8"))["bai"]}
SO_SHORT_DAU = 6
SO_DAI_DAU = 8  # UX vòng 2: 8 video dài mới nhất hiện sẵn, còn lại gập

T = {
    "vi": dict(title="Video mới trên kênh YouTube | Mark học AI",
               desc="Danh sách video mới nhất của Mark học AI trên YouTube: video dài và Shorts, mới nhất ở trên.",
               eyebrow="Kênh YouTube", h1="Video mới trên YouTube",
               lead="Video mới đăng trên kênh, mới nhất ở trên. Bài học đầy đủ trên trang sẽ có dần.",
               dai="Video dài", short="Shorts", xem="Xem", them="Xem thêm {} Shorts", them_dai="Xem thêm {} video dài", nhay="Trong trang",
               ngay=lambda d: f"{int(d[8:])}/{int(d[5:7])}/{d[:4]}", cap="Cập nhật {}",
               tat="Toàn bộ video", bai="Học bài này trên trang"),
    "en": dict(title="New videos on the YouTube channel | Mark học AI",
               desc="The latest Mark học AI videos on YouTube, long videos and Shorts, newest first. Videos are in Vietnamese.",
               eyebrow="YouTube channel", h1="New videos on YouTube",
               lead="The channel's latest uploads, newest first. Videos are in Vietnamese; full lessons on the site come later.",
               dai="Long videos", short="Shorts", xem="Watch", them="Show {} more Shorts", them_dai="Show {} more long videos", nhay="On this page",
               ngay=lambda d: f"{['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][int(d[5:7])-1]} {int(d[8:])}, {d[:4]}",
               cap="Updated {}", tat="All videos", bai="Read the lesson on the site"),
}


def bia(v):
    """Đường dẫn ảnh bìa 480x270 của một video dài, tự tải nếu chưa có. Không tải được thì trả None, dòng video vẫn hiện chữ."""
    ma = re.search(r"(?:v=|youtu\.be/)([\w-]{11})", v["url"])
    if v["loai"] != "video" or not ma:
        return None
    f = GOC / f"assets/anh/kenh/{ma[1]}.webp"
    if not f.exists():
        try:
            from PIL import Image
            with urllib.request.urlopen(f"https://i.ytimg.com/vi/{ma[1]}/maxresdefault.jpg", timeout=20) as r:
                anh = Image.open(io.BytesIO(r.read())).convert("RGB")
            f.parent.mkdir(parents=True, exist_ok=True)
            anh.resize((480, 270), Image.LANCZOS).save(f, quality=76, method=6)
        except Exception as loi:
            print("thiếu bìa:", v.get("so"), ma[1], loi)
            return None
    return f"assets/anh/kenh/{ma[1]}.webp"


def dong(v, S, en):
    e = html.escape
    b = bia(v)
    anh = (f'<img class="vm-bia" src="{"../" if en else ""}{b}" alt="" width="480" height="270" loading="lazy" decoding="async">' if b else "")
    idv = f' id="v-{v["so"]}"' if v.get("so") else ""
    so = f'<span class="vm-so">#{v["so"]}</span>' if v.get("so") else ""
    lang = ' lang="vi"' if en else ""
    return (f'<li class="vm-dong{" co-bia" if b else ""}"{idv}><a href="{e(v["url"])}" target="_blank" rel="noopener">{anh}'
            f'<time datetime="{v["ngay"]}">{S["ngay"](v["ngay"])}</time>'
            f'<span class="vm-ten"{lang}>{so}{e(re.sub(r'(?i)\s*#shorts?\s*$', '', v["tieu_de"]))}</span>'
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
            f'<nav class="vm-nhay" aria-label="{S["nhay"]}"><a href="#vm-dai">{S["dai"]} <small>{len(dai)}</small></a><a href="#vm-short">{S["short"]} <small>{len(sh)}</small></a></nav>\n'
            f'<section class="vm-nhom" aria-labelledby="vm-dai"><h2 id="vm-dai">{S["dai"]}<small>{len(dai)}</small></h2>'
            f'<ol class="vm-ds">{"".join(dong(v, S, en) for v in dai[:SO_DAI_DAU])}</ol>'
            + (f'<details class="vm-them"><summary>{S["them_dai"].format(len(dai) - SO_DAI_DAU)}</summary>'
               f'<ol class="vm-ds">{"".join(dong(v, S, en) for v in dai[SO_DAI_DAU:])}</ol></details>' if len(dai) > SO_DAI_DAU else "")
            + '</section>\n'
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


def bai_moi():
    """data/vua-xem.json: mọi bài học làm từ video mới trên kênh (#400 trở lên), mới nhất ở trên. Các bài này không có trong videos.json, nên
    popup "Vừa xem video?" (vua-xem.js) và ô tìm ở trang Học (app.js) lấy từ đây. Popup bày 3 bài đầu có ảnh bìa; bài chưa có ảnh thì "anh" rỗng."""
    ds = json.loads((GOC / "data/bai-video-moi.json").read_text(encoding="utf-8"))["bai"]
    ds = sorted(ds, key=lambda b: b["ngay"], reverse=True)
    anh = lambda b: f'assets/anh/kenh/{b["yt"]}.webp' if (GOC / f'assets/anh/kenh/{b["yt"]}.webp').exists() else ""
    ra = {n: [{"so": int(b["so"]), "slug": b["slug"], "ten": b[n]["tieu_de"], "ten_video": b[n]["video_ten"], "mo_ta": b[n]["lead"], "yt": b["yt"], "anh": anh(b)}
              for b in ds] for n in ("vi", "en")}
    (GOC / "data/vua-xem.json").write_text(json.dumps(ra, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


for n in ("vi", "en"):
    trang(n)
bai_moi()
print("xong:", len(DATA["video"]), "video")
