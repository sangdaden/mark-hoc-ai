"""Đổi bộ mặt Mark nhỏ (assets/mat-mark/*.svg) sang nét mới 27/12/2026: mắt có lòng trắng, mặt và tóc có khối sáng tối.

    python3 scripts/mat_mark_moi.py      # sửa tại chỗ, chạy lại bao nhiêu lần cũng được (hình đã đổi thì bỏ qua)

Giữ nguyên biểu cảm, phụ kiện, viewBox và nét viền đen của từng hình. Hình mới vẽ thêm theo nét cũ thì chạy lại script.
"""
import pathlib
import re

THU = pathlib.Path(__file__).resolve().parent.parent / "assets" / "mat-mark"
DAU = '<ellipse cx="140" cy="122" rx="78" ry="74" fill="#F8D5B8" stroke="#0F172A" stroke-width="5"/>'
TOC = '<path d="M62 120 C54 50 104 30 140 32 C188 30 226 56 218 118 C206 96 190 86 172 88 C176 76 166 66 152 70 C130 80 104 84 82 98 C72 104 66 112 62 120 Z" fill="#1B1A2E"'
SANG_TOC = '<path d="M74 92 C80 62 104 46 128 41" stroke="#4A4866" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>'
# bóng tím nhạt ôm mép phải dưới của mặt, theo cùng hướng sáng với Mark lớn
BONG = '<path d="M206 86 C214 130 188 178 124 186 C172 196 212 168 215.500 122 C215.500 108 212 95 206 86 Z" fill="#8A5A86" opacity=".22"/>'


def doi(s):
    if "mat-moi" in s:
        return s
    # mắt chấm đen nằm trong tròng kính: thêm lòng trắng phía sau
    def mat(m):
        x, y, r = float(m[1]), float(m[2]), float(m[3])
        if not (5 <= r <= 12 and min(abs(x - 112), abs(x - 168)) <= 9 and abs(y - 134) <= 9):
            return m[0]
        gx = 112 if abs(x - 112) < abs(x - 168) else 168
        lx, ly = gx + (x - gx) * .45, 134 + (y - 134) * .45
        return f'<circle cx="{lx:g}" cy="{ly:g}" r="16.5" fill="#fff" stroke="#0F172A" stroke-width="3"/>' + m[0]
    s = re.sub(r'<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#0F172A"/>', mat, s)
    if DAU in s:
        s = s.replace(DAU, DAU + BONG, 1)
    i = s.find(TOC)
    if i >= 0:
        j = s.index("/>", i) + 2
        s = s[:j] + SANG_TOC + s[j:]
    return s.replace("<svg ", '<svg data-net="mat-moi" ', 1)


if __name__ == "__main__":
    n = 0
    for f in sorted(THU.glob("*.svg")):
        cu = f.read_text(encoding="utf-8")
        moi = doi(cu)
        if moi != cu:
            f.write_text(moi, encoding="utf-8")
            n += 1
    print(f"Đã đổi {n} hình trong {THU.name}")
