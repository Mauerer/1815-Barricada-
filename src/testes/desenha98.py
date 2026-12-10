# v98: desenha os rastros (rel/rastro98_*.json): os muros em cinza, cada soldado uma linha (cor pelo pelotão), e um ponto por
# quadro ao longo do tempo nos instantes pedidos
import json, sys, math
from PIL import Image, ImageDraw
d = json.load(open(sys.argv[1])); out = sys.argv[2]; xs = (-16, 16); zs = (-26, 24); W = 640; Hh = int(W * (zs[1] - zs[0]) / (xs[1] - xs[0]))
P = lambda x, z: ((x - xs[0]) / (xs[1] - xs[0]) * W, (zs[1] - z) / (zs[1] - zs[0]) * Hh)
im = Image.new('RGB', (W, Hh), (238, 236, 228)); g = ImageDraw.Draw(im)
for b in d['obst']:
    c, s = math.cos(b.get('ry', 0)), math.sin(b.get('ry', 0)); pts = []
    for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        lx, lz = u * b['hx'], v * b['hz']; pts.append(P(b['x'] + lx * c + lz * s, b['z'] - lx * s + lz * c))
    g.polygon(pts, fill=(120, 118, 112))
cor = [(200, 40, 40), (40, 80, 200), (40, 150, 60), (200, 140, 20)]
R = d['R']; n = len(R[0])
for i in range(n):
    L = [P(f[i][0], f[i][1]) for f in R]; k = R[0][i][2]
    g.line(L, fill=cor[k % 4] if k >= 0 else (90, 90, 90), width=1)
for t in [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else []:
    if t >= len(R): continue
    for f in R[t]:
        x, y = P(f[0], f[1]); g.ellipse((x - 3, y - 3, x + 3, y + 3), outline=(0, 0, 0), fill=(255, 255, 255))
im.save(out)
