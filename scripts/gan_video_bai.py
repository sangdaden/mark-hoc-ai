"""Gắn video YouTube vào các bài còn ghi "Video này sắp ra mắt" hoặc có nút "Xem video" mở trang tìm kiếm của kênh, mà video đã có trong data/youtube-id.json.

    python3 scripts/gan_video_bai.py          # sửa bai/ và en/bai/
    python3 scripts/gan_video_bai.py --thu    # chỉ in, không ghi

Sửa thẳng HTML (KHÔNG chạy tao_bai_viet.py). Mỗi bài có mã video:
- nút "Theo dõi kênh YouTube" + ghi chú "sắp ra mắt" thành nút "Xem video" trỏ thẳng tới video;
- nút "Xem video" đang mở trang tìm kiếm của kênh thì đổi link thành link video;
- chèn khung phát (yt-lite) đầu bài nếu chưa có.
Bài không có mã thì giữ nguyên. Chạy lại nhiều lần không đổi gì thêm.
Muốn gắn thêm: thêm "<số>": {"id": "<mã>", "loai": "short"|"dai"} vào data/youtube-id.json rồi chạy lại.
"""
import html, json, pathlib, re, sys

R = pathlib.Path(__file__).resolve().parent.parent
THU = "--thu" in sys.argv
YT = json.loads((R / "data" / "youtube-id.json").read_text(encoding="utf-8"))

NUT = re.compile(r'(<a class="btn btn-yt" data-so="([\d.]+)" data-kenh="[^"]*" href=")[^"]*("[^>]*>)[^<]*</a><span class="soon-note">[^<]*</span>')
TIM = re.compile(r'(<a class="btn btn-yt" data-so="([\d.]+)" data-kenh="[^"]*" href=")https://www\.youtube\.com/@[^"/]+/search\?[^"]*(")')
PLAY = ('<svg viewBox="0 0 68 48" aria-hidden="true"><path class="yt-nen" d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.3 34 .3 34 .3s-21.2 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 '
        '1.4 16.3a8.5 8.5 0 0 0 6 6c5.3 1.4 26.5 1.4 26.5 1.4s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z"/><path fill="#fff" d="M27 34.5 45 24 27 13.5z"/></svg>')


def link(x):
    return ("https://www.youtube.com/watch?v=" if x["loai"] == "dai" else "https://www.youtube.com/shorts/") + x["id"]


def sua(s, so, en):
    x = YT[so]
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
    return s


if __name__ == "__main__":
    da, con = set(), set()
    for thu_muc, en in ((R / "bai", False), (R / "en" / "bai", True)):
        for f in sorted(thu_muc.glob("*.html")):
            s = f.read_text(encoding="utf-8")
            if "soon-note" not in s and not TIM.search(s):
                continue
            so = str(int(f.name.split("-")[0]))
            if so not in YT:
                con.add(int(so))
                continue
            s2 = sua(s, so, en)
            if s2 != s:
                da.add(int(so))
                if not THU:
                    f.write_text(s2, encoding="utf-8")
    print(f"gắn {len(da)} bài:", sorted(da))
    print(f"còn {len(con)} bài chưa có video:", sorted(con))
