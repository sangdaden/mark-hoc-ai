"""In "can=1" khi hôm nay hoặc hôm qua (giờ Việt Nam) có bài báo đổi trạng thái, ngược lại "can=0".

Dùng trong .github/workflows/pages.yml cho lịch chạy hằng đêm (C2, audit 10/12/2026): bài báo chỉ đổi
trạng thái vào ngày video lên và ngày mở (scripts/tao_bai_bao.py), nên các đêm khác không cần dựng lại trang.
Xét cả hôm qua vì lịch của GitHub có khi chạy trễ nhiều giờ.

    python3 scripts/xet_bai_bao_doi_ngay.py [--hom-nay 2026-12-10]
"""
import argparse
import datetime as dt
import json
import pathlib

GOC = pathlib.Path(__file__).resolve().parent.parent


def ngay_doi(muc, lich):
    nv = muc.get("ngay_video") or lich.get(str(muc.get("video")))
    ngay_video = dt.date.fromisoformat(nv) if nv else None
    ngay_mo = (dt.date.fromisoformat(muc["ngay_mo"]) if muc.get("ngay_mo")
               else ngay_video + dt.timedelta(days=7) if ngay_video else None)
    return {d for d in (ngay_video, ngay_mo) if d}


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--hom-nay")
    a = a.parse_args()
    hom_nay = (dt.date.fromisoformat(a.hom_nay) if a.hom_nay
               else (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=7)).date())
    xet = {hom_nay, hom_nay - dt.timedelta(days=1)}
    lich_p = GOC / "data" / "lich-ra-mat.json"
    lich = json.loads(lich_p.read_text(encoding="utf8")) if lich_p.exists() else {}
    if isinstance(lich, dict) and "lich" in lich and isinstance(lich["lich"], dict):
        lich = lich["lich"]
    bai = json.loads((GOC / "bai-bao-nguon" / "bai-bao.json").read_text(encoding="utf8"))
    can = any(ngay_doi(m, lich) & xet for m in bai)
    print("can=1" if can else "can=0")


if __name__ == "__main__":
    main()
