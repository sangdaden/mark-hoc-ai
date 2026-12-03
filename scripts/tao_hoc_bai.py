"""Phần học trong bài (hoc-bai.js): kiểm nguồn viết tay data/hoc-bai/vi.json + en.json rồi ghi
data/hoc-bai.json và data/en/hoc-bai.json (phần chung) cùng data/(en/)phan-hoc/<bài>.json (mỗi bài một file) (trang bài tải file này khi mở, không cần tạo lại bai/*.html).

    python3 scripts/tao_hoc_bai.py
    python3 scripts/tao_hoc_bai.py --thieu     # chỉ in các bài chưa có phần học (để audit, viết thêm), không ghi file
    python3 scripts/tao_hoc_bai.py --noi-dung 07-chatbot-doan-chu [en]   # in dàn ý bài (id mục, tiêu đề, lời) để viết câu hỏi

Trò "Tự tay thử" (tuong-tac-bai.js) viết tay ở data/tuong-tac-bai/vi.json + en.json, gộp vào khóa "tt" của file từng bài.

Kiểm: bài có thật (cả bai/ và en/bai/), đoạn lo_o có trong bài, đáp án đúng nằm trong danh sách, mỗi đáp án sai có
giải thích, bản tiếng Anh đủ bài và cùng số lựa chọn. Thẻ "Thử 60 giây" (tro) chỉ ghi cho bài chưa có khối trò chơi
(id="thu-choi"); tên, lời mời và đường dẫn lấy từ data/tro-choi/<tên>.json.
"""
import json, pathlib, sys

R = pathlib.Path(__file__).resolve().parent.parent
loi = []


def doc(p):
    return json.loads((R / p).read_text(encoding="utf-8"))


def kiem_bai(lg, ten, b, goc):
    trang = R / ("en/bai" if lg == "en" else "bai") / (ten + ".html")
    if not trang.exists():
        loi.append(f"{lg}: không có trang {trang.relative_to(R)}"); return
    html = trang.read_text(encoding="utf-8")
    d = b.get("doan")
    if d:
        if f'id="{d["lo_o"]}"' not in html: loi.append(f"{lg} {ten}: không có đoạn {d['lo_o']}")
        if not 0 <= d["dung"] < len(d["lua_chon"]): loi.append(f"{lg} {ten}: doan.dung sai")
    for i, q in enumerate(b.get("kiem", [])):
        n = len(q["lua_chon"])
        if not 0 <= q["dung"] < n: loi.append(f"{lg} {ten}: kiem[{i}].dung sai")
        for k in range(n):
            if k != q["dung"] and str(k) not in q.get("sai", {}): loi.append(f"{lg} {ten}: kiem[{i}] thiếu giải thích đáp án sai {k}")
        for k in ("cau", "goi_y", "giai"):
            if not q.get(k): loi.append(f"{lg} {ten}: kiem[{i}] thiếu {k}")
    if goc:  # bản Anh phải khớp cấu trúc bản Việt
        if len(b.get("kiem", [])) != len(goc.get("kiem", [])): loi.append(f"en {ten}: số câu kiểm khác bản Việt")
        for q, g in zip(b.get("kiem", []), goc.get("kiem", [])):
            if q["dung"] != g["dung"] or len(q["lua_chon"]) != len(g["lua_chon"]): loi.append(f"en {ten}: câu \"{q['cau'][:30]}\" khác đáp án bản Việt")
        if (b.get("doan") or {}).get("dung") != (goc.get("doan") or {}).get("dung"): loi.append(f"en {ten}: câu đoán khác bản Việt")


KIEU_TT = {"phan_loai": ("nhom", "the"), "cham_tim": ("khoi",), "kich_ban": ("buoc",), "ghep": ("o", "mau_dau", "nhan_ra", "trong", "ket"), "mo_phong": ("mo_hinh",)}
MO_HINH = ("nhiet_do", "noron", "xuong_doc", "quy_mo", "qua_khit", "khung_hinh", "chuoi_buoc", "hai_mat", "tron", "lai_kep", "truc_doc", "dien", "gio_cho", "xep_ca")


def kiem_tt(lg, ten, t, goc):
    """Kiểm trò Tự tay thử của một bài; goc là bản Việt khi đang kiểm bản Anh (phải cùng kiểu, cùng số thẻ, cùng đáp án)."""
    ra = lambda x: loi.append(f"tt {lg} {ten}: {x}")
    if not (R / "bai" / (ten + ".html")).exists(): ra("không có bài"); return
    if t.get("loai") not in KIEU_TT: ra(f"kiểu lạ {t.get('loai')}"); return
    for k in ("ten", "moi") + KIEU_TT[t["loai"]]:
        if not t.get(k): ra(f"thiếu {k}")
    if t["loai"] == "phan_loai":
        for i, c in enumerate(t.get("the", [])):
            if not 0 <= c.get("dung", -1) < len(t["nhom"]) or not c.get("chu") or not c.get("vi_sao"): ra(f"thẻ {i} thiếu chu/vi_sao hoặc dung sai")
    if t["loai"] == "cham_tim":
        if not any(d.get("lo") for k in t["khoi"] for d in k["doan"]): ra("không có chỗ nào để tìm")
        for k in t["khoi"]:
            for d in k["doan"]:
                if d.get("lo") and not d.get("vi_sao"): ra(f"chỗ \"{d['chu'][:20]}\" thiếu vi_sao")
    if t["loai"] == "kich_ban":
        for i, b in enumerate(t["buoc"]):
            if not any(c.get("tot") for c in b["chon"]): ra(f"bước {i} không có lựa chọn an toàn")
            for c in b["chon"]:
                if not c.get("phan_hoi"): ra(f"bước {i} thiếu phan_hoi")
                if c.get("co") is not None and not 0 <= c["co"] < len(t.get("co", [])): ra(f"bước {i} co sai")
    if t["loai"] == "mo_phong" and t["mo_hinh"] not in MO_HINH: ra(f"mô hình lạ {t['mo_hinh']}")
    if goc:
        if goc.get("loai") != t["loai"] or goc.get("mo_hinh") != t.get("mo_hinh"): ra("khác kiểu bản Việt"); return
        hinh = lambda x: json.dumps(x, sort_keys=True, ensure_ascii=False)
        def khung(x):  # bỏ chữ, giữ cấu trúc và số
            if isinstance(x, dict): return {k: khung(v) for k, v in x.items()}
            if isinstance(x, list): return [khung(v) for v in x]
            return "" if isinstance(x, str) else x
        if hinh(khung(goc)) != hinh(khung(t)): ra("cấu trúc/số khác bản Việt")


def the_tro(lg):
    ra = {}
    for ten, gia in VI.get("tro", {}).items():
        file, _, q = gia.partition("?")
        f = R / "data" / "tro-choi" / (file + ".json")
        if not f.exists():
            loi.append(f"tro {ten}: không có data/tro-choi/{file}.json"); continue
        g = json.loads(f.read_text(encoding="utf-8"))
        trang = R / ("en/bai" if lg == "en" else "bai") / (ten + ".html")
        if not trang.exists():
            loi.append(f"tro: không có trang {trang.relative_to(R)}"); continue
        if 'id="thu-choi"' in trang.read_text(encoding="utf-8"):
            continue  # bài đã có khối trò chơi tạo sẵn
        url = g["url"].split("?")[0] if "{so}" in g["url"] else g["url"]
        if q: url = url.split("?")[0] + "?" + q
        ra[ten] = {"url": url, "ten": g["ten"][lg], "moi": g["moi"][lg]}
    return ra


def cau_on(lg):
    """Câu ôn của Lộ trình 7 ngày + Kiến thức chung, giống scripts/trang/ho-so.py (_hs_cau_hoi), để thẻ "Ôn nhanh"
    ở trang chủ và cuối bài (on-nhanh.js) dùng được mà không phải mở Hồ sơ học."""
    lt, kt = doc("data/lo-trinh-7-ngay.json")["ngay"], doc("data/bo-kiem-tra.json")["bo"]
    if lg == "en":
        lt = [{**a, **b, "cau_hoi": {**a["cau_hoi"], **b["cau_hoi"]}} for a, b in zip(lt, doc("data/en/lo-trinh-7-ngay.json")["ngay"])]
        kt = [{**a, "cau_hoi": [{**x, **y} for x, y in zip(a["cau_hoi"], b["cau_hoi"])]} for a, b in zip(kt, doc("data/en/bo-kiem-tra.json")["bo"])]
    ra = [{"id": f"n{i}", "cau": d["cau_hoi"]["cau"], "lua_chon": d["cau_hoi"]["lua_chon"], "dung": d["cau_hoi"]["dung"],
           "giai": d["cau_hoi"]["giai_thich"], "ngay": i} for i, d in enumerate(lt, 1)]
    for b in kt:
        if b.get("nhom") != "co-ban":
            continue
        for k, q in enumerate(b["cau_hoi"]):
            vs = set(q.get("video", []))
            x = {"id": f"{b['id']}-{k}", "cau": q["cau"], "giai": q["giai_thich"],
                 "ngay": next((i for i, d in enumerate(lt, 1) if vs & set(d["video"])), 8)}
            if q["loai"] == "dung-sai":
                x["lua_chon"], x["dung"] = (["True", "False"] if lg == "en" else ["Đúng", "Sai"]), (0 if q["dung"] else 1)
            else:
                x["lua_chon"], x["dung"] = q["lua_chon"], q["dap_an"]
            ra.append(x)
    return ra


def noi_dung(ten, lg="vi"):
    import html as H, re
    t = (R / ("en/bai" if lg == "en" else "bai") / (ten + ".html")).read_text(encoding="utf-8")
    t = t[t.find("<article"):t.find('<div class="post-end">')]
    for m in re.finditer(r'<h2 id="([^"]+)"[^>]*>(.*?)</h2>|<p[^>]*>(.*?)</p>', t, re.S):
        chu = H.unescape(re.sub(r"<[^>]+>", "", m.group(2) or m.group(3) or "")).strip()
        if chu: print(f"\n[{m.group(1)}] {chu}" if m.group(1) else "  " + chu)


if "--noi-dung" in sys.argv:
    a = sys.argv[sys.argv.index("--noi-dung") + 1:]
    noi_dung(a[0], a[1] if len(a) > 1 else "vi"); sys.exit(0)

VI, EN = doc("data/hoc-bai/vi.json"), doc("data/hoc-bai/en.json")
for ten, b in VI["bai"].items():
    kiem_bai("vi", ten, b, None)
    if ten not in EN["bai"]: loi.append(f"en: thiếu bài {ten}")
for ten, b in EN["bai"].items():
    if ten not in VI["bai"]: loi.append(f"en: bài {ten} không có bản Việt"); continue
    kiem_bai("en", ten, b, VI["bai"][ten])
TT_VI, TT_EN = doc("data/tuong-tac-bai/vi.json")["bai"], doc("data/tuong-tac-bai/en.json")["bai"]
for ten, t in TT_VI.items():
    kiem_tt("vi", ten, t, None)
    if ten not in TT_EN: loi.append(f"tt en: thiếu {ten}")
    else: kiem_tt("en", ten, TT_EN[ten], t)
    if ten not in VI["bai"]: loi.append(f"tt: {ten} chưa có phần học")
for ten in TT_EN:
    if ten not in TT_VI: loi.append(f"tt en: {ten} không có bản Việt")
for lg, src in (("vi", VI), ("en", EN)):
    if sorted(src.get("lo_trinh_goi_y", {})) != [str(i) for i in range(1, 8)]: loi.append(f"{lg}: lo_trinh_goi_y phải đủ 7 ngày")

tat_ca = sorted(f.stem for f in (R / "bai").glob("*.html"))
thieu = [t for t in tat_ca if t not in VI["bai"]]
if "--thieu" in sys.argv:
    print(f"{len(tat_ca) - len(thieu)}/{len(tat_ca)} bài có phần học. Còn thiếu {len(thieu)} bài:")
    print("\n".join(thieu)); sys.exit(0)

tro_vi, tro_en = the_tro("vi"), the_tro("en")
if loi:
    print("\n".join("LỖI " + x for x in loi)); sys.exit(1)

GHI = "Tự tạo bởi scripts/tao_hoc_bai.py từ data/hoc-bai/{lg}.json. Đừng sửa tay."
for lg, src, tro, dich in (("vi", VI, tro_vi, "data/hoc-bai.json"), ("en", EN, tro_en, "data/en/hoc-bai.json")):
    # File chung nhỏ (thẻ Thử 60 giây, gợi ý Lộ trình, câu ôn) + mỗi bài một file data/(en/)phan-hoc/<bài>.json để trang bài chỉ tải phần của mình
    (R / dich).write_text(json.dumps({"_ghi_chu": GHI.format(lg=lg), "tro": tro,
                                      "lo_trinh_goi_y": src["lo_trinh_goi_y"], "on": cau_on(lg)}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    thu_muc = R / dich.replace("hoc-bai.json", "phan-hoc")
    thu_muc.mkdir(exist_ok=True)
    for f in thu_muc.glob("*.json"):
        if f.stem not in src["bai"]: f.unlink()
    tt = TT_VI if lg == "vi" else TT_EN
    for ten, b in src["bai"].items():
        if ten in tt: b = {**b, "tt": tt[ten]}
        (thu_muc / (ten + ".json")).write_text(json.dumps(b, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"data/hoc-bai.json: {len(VI['bai'])}/{len(tat_ca)} bài có câu hỏi, {len(tro_vi)} bài thêm Thử 60 giây, {len(TT_VI)} bài có Tự tay thử")
if thieu: print(f"Còn {len(thieu)} bài chưa có phần học (xem: python3 scripts/tao_hoc_bai.py --thieu)")
