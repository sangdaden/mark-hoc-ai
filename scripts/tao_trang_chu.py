#!/usr/bin/env python3
"""WB (Sang chọn 27/12/2026): dựng trang chủ "Tòa nhà của Mark" index.html và en/index.html.

Hai thứ tiếng chung một khuôn ở đây; đừng sửa tay index.html, sửa file này rồi chạy:
    python3 scripts/tao_trang_chu.py
Bảng tin lấy 3 video dài mới nhất từ data/video-kenh.json (ảnh bìa assets/anh/kenh/<id>.webp,
scripts/tao_video_moi.py tự tải ảnh còn thiếu). Mỗi lần đẩy code thứ Năm: cập nhật data/video-kenh.json
rồi chạy tao_video_moi.py và tao_trang_chu.py.
Hình cửa sổ ở assets/anh/nha/ (nguồn vẽ: thư mục dự án brainstorm/web-phong-cach-moi/nguon/).
Kiểu: assets/toa-nha.css (chỉ trang chủ tải). Danh sách video và 7 vùng nằm ở hoc.html.
"""
import html, json, re
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
e = html.escape
kenh = json.loads((GOC / "data/kenh.json").read_text(encoding="utf-8"))
VIDEO = sorted((v for v in json.loads((GOC / "data/video-kenh.json").read_text(encoding="utf-8"))["video"] if v["loai"] == "video"),
               key=lambda v: (v["ngay"], v.get("gio", "")), reverse=True)[:3]
BAI = {b["so"]: f'bai/{b["so"]}-{b["slug"]}.html'
       for b in json.loads((GOC / "data/bai-video-moi.json").read_text(encoding="utf-8"))["bai"]}
SO = json.loads((GOC / "data/so-lieu-kenh.json").read_text(encoding="utf-8"))
THANG = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()


def gon(n, cham):  # làm tròn xuống như app.js và trang Hợp tác
    return f"{n // 1000}K+" if n >= 10000 else f"{n // 100 / 10:g}K+".replace(".", cham) if n >= 1000 else f"{n}+"


T = {
    "vi": dict(
        title="Mark học AI: học AI dễ hiểu, dùng được ngay",
        desc="Học AI bằng tiếng Việt cho người không rành kỹ thuật: video ngắn, bài học, trò chơi thực hành, trạm chống lừa đảo và sách miễn phí.",
        loi="Học AI dễ hiểu, <span>dùng được ngay</span>", lead="Video ngắn và bài học bằng tiếng Việt, cho người không rành kỹ thuật.",
        bat_dau="Học bài đầu tiên", thang=("Trong trang", "Học", "Làm thử", "Tra cứu", "Video mới", "Sách"), yt="Đăng ký kênh YouTube", canh="Mark và robot Bit trên sân thượng tòa nhà, phía sau là thành phố",
        dien=("Bước", ("Đọc trong một phút", "Mỗi bài chỉ nói một ý, bằng lời dễ hiểu."), ("Làm thử ngay", "Bấm, kéo, chọn ngay trên trang, không cần cài gì."), ("Trả lời vài câu", "Biết liền mình đã hiểu hay chưa."), "Xong một bài, <span>lên một bậc</span>"),
        t4="Tầng 4: Học", t3="Tầng 3: Làm thử", t2="Tầng 2: Tra cứu", t1="Tầng trệt: Tiệm sách", bang="Bảng tin: video mới", het="Xem hết",
        hoc=("Tất cả bài học", "Chia thành 7 vùng dễ chọn"), lich=("Lộ trình 7 ngày", "Mỗi ngày 3 video và 1 việc 10 phút"),
        kiemtra=("Bạn hiểu AI tới đâu?", "12 bộ câu hỏi, giải thích ngay"), thuchanh=("Góc thực hành", "25 trò ngắn, chơi ngay trên web"),
        game=("Game học AI", "Chơi mà nhớ bài"), lua=("Chống lừa đảo", "Nhận ra chiêu lừa trước khi bấm"), tudien=("Từ điển AI", "Gặp chữ lạ, tra ra liền"),
        nghe="Thực hành theo nghề", nghe_gon="Chọn nghề của bạn để thực hành", ds_nghe=["Người làm y tế", "Học sinh cấp 3", "Cán bộ, công chức", "Giáo viên", "Gia đình", "Người bán hàng"],
        hoi="Hỏi Bit một câu về AI", hoi_ph="Ví dụ: token là gì?", hoi_nut="Hỏi", hoi_alt="Bit trả lời Mark trong thư viện",
        sach="Cả kênh trong một cuốn PDF 20 chương. Tải miễn phí, không cần đăng ký.", tai="Tải sách PDF", mucluc="Xem mục lục", prompt="Tải 50 prompt mẫu (PDF)",
        tiem_alt="Mark bê một thùng sách trong tiệm, Bit bay bên cạnh các kệ sách",
        ve="Về kênh", ve1="Mark học AI làm video cho người không chuyên: nhân viên văn phòng, giáo viên, học sinh, chủ cửa hàng. Mark hỏi thay bạn, Bit giải thích bằng hình.",
        ve_so=lambda: f'<b>{gon(SO["nguoi_theo_doi"], ",")}</b> người theo dõi · <b>{gon(SO["luot_xem"], ",")}</b> lượt xem <small>(ngày {int(SO["cap_nhat"][8:])}/{int(SO["cap_nhat"][5:7])}/{SO["cap_nhat"][:4]})</small>',
        dv="Làm video cho bạn", ht="Hợp tác cùng kênh", ve_alt="Mark đặt tay lên ngực, Bit bay bên cạnh",
        ngay=lambda d: f"{int(d[8:])}/{int(d[5:7])}", so="Video #{}", khong_so="Video", bai="Đọc bài trên trang", yt_sr="mở YouTube"),
    "en": dict(
        title="Mark học AI: learn AI the easy way, use it right away",
        desc="Learn AI in plain words, made for people who are not technical: short lessons, hands-on games, a scam help desk and a glossary.",
        loi="Learn AI the easy way, <span>use it right away</span>", lead="Short lessons in plain words. The videos are in Vietnamese.",
        bat_dau="Start lesson 1", thang=("On this page", "Learn", "Try it", "Look up", "New videos", "Books"), yt="Subscribe on YouTube", canh="Mark and Bit the robot on a rooftop, with the city behind them",
        dien=("Step", ("Read for a minute", "Each lesson makes one point, in plain words."), ("Try it yourself", "Tap, drag and choose right on the page. Nothing to install."), ("Take a quick quiz", "See right away if you got it."), "Finish a lesson, <span>move up a step</span>"),
        t4="Floor 4: Learn", t3="Floor 3: Try it", t2="Floor 2: Look it up", t1="Ground floor: Bookshop", bang="Notice board: new videos", het="See all",
        hoc=("All lessons", "Sorted into 7 easy areas"), lich=("7-day path", "3 videos and one 10-minute task a day"),
        kiemtra=("How well do you know AI?", "12 quizzes with instant answers"), thuchanh=("Practice corner", "25 short games, right in your browser"),
        game=("AI games", "Play and remember"), lua=("Stop AI scams", "Spot the trick before you tap"), tudien=("AI glossary", "Look up any new word"),
        nghe="Practice by job", nghe_gon="Pick your job and practise", ds_nghe=["Healthcare staff", "High school students", "Public servants", "Teachers", "Families", "Small sellers"],
        hoi="Ask Bit a question about AI", hoi_ph="Example: what is a token?", hoi_nut="Ask", hoi_alt="Bit answers Mark in the library",
        sach="The whole channel in one 20-chapter PDF. Free, no sign-up. Written in Vietnamese.", tai="Download the PDF", mucluc="See the chapters", prompt="Download 50 sample prompts (PDF, in Vietnamese)",
        tiem_alt="Mark carries a box of books in the shop, Bit floats next to the shelves",
        ve="About the channel", ve1="Mark học AI (“Mark learns AI”) makes videos for non-experts: office workers, teachers, students, shop owners. Mark asks for you, Bit explains with pictures.",
        ve_so=lambda: f'<b>{gon(SO["nguoi_theo_doi"], ".")}</b> followers · <b>{gon(SO["luot_xem"], ".")}</b> views <small>({THANG[int(SO["cap_nhat"][5:7]) - 1]} {int(SO["cap_nhat"][8:])}, {SO["cap_nhat"][:4]})</small>',
        dv="Videos made for you", ht="Work with the channel", ve_alt="Mark with a hand on his chest, Bit floating beside him",
        ngay=lambda d: f"{THANG[int(d[5:7]) - 1]} {int(d[8:])}", so="Video #{}", khong_so="Video", bai="Read the lesson", yt_sr="opens YouTube"),
}
NGHE = ["ai-y-te", "ai-hoc-sinh", "ai-van-phong", "ai-giao-vien", "ai-gia-dinh", "ai-ban-hang"]
CO_CHU = {"lich", "kiemtra", "thuchanh", "game", "lua", "hoibit", "pho"}  # cảnh có chữ trong hình, bản Anh dùng ảnh -en


def canh_dien(S, r):
    """Cảnh Mark bước lên ba bậc, dien-mo-dau.js lấy ra dùng; hình nằm trong template nên không JS thì không tải."""
    hinh = lambda ten, cls="": f'<img{f' class="{cls}"' if cls else ""} src="{r}assets/anh/nha/dien/{ten}.webp" alt="">'
    lop = lambda c: f'<div class="v v-{c}">{hinh(c + "-chieu", "l chieu")}{hinh(c + "-toi", "l toi")}</div>'
    bac = "".join(
        f'<g class="b{i}"><rect x="{x}" y="{178 - i * 50}" width="{101 if i < 3 else 135}" height="{i * 50 + 70}" rx="8" fill="{mau}" stroke="#0F172A" stroke-width="7"/>'
        f'<path d="M{x + 7} {186 - i * 50} H{x + 94 if i < 3 else 326}" stroke="#BFDBFE" stroke-width="8" stroke-linecap="round"/><text x="{tx}" y="{ty}" text-anchor="middle" font-size="{co}">{i}</text></g>'
        for i, x, mau, tx, ty, co in ((1, 4, "#60A5FA", 54, 172, 38), (2, 101, "#3B82F6", 151, 154, 56), (3, 198, "#2563EB", 264, 142, 80)))
    buoc, *y, ket = S["dien"]
    chu = "".join(f'<div class="y" data-y="{i}"><p class="y-so">{buoc} {i}</p><h2>{h}</h2><p>{c}</p></div>' for i, (h, c) in enumerate(y, 1))
    return f'''<template id="dien-canh">
<div class="sk-canh" aria-hidden="true"><div class="troi"></div><div class="troi dem"></div>{hinh("sao", "l sao")}<i class="mt"></i><i class="tr"></i>
<div class="cam">{lop("p0")}{lop("p1")}{lop("p2")}
<div class="v v-san">{hinh("san-chieu", "l chieu")}{hinh("san-toi", "l toi")}<b class="tham"></b><b class="bong"></b><svg class="bac" viewBox="0 0 340 180">{bac}</svg><canvas class="mk" width="440" height="664"></canvas><div class="bit">{hinh("bit-nguong")}{hinh("bit-cuoi-lon")}</div></div></div>{hinh("den", "l den")}</div>
<div class="ys">{chu}<div class="y" data-y="4"><h2>{ket}</h2><p><a class="nut" data-tang="hero-cuoi" href="bai/07-chatbot-doan-chu.html">{S["bat_dau"]}</a></p></div></div>
</template>'''


def trang(ng):
    en, S = ng == "en", T[ng]
    r = "../" if en else ""
    goc_url = "https://markhocai.com/" + ("en/" if en else "")
    anh = lambda t: f"{r}assets/anh/nha/{t}{'-en' if en and t in CO_CHU else ''}"

    def cua(ma, link, cls="", sizes="(min-width:900px) 380px, 46vw", lazy=True):
        ten, phu = S[ma]
        a = anh(ma)
        return (f'<a class="cs{cls}" href="{link}" data-tang="{ma}"><span class="k"><img src="{a}.webp" srcset="{a}-nho.webp 420w, {a}.webp 760w" sizes="{sizes}" alt="" width="760" height="507"'
                f'{" loading=lazy" if lazy else ""} decoding="async"></span><span class="be"><b>{ten} ›</b><small>{phu}</small></span></a>').replace("loading=lazy", 'loading="lazy"')

    def tin(v):
        so = S["so"].format(v["so"]) if v.get("so") else S["khong_so"]
        lang = ' lang="vi"' if en else ""
        return (f'<li><a href="{e(v["url"])}" target="_blank" rel="noopener" data-tang="video-moi"><img src="{r}assets/anh/kenh/{v["id"]}.webp" alt="" width="480" height="270" loading="lazy" decoding="async">'
                f'<span><b{lang}>{e(v["tieu_de"])}</b><small>{so} · {S["ngay"](v["ngay"])}<span class="sr"> ({S["yt_sr"]})</span></small></span></a>'
                + (f'<a class="bt-bai" href="{BAI[v["so"]]}">{S["bai"]} ›</a>' if v.get("so") in BAI else "") + "</li>")

    cu = (GOC / ("en/hoc.html" if en else "hoc.html")).read_text(encoding="utf-8")
    # Đầu trang (header) và chân trang lấy nguyên từ hoc.html để chỉ sửa một chỗ
    header = re.search(r'<header class="top">.*?</header>', cu, re.S).group(0).replace('<a class="brand" href="./">', '<a class="brand" href="#">').replace('href="./#bat-dau"', 'href="#bat-dau"')
    footer = re.search(r'<footer class="foot-band">.*?</footer>', cu, re.S).group(0).replace('<a class="brand" href="./">', '<a class="brand" href="#">')
    dien = lambda s: re.sub(r'data-kenh="(\w+)" href="#"', lambda m: f'href="{kenh[m.group(1)]}" target="_blank" rel="noopener"', s)
    header, footer = dien(header), dien(footer)
    org = {"@context": "https://schema.org", "@graph": [
        {"@type": "Organization", "@id": "https://markhocai.com/#org", "name": "Mark học AI", "url": "https://markhocai.com/", "logo": "https://markhocai.com/assets/logo.png",
         "email": kenh["email"], "sameAs": [kenh[k] for k in ("youtube", "tiktok", "instagram", "facebook", "threads")]},
        {"@type": "WebSite", "@id": "https://markhocai.com/#site", "name": "Mark học AI", "url": goc_url, "inLanguage": ng, "description": S["desc"], "publisher": {"@id": "https://markhocai.com/#org"},
         "potentialAction": {"@type": "SearchAction", "target": goc_url + "hoc.html?q={q}", "query-input": "required name=q"}}]}
    return f'''<!doctype html>
<html lang="{ng}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{S["title"]}</title>
<meta name="description" content="{S["desc"]}">
<link rel="canonical" href="{goc_url}">
<link rel="alternate" hreflang="vi" href="https://markhocai.com/">
<link rel="alternate" hreflang="en" href="https://markhocai.com/en/">
<link rel="alternate" hreflang="x-default" href="https://markhocai.com/">
<meta property="og:title" content="{S["title"]}">
<meta property="og:description" content="{S["desc"]}">
<meta property="og:image" content="https://markhocai.com/assets/og.png">
<meta property="og:url" content="{goc_url}">
<meta property="og:locale" content="{"en_US" if en else "vi_VN"}">
<meta property="og:type" content="website">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(org, ensure_ascii=False)}</script>
<meta name="theme-color" content="#1E3A8A">
<link rel="icon" type="image/png" sizes="32x32" href="{r}assets/favicon-32.png?v=dev">
<link rel="icon" type="image/png" sizes="16x16" href="{r}assets/favicon-16.png?v=dev">
<link rel="apple-touch-icon" href="{r}assets/apple-touch-icon.png?v=dev">
<link rel="icon" type="image/svg+xml" href="{r}assets/logo.svg?v=dev">
<link rel="manifest" href="{r}site.webmanifest">
<script>/* WM3: trời trên sân thượng theo giờ của người xem; tải đúng một ảnh. ?gio=sang|chieu|toi để thử */
(function(d){{var h=new Date(),t=h.getHours()+h.getMinutes()/60,g=(/[?&]gio=(sang|chieu|toi)/.exec(location.search)||[])[1]||(t>=5&&t<15?"sang":t>=15&&t<18.5?"chieu":"toi");d.documentElement.dataset.gio=g;if(!matchMedia("(prefers-reduced-motion: reduce)").matches)return;/* đầu trang diễn (dien-mo-dau.js) có ảnh riêng */
var l=d.createElement("link");l.rel="preload";l.as="image";l.fetchPriority="high";l.setAttribute("href","{r}assets/anh/nha/san-"+g+(matchMedia("(min-width:760px)").matches?"-ngang":"-doc")+".webp");d.head.appendChild(l)}})(document)</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Be+Vietnam+Pro:wght@600;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap">
<link rel="stylesheet" href="{r}style.css?v=dev">
<link rel="stylesheet" href="{r}assets/lo-trinh-tiep.css?v=dev">
<link rel="stylesheet" href="{r}assets/toa-nha.css?v=dev">
<link rel="stylesheet" href="{r}assets/cuon-nha.css?v=dev">
<link rel="stylesheet" href="{r}assets/dien-mo-dau.css?v=dev">
<script>try{{var t=localStorage.getItem("mhai-theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>
<script src="{r}trang-chu.js?v=dev"></script>
<script src="{r}theo-doi.js?v=dev" defer></script>
<script src="{r}tien-do.js?v=dev" defer></script>
</head>
<body class="toa-nha">
<!-- Dựng bằng scripts/tao_trang_chu.py, đừng sửa tay -->
<div class="band san">
{header}
<div class="sk">
<div class="band-in san-chu">
  <h1>{S["loi"]}</h1>
  <p class="lead">{S["lead"]}</p>
</div>
<div class="san-canh" role="img" aria-label="{S["canh"]}"></div>
<p class="san-nut"><a class="nut" id="nut-hoc" data-tang="hero" href="bai/07-chatbot-doan-chu.html">{S["bat_dau"]}</a><a class="nut phu" href="{kenh["youtube"]}" target="_blank" rel="noopener">{S["yt"]}</a></p>
</div>
</div>
{canh_dien(S, r)}
<script src="{r}dien-mo-dau.js?v=dev"></script>

<main class="nha">
  <nav class="thang-may" aria-label="{S["thang"][0]}">{"".join(f'<a href="#{i}">{c}</a>' for i, c in zip(("bat-dau", "lam-thu", "tra-cuu", "bang-tin", "sach"), S["thang"][1:]))}</nav>
  <section class="tang" id="bat-dau" aria-labelledby="t4"><div class="trong">
    <h2 id="t4">{S["t4"]}</h2>
    <div class="ltt" id="hoc-tiep" hidden></div>
    <div class="cua-ban" id="cua-ban" hidden></div>
    <div class="cac-cua cac-hoc">
      {cua("hoc", "hoc.html", " cs-lon", "(min-width:900px) 760px, 92vw", False)}
      {cua("lich", "lo-trinh-7-ngay.html")}
      {cua("kiemtra", "kiem-tra.html")}
    </div>
    <div class="ban-la-ai" id="ban-la-ai" role="group" aria-labelledby="ban-la-ai-h" hidden></div>
  </div></section>

  <section class="tang" id="lam-thu" aria-labelledby="t3"><div class="trong">
    <h2 id="t3">{S["t3"]}</h2>
    <div class="cac-cua">
      {cua("thuchanh", "thuc-hanh.html")}
      {cua("game", "game.html")}
      <div class="bien-nghe"><h3>{S["nghe"]}</h3><ul>{"".join(f'<li><a href="{f}.html" data-tang="{f}">{t} ›</a></li>' for f, t in zip(NGHE, S["ds_nghe"]))}</ul></div>
      <a class="nghe-gon" href="nghe-cua-ban.html" data-tang="nghe">{S["nghe_gon"]} ›</a>
    </div>
  </div></section>

  <section class="tang" id="tra-cuu" aria-labelledby="t2"><div class="trong">
    <h2 id="t2">{S["t2"]}</h2>
    <div class="cac-cua">
      {cua("lua", "tram-chong-lua-dao.html")}
      {cua("tudien", "tu-dien.html")}
      <form class="hoi-bit" action="hoi-bit.html" method="get"><span class="k"><img src="{anh("hoibit")}.webp" alt="{S["hoi_alt"]}" width="760" height="507" loading="lazy" decoding="async"></span>
        <div class="be"><label for="hoi-q">{S["hoi"]}</label><div class="o"><input id="hoi-q" name="q" type="search" maxlength="120" required placeholder="{S["hoi_ph"]}" autocomplete="off"><button type="submit">{S["hoi_nut"]}</button></div></div></form>
    </div>
  </div></section>

  <section class="tang tang-bang" id="bang-tin" aria-labelledby="tb"><div class="trong">
    <div class="t-dau"><h2 id="tb">{S["bang"]}</h2><a href="video-moi.html">{S["het"]} ›</a></div>
    <ul class="bang">{"".join(map(tin, VIDEO))}</ul>
  </div></section>

  <section class="tiem" id="sach" aria-labelledby="t1"><div class="trong">
    <img src="{r}assets/anh/nha/tiem.webp" alt="{S["tiem_alt"]}" width="900" height="750" loading="lazy" decoding="async">
    <div class="tiem-chu"><h2 id="t1">{S["t1"]}</h2><p>{S["sach"]}</p>
      <p class="nut-hang"><a class="nut" href="{r}assets/sach/mark-hoc-ai-ebook.pdf" download="mark-hoc-ai-ebook.pdf">{S["tai"]}</a><a class="nut phu" href="sach.html">{S["mucluc"]}</a></p>
      <p><a class="tiem-link" href="{r}assets/50-prompt-mau.pdf" download>{S["prompt"]}</a></p></div>
  </div></section>

  <section class="ve-kenh" id="gioi-thieu" aria-labelledby="vk"><div class="trong">
    <img src="{r}assets/mark/ve-kenh.webp" alt="{S["ve_alt"]}" width="600" height="567" loading="lazy" decoding="async">
    <div><h2 id="vk">{S["ve"]}</h2><p>{S["ve1"]}</p><p class="ve-so">{S["ve_so"]()}</p>
      <p class="nut-hang" id="lien-he"><a class="nut phu" href="dich-vu.html">{S["dv"]}</a><a class="nut phu" href="hop-tac.html">{S["ht"]}</a><a class="ve-mail" href="mailto:{kenh["email"]}">{kenh["email"]}</a></p></div>
  </div></section>
  <div class="pho" aria-hidden="true"><img src="{anh("pho")}.webp" alt="" width="1600" height="633" loading="lazy" decoding="async"></div>
</main>

{footer}
<script src="{r}vua-xem.js?v=dev" defer></script>
<script src="{r}len-dau.js?v=dev" defer></script>
<script src="{r}cai-dat.js?v=dev" defer></script>
<script src="{r}bit-tro-ly.js?v=dev" defer></script>
<script src="{r}lo-trinh-nganh.js?v=dev" defer></script>
<script src="{r}lo-trinh-tiep.js?v=dev" defer></script>
<script src="{r}ban-tin.js?v=dev" defer></script>
</body>
</html>
'''


if __name__ == "__main__":
    (GOC / "index.html").write_text(trang("vi"), encoding="utf-8")
    (GOC / "en/index.html").write_text(trang("en"), encoding="utf-8")
    print("xong trang chủ:", ", ".join(str(v.get("so") or v["id"]) for v in VIDEO))
