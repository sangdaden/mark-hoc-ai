"""Gắn video YouTube vào các bài còn ghi "Video này sắp ra mắt" hoặc có nút "Xem video" mở trang tìm kiếm của kênh, mà video đã có trong data/youtube-id.json.

    python3 scripts/gan_video_bai.py          # sửa bai/ và en/bai/
    python3 scripts/gan_video_bai.py --thu    # chỉ in, không ghi

Sửa thẳng HTML (KHÔNG chạy tao_bai_viet.py). Mỗi bài có mã video:
- nút "Theo dõi kênh YouTube" + ghi chú "sắp ra mắt" thành nút "Xem video" trỏ thẳng tới video;
- nút "Xem video" đang mở trang tìm kiếm của kênh thì đổi link thành link video;
- chèn khung phát (yt-lite) đầu bài nếu chưa có;
- thêm dữ liệu VideoObject cho Google (giống video_object() trong tao_bai_viet.py) nếu video đã qua ngày đăng thật trong data/lich-ra-mat.json;
- bài đang gắn mã khác với data/youtube-id.json (mã sai đã được sửa) thì đổi mọi chỗ sang mã mới.
Bài không có mã thì giữ nguyên. Chạy lại nhiều lần không đổi gì thêm.
Muốn gắn thêm: thêm "<số>": {"id": "<mã>", "loai": "short"|"dai"} vào data/youtube-id.json rồi chạy lại.
"""
import datetime, html, json, pathlib, re, sys

R = pathlib.Path(__file__).resolve().parent.parent
THU = "--thu" in sys.argv
YT = json.loads((R / "data" / "youtube-id.json").read_text(encoding="utf-8"))
LICH = json.loads((R / "data" / "lich-ra-mat.json").read_text(encoding="utf-8"))
# Ngày đăng thật trên YouTube; lịch ra mắt ghi ngày của bản TikTok, có bài lệch cả chục ngày (#8, #11)
NGAY_YT = {v["id"]: v["ngay"] for v in json.loads((R / "data" / "video-kenh.json").read_text(encoding="utf-8"))["video"]}
HOM_NAY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).date().isoformat()

NUT = re.compile(r'(<a class="btn btn-yt" data-so="([\d.]+)"(?: data-ngay="[^"]*")? data-kenh="[^"]*" href=")[^"]*("[^>]*>)[^<]*</a><span class="soon-note">[^<]*</span>')
TIM = re.compile(r'(<a class="btn btn-yt" data-so="([\d.]+)"(?: data-ngay="[^"]*")? data-kenh="[^"]*" href=")https://www\.youtube\.com/@[^"/]+/search\?[^"]*(")')
PLAY = ('<svg viewBox="0 0 68 48" aria-hidden="true"><path class="yt-nen" d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.3 34 .3 34 .3s-21.2 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 '
        '1.4 16.3a8.5 8.5 0 0 0 6 6c5.3 1.4 26.5 1.4 26.5 1.4s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z"/><path fill="#fff" d="M27 34.5 45 24 27 13.5z"/></svg>')


def link(x):
    return ("https://www.youtube.com/watch?v=" if x["loai"] == "dai" else "https://www.youtube.com/shorts/") + x["id"]


def video_object(s, so):
    """Thẻ VideoObject dựng từ tên bài và thẻ og: của chính bài. Video "sap" (chưa đăng công khai) hoặc chưa tới ngày thì chưa khai với Google."""
    dang = re.search(r'property="article:published_time" content="([^"]*)"', s)
    ngay = LICH.get(so) or (dang[1] if dang else "")  # bài phụ (5.1, 69.2...) không có trong lịch, dùng ngày ghi ở bài
    if '"VideoObject"' in s or not re.match(r"\d{4}-\d\d-\d\d$", ngay) or ngay > HOM_NAY:
        return ""
    og = lambda k: html.unescape(re.search(rf'<meta property="og:{k}" content="([^"]*)"', s)[1])
    ten = html.unescape(re.search(r"<h1>(.*?)</h1>", s, re.S)[1]).strip()
    vo = {"@context": "https://schema.org", "@type": "VideoObject", "name": ten[:100], "description": og("description"), "thumbnailUrl": [og("image")],
          "uploadDate": NGAY_YT.get(YT[so]["id"], ngay), "contentUrl": link(YT[so]), "embedUrl": f"https://www.youtube-nocookie.com/embed/{YT[so]['id']}", "inLanguage": "vi"}
    return '<script type="application/ld+json">' + json.dumps(vo, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>\n"


def doi_ma(s, so):
    """Đổi mã video đang gắn trong bài sang mã ở data/youtube-id.json. Chỉ đổi mã của chính bài (nút, khung phát, VideoObject), không đụng video khác được nhắc tới."""
    x = YT[so]
    ma = r"https://www\.youtube\.com/(?:shorts/|watch\?v=)([\w-]{11})"
    cu = set(re.findall(rf'<a class="btn btn-yt" data-so="{re.escape(so)}"[^>]*? href="{ma}"', s))
    cu |= set(re.findall(r'<figure class="post-cover yt-lite" data-yt="([\w-]{11})"', s)) | set(re.findall(rf'"@type":"VideoObject".*?"contentUrl":"{ma}"', s))
    for c in cu:
        s = re.sub(rf"https://www\.youtube\.com/(?:shorts/|watch\?v=){re.escape(c)}(?![\w-])", lambda m: link(x), s)
        s = re.sub(rf"(?<![\w-]){re.escape(c)}(?![\w-])", lambda m: x["id"], s)
    if x["id"] in NGAY_YT:
        s = re.sub(rf'("@type":"VideoObject".*?"uploadDate":")[^"]*("[^>]*?/embed/{re.escape(x["id"])}")', lambda m: m[1] + NGAY_YT[x["id"]] + m[2], s)
    return s


def sua(s, so, en):
    x = YT[so]
    s = doi_ma(s, so)
    goc, chu = ("../../", "Watch video") if en else ("../", "Xem video")
    icon = f'<svg class="ic" aria-hidden="true"><use href="{goc}assets/icons.svg#i-play"/></svg>'
    s = NUT.sub(lambda m: f"{m[1]}{link(x)}{m[3]}{icon}{chu}</a>" if m[2] == so else m[0], s)
    s = TIM.sub(lambda m: f"{m[1]}{link(x)}{m[3]}" if m[2] == so else m[0], s)
    if "yt-lite" not in s and '<article class="post">' in s:
        t = html.escape(html.unescape(re.search(r"<h1>(.*?)</h1>", s, re.S)[1]).strip(), quote=True)
        khung = (f'<figure class="post-cover yt-lite" data-yt="{x["id"]}" data-tieu-de="{t}"><img src="https://i.ytimg.com/vi/{x["id"]}/hqdefault.jpg" width="480" height="360" '
                 f'alt="{t}" decoding="async" fetchpriority="high"><a class="yt-play" href="{link(x)}" target="_blank" rel="noopener" '
                 f'aria-label="{"Play video" if en else "Phát video"}: {t}">{PLAY}</a></figure>')
        s = s.replace('<article class="post">', '<article class="post">\n' + khung, 1)
    return s.replace("</head>", video_object(s, so) + "</head>", 1)


if __name__ == "__main__":
    da, con = set(), set()
    for thu_muc, en in ((R / "bai", False), (R / "en" / "bai", True)):
        for f in sorted(thu_muc.glob("*.html")):
            s = f.read_text(encoding="utf-8")
            nut = re.search(r'<a class="btn btn-yt" data-so="([\d.]+)"', s)
            if not nut:
                continue
            so = nut[1]  # lấy từ nút, không từ tên file: 05-1-… là bài phụ 5.1, không phải bài 5
            if so not in YT:
                if "soon-note" in s or TIM.search(s):
                    con.add(float(so))
                continue
            s2 = sua(s, so, en)
            if s2 != s:
                da.add(float(so))
                if not THU:
                    f.write_text(s2, encoding="utf-8")
    print(f"gắn {len(da)} bài:", *(f"{x:g}" for x in sorted(da)))
    print(f"còn {len(con)} bài chưa có video:", *(f"{x:g}" for x in sorted(con)))
