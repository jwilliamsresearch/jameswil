"""Makes the model of Nottingham on /parm-x: public/parm-x/city.bin and buses.json, from PARM-X's own map data.
buses.json: each route as its kind (0 bus, 1 tram), then its corners in metres.
Run: python3 scripts/build-parmx-model.py /srv/code/parm-x/core/data http://127.0.0.1:3022
city.bin: the number of buildings (uint32), then how many corners each has (uint8), how tall each is in metres (uint8),
padding to an even length, and every corner as x and y in sixteenths of a metre (uint16)."""
import array, json, math, pathlib, struct, sys
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'public/parm-x'; W, H = 3500, 2750
city = json.loads((src / 'city.json').read_text()); counts, tall, xy = bytearray(), bytearray(), array.array('H')
def area(p): return abs(sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p)))) / 2
for b in city['buildings']:
    r = b['r'][0]; p = [(min(W, max(0, r[i])), min(H, max(0, r[i + 1]))) for i in range(0, len(r), 2)]; q = []
    for c in p:
        if not q or math.dist(c, q[-1]) > 1.2: q.append(c)
    # Corners that hardly turn don't show.
    q = [c for i, c in enumerate(q) if abs((c[0] - q[i - 1][0]) * (q[(i + 1) % len(q)][1] - c[1]) - (c[1] - q[i - 1][1]) * (q[(i + 1) % len(q)][0] - c[0])) > 1.5]
    if len(q) < 3 or len(q) > 255 or area(q) < 22: continue
    counts.append(len(q)); tall.append(min(255, round(b.get('h', 7)))); [xy.extend((round(x * 16), round(y * 16))) for x, y in q]
body = struct.pack('<I', len(counts)) + counts + tall; body += b'\0' * (len(body) % 2)
(out / 'city.bin').write_bytes(body + xy.tobytes()); print(len(counts), 'buildings,', len(xy) // 2, 'corners')

# Bus routes: each route's busiest pattern. Some operators only give the stops, so the gaps are filled in along the
# streets by PARM-X's own router, which has to be running: PORT=3022 cargo run -p parmx-site. It's given as the second argument.
import collections, urllib.request
server = sys.argv[2]; data = json.loads((src / 'transit.json').read_text()); used = collections.Counter((t[0], t[1], t[3]) for t in data['trips'] if t[0] < 2)
best = {}
for (kind, name, pattern), n in used.most_common(): best.setdefault((kind, name), pattern)
def drive(a, b):
    try: r = json.load(urllib.request.urlopen(f'{server}/api/route?mode=drive&x={a[0]}&y={a[1]}&tx={b[0]}&ty={b[1]}', timeout=10))
    except Exception: return None
    return r['points'] if r['metres'] < 1.45 * math.dist(a, b) + 60 else None
long = lambda p: sum(math.dist(p[i], p[i + 1]) for i in range(len(p) - 1)); inside = lambda p: 15 < p[0] < W - 15 and 15 < p[1] < H - 15
def thin(p, by=3):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; d = math.dist(a, b) or 1e-9; far = [abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / d if d > 1 else math.dist(a, q) for q in p[1:-1]]; m = max(far)
    if m <= by: return [a, b]
    k = far.index(m) + 1; return thin(p[:k + 1], by)[:-1] + thin(p[k:], by)
kept, drawn = [], set()
for (kind, name), pattern in best.items():
    l = data['lines'][data['patterns'][pattern]['l']]; p = [(l[i], l[i + 1]) for i in range(0, len(l), 2)]; runs, now = [], []
    for q in p:
        if not inside(q):
            runs.append(now); now = []; continue
        if now and kind == 0 and math.dist(now[-1], q) > 90:
            way = drive(now[-1], q)
            if way: now += [tuple(w) for w in way]
            else: runs.append(now); now = []
        now.append(q)
    for r in runs + [now]:
        r = [q for q in r if inside(q)]
        # Skip routes that only repeat streets that are already drawn.
        cells = {(int(x // 70), int(y // 70)) for x, y in r}
        if len(r) < 2 or long(r) < 700 or len(cells - drawn) < .22 * len(cells): continue
        drawn |= cells; kept.append([kind] + [round(v) for q in thin(r) for v in q])
(out / 'buses.json').write_text(json.dumps(kept, separators=(',', ':'))); print(len(kept), 'routes')
