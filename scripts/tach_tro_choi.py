"""Tách file trò chơi của Vũ Trụ Khác theo từng bài (chạy lúc đăng trang, workflow pages.yml).

assets/vu-tru-khac/tro-choi.js chứa mọi khuôn trò (hơn 800 KB) nên bài nào cũng phải tải hết. Script này đọc
<script id="vtk-tro-choi"> của từng bài, lấy đúng các khuôn bài đó dùng (cùng mọi hàm chúng gọi tới), ghi ra
assets/vu-tru-khac/tro/<bài>.js rồi đổi thẻ script trong bài sang file nhỏ. File gốc giữ nguyên để sửa và chạy thử ở máy;
file đã tách không lưu trong git.

    python3 scripts/tach_tro_choi.py [thư mục trang]     # mặc định là thư mục repo

File gốc phải giữ nếp đang có: mọi khai báo cấp ngoài thụt đúng 2 dấu cách ("  function ten(", "  var ..."), hàm đóng bằng "  }".
Sai nếp thì script dừng và báo dòng, không đổi trang nào.
"""
import json, pathlib, re, sys

R = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent)
GOC = R / "assets/vu-tru-khac/tro-choi.js"
DICH = R / "assets/vu-tru-khac/tro"
THE = re.compile(r'assets/vu-tru-khac/tro-choi\.js')
TU = re.compile(r"[A-Za-z_$][\w$]*")


def tach_nguon():
    """Trả về (phần đầu, {tên: mã}, thứ tự, {khuôn: hàm}, phần cuối)."""
    dong = GOC.read_text(encoding="utf-8").split("\n")
    i = dong.index("(function () {")
    dau_khuon = next(k for k, d in enumerate(dong) if d.startswith("  var KHUON = {"))
    dau, khoi, thu_tu = [], {}, []
    k = i + 1
    while k < dau_khuon:
        d = dong[k]
        m = re.match(r"  function ([\w$]+)\(", d)
        if m:
            j = k
            if not (d.rstrip().endswith("}") and d.count("{") == d.count("}")):  # hàm một dòng thì xong ngay
                j = next(x for x in range(k + 1, dau_khuon) if dong[x] == "  }")
            assert m[1] not in khoi, f"trùng tên hàm {m[1]} ở dòng {k + 1}"
            khoi[m[1]] = "\n".join(dong[k:j + 1]); thu_tu.append(m[1]); k = j + 1
            continue
        if d.strip() and not d.lstrip().startswith(("//", "/*")):
            assert re.match(r"  (var |if |try )", d) and (d.rstrip().endswith((";", "}"))), f"dòng {k + 1} lạ ở cấp ngoài: {d[:80]}"
            m = re.match(r"  var ([\w$]+) = ", d)
            if m and khoi:  # hằng số nằm giữa các hàm: đi theo hàm nào dùng nó
                khoi[m[1]] = d; thu_tu.append(m[1])
            else:
                dau.append(d)
        k += 1
    j = next(x for x in range(dau_khuon, len(dong)) if dong[x].rstrip().endswith("};"))
    bang = "\n".join(dong[dau_khuon:j + 1])
    khuon = dict(re.findall(r'"([\w-]+)": ([\w$]+)', bang))
    k = j + 1
    while True:
        m = re.match(r'  KHUON\["([\w-]+)"\] = ([\w$]+);', dong[k])
        if m:
            khuon[m[1]] = m[2]
        elif re.match(r"  (function|ds\.)", dong[k]):
            break
        else:
            assert not dong[k].strip() or dong[k].lstrip().startswith("//"), f"dòng {k + 1} lạ trong bảng đăng ký: {dong[k][:80]}"
        k += 1
    for t, h in khuon.items():
        assert h in khoi, f"khuôn {t} trỏ tới hàm không có: {h}"
    return dau, khoi, thu_tu, khuon, "\n".join(dong[k:])


def dong_goi(dung, dau, khoi, thu_tu, khuon, cuoi):
    can, hang = set(), [khuon[k] for k in dung] + [t for t in TU.findall(cuoi) if t in khoi]
    while hang:
        t = hang.pop()
        if t in can:
            continue
        can.add(t)
        hang += [x for x in set(TU.findall(khoi[t])) if x in khoi and x not in can]
    bang = "  var KHUON = { " + ", ".join(f'"{k}": {khuon[k]}' for k in dung) + " };"
    return "\n".join(["// Tách tự động từ tro-choi.js (scripts/tach_tro_choi.py), đừng sửa ở đây", "(function () {", *dau,
                      *(khoi[t] for t in thu_tu if t in can), bang, cuoi])


def main():
    nguon = tach_nguon()
    khuon = nguon[3]
    trang = {}
    for f in sorted([*R.glob("vu-tru-khac/*.html"), *R.glob("en/vu-tru-khac/*.html")]):
        x = f.read_text(encoding="utf-8")
        m = re.search(r'<script type="application/json" id="vtk-tro-choi">(.*?)</script>', x, re.S)
        if not m or not THE.search(x):
            continue
        dung = list(dict.fromkeys(g["khuon"] for g in json.loads(m[1])))
        la = [k for k in dung if k not in khuon]
        assert not la, f"{f.name}: khuôn chưa đăng ký {la}"
        trang[f] = (x, dung)
    DICH.mkdir(exist_ok=True)
    co, tong = {}, 0
    for f, (x, dung) in trang.items():
        ten = f.stem
        for k in co.get(ten, []):
            if k not in dung:
                dung.append(k)
        co[ten] = dung
    for ten, dung in co.items():
        ma = dong_goi(dung, *nguon)
        (DICH / f"{ten}.js").write_text(ma, encoding="utf-8")
        tong += len(ma.encode())
    for f, (x, _) in trang.items():
        f.write_text(THE.sub(f"assets/vu-tru-khac/tro/{f.stem}.js", x), encoding="utf-8")
    print(f"Tách trò chơi: {len(trang)} trang, {len(co)} file, trung bình {tong // max(1, len(co)) // 1024} KB (file gốc {GOC.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
