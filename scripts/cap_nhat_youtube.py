"""Cập nhật data/youtube-id.json: mã video YouTube đã đăng của từng video mới, để bài viết nhúng trình phát.

    python3 scripts/cap_nhat_youtube.py                         # đọc /mnt/project-files/videos/so-cai/so-cai.json
    python3 scripts/cap_nhat_youtube.py <đường dẫn so-cai.json>
    python3 scripts/cap_nhat_youtube.py --thu 303=aaaaaaaaaaa  # thêm mã giả để thử giao diện (không dùng khi đăng thật)

Chạy lại mỗi tuần (sau khi cập nhật sổ cái), rồi chạy scripts/tao_bai_viet.py.
Nguồn: bai_metricool trong sổ cái, bài có networks[].network == "youtube", status "PUBLISHED" và publicUrl;
số video lấy từ trường _video ("<số>-<slug>_<bản>"). Bài tổng hợp (tron-bo) không gắn với một số video nên bỏ qua.
Mỗi video chọn: bản ngang (video dài) trước, rồi bản dọc chính (Short), cuối cùng mới tới clip cắt từ video.
Ghi mọi video đã đăng (Sang duyệt 16/10: cả 01-302, không theo ngưỡng ảnh VIDEO_MOI_TU).
Tập phụ ("05-1-radar-..." trong data/video-phu.json) ghi khóa "5.1"; bản ngang không có số ("lidar_ngang-16x9")
ghép theo slug trong data/videos.json.
Kết quả: {"<số>": {"id": "<mã 11 ký tự>", "loai": "dai" | "short"}}.
Gộp vào file đang có: mã trong sổ cái thay mã cũ của cùng số, số không có trong sổ cái thì giữ nguyên (nhiều mã được thêm tay từ kênh).
Không thấy sổ cái thì dừng, không ghi gì.
"""
import json, pathlib, re, sys

R = pathlib.Path(__file__).resolve().parent.parent
OUT = R / "data" / "youtube-id.json"
args = [a for a in sys.argv[1:] if not a.startswith("--") and "=" not in a]
SO_CAI = pathlib.Path(args[0] if args else "/mnt/project-files/videos/so-cai/so-cai.json")


def ma_youtube(url):
    m = re.search(r"(?:v=|youtu\.be/|/shorts/|/embed/)([A-Za-z0-9_-]{11})", url or "")
    return m.group(1) if m else None


def uu_tien(ban):
    if "clip" in ban or ban.startswith("meo"):
        return 0, "short"
    if "ngang" in ban:
        return 2, "dai"
    return 1, "short"


def doc_so_cai():
    d = json.loads(SO_CAI.read_text(encoding="utf-8"))
    phu = {f'{int(str(x["so"]).split(".")[0]):02d}-{str(x["so"]).split(".")[1]}-{x["slug"]}': str(x["so"])
           for ss in json.loads((R / "data" / "video-phu.json").read_text(encoding="utf-8"))["series"] for x in ss["tap"]}
    theo_slug = {v["slug"]: str(v["so"]) for v in json.loads((R / "data" / "videos.json").read_text(encoding="utf-8"))}
    chon = {}
    for bai in d.get("bai_metricool", []):
        ten, _, ban = (bai.get("_video") or "").partition("_")
        m = re.match(r"(\d+)-", ten)
        if ten in phu:
            so = phu[ten]
        elif m:
            so = str(int(m.group(1)))
        elif ten in theo_slug and "tron-bo" not in ban:
            so = theo_slug[ten]
        else:
            continue
        for n in bai.get("networks", []):
            ma = ma_youtube(n.get("publicUrl")) if n.get("network") == "youtube" and n.get("status") == "PUBLISHED" else None
            if not ma:
                continue
            diem, loai = uu_tien(ban)
            if so not in chon or diem > chon[so][0]:
                chon[so] = (diem, {"id": ma, "loai": loai})
    return {so: x for so, (_, x) in chon.items()}


if __name__ == "__main__":
    if not SO_CAI.exists() and "--thu" not in sys.argv:
        sys.exit(f"không thấy sổ cái {SO_CAI}, giữ nguyên {OUT.relative_to(R)}")
    cu = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    moi_doc = doc_so_cai() if SO_CAI.exists() else {}
    for so in sorted(set(cu) & set(moi_doc)):
        if cu[so] != moi_doc[so]:
            print(f"#{so}: {cu[so]['id']} ({cu[so]['loai']}) đổi thành {moi_doc[so]['id']} ({moi_doc[so]['loai']})")
    tat_ca = {**cu, **moi_doc}
    for a in [x for x in sys.argv[1:] if re.match(r"\d+(?:\.\d+)?=[A-Za-z0-9_-]{11}(:dai|:short)?$", x)] if "--thu" in sys.argv else []:
        so, ma = a.split("=")
        ma, _, loai = ma.partition(":")
        tat_ca[so] = {"id": ma, "loai": loai or "dai"}
    xep = lambda so: [int(x) for x in so.split(".")]
    moi = {so: tat_ca[so] for so in sorted(tat_ca, key=xep)}
    OUT.write_text(json.dumps(moi, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"YouTube đã đăng: ghi {len(moi)} video vào {OUT.relative_to(R)} (thêm {len(set(moi) - set(cu))})")
