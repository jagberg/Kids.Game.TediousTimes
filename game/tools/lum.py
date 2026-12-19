# lum.py — mean brightness (0..255) of screenshots, to check nothing is darker than the approved prototype.
# Usage: python3 tools/lum.py a.jpg b.jpg ...   (uses macOS `sips` to decode; no pip installs)
import subprocess, struct, sys, tempfile, os
def lum(path):
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, 'x.bmp')
        subprocess.run(['sips', '-s', 'format', 'bmp', '-Z', '160', path, '--out', out], check=True, capture_output=True)
        b = open(out, 'rb').read()
    off, = struct.unpack_from('<I', b, 10); w, h = struct.unpack_from('<ii', b, 18); bpp, = struct.unpack_from('<H', b, 28)
    n = bpp // 8; row = (w * n + 3) & ~3; tot = 0; dark = 0; cnt = 0
    for y in range(abs(h)):
        for x in range(w):
            i = off + y * row + x * n; l = .114 * b[i] + .587 * b[i + 1] + .299 * b[i + 2]; tot += l; cnt += 1; dark += l < 40
    return tot / cnt, dark / cnt
for p in sys.argv[1:]:
    m, d = lum(p); print(f'{m:6.1f} mean  {d * 100:5.1f}% very dark  {os.path.basename(p)}')
