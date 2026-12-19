#!/usr/bin/env python3
"""The pinball table: one description, used by both versions of the game.

    python3 tools/table.py            # writes pinball_table.h (C) and the table inside web/pinball.js (browser)
    python3 tools/table.py --preview  # also writes table.png, the whole table 4x enlarged

The table is 64 pixels wide and 192 high: higher than the upright screen (64x128), which shows 120 rows of
it under the score bar and scrolls with the ball. Coordinates are pixels of the table, y down. A point (x, y)
is the centre of pixel (x, y). Everything the ball can touch is a line or a circle in this file; the picture
behind the moving parts is drawn from the same lines, so what you see is what the ball hits.

From top to bottom: the arch with four top lanes, three bumpers between the two orbit lanes, the island with
the scoop in its underside, a bank of drop targets on each side, and the slingshots, outlanes and flippers.
"""
import json
import math
import os
import sys

from PIL import Image, ImageDraw

W, H = 64, 192
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# kinds of line
WALL, GATE, SLING, TARGET, PLUNGER = 0, 1, 2, 3, 4

FIELD = 56                    # the playfield is x 0..56, the plunger lane is to the right of it
LANE_X = 59.5                 # centre of the plunger lane
PLUNGER_Y = H - 8             # top of the plunger at rest
PIVOT_L, PIVOT_R = (12, H - 18), (FIELD - 12, H - 18)
SPIN_Y = 44                   # the spinner hangs in the left orbit lane
LOOP_Y = 22                   # a ball that passes this row upwards in an orbit lane has made a loop
SCOOP = (28, 88)              # where the scoop holds the ball
# The ramp: a ball that comes up into the cup of the island fast enough runs up over the island, and a wire
# track brings it down the left side to the left flipper. The ball follows these points; it does not touch
# anything else on the way. RAMP_LOCK is the point where a ball waits while a multiball starts.
RAMP = [(28, 90), (28, 77), (26.5, 72.5), (23, 70.5), (19, 71), (16, 74), (15, 78), (15, 147)]
RAMP_LOCK = 4
POST = (28, H - 11)           # the post between the flippers: up for a while after a finished bank, it keeps the ball in play
RAMP_LAMPS = [(37, 72), (40, 77), (37, 82)]   # one lights for every ramp shot; three start a multiball

lines = []   # x1, y1, x2, y2, kind, id, bounce (percent)


def line(x1, y1, x2, y2, kind=WALL, id=0, bounce=30):
    lines.append((x1, y1, x2, y2, kind, id, bounce))


def path(points, kind=WALL, **kw):
    for a, b in zip(points, points[1:]):
        line(*a, *b, kind, **kw)


def both(points, **kw):
    """The same wall on the left and, mirrored, on the right of the playfield."""
    path(points, **kw)
    path([(FIELD - x, y) for x, y in points], **kw)


def arc(cx, cy, r, a0, a1, n=8):
    """n straight pieces of a circle, from angle a0 to a1 in degrees (0 = right, 90 = down)."""
    return [(round(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n))),
             round(cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n)))) for i in range(n + 1)]


# outer shape: left wall, the arch with two rounded corners, right wall
path([(0, H - 1), (0, 18)], bounce=20)
path(arc(16, 18, 16, 180, 270), bounce=15)
path([(16, 2), (47, 2)], bounce=20)
path(arc(47, 18, 16, 270, 360), bounce=15)
path([(63, 18), (63, H - 1)], bounce=20)
# plunger lane: the wall between lane and playfield. Above it a one-way gate in the shape of the arch:
# the ball from the plunger goes through it, a ball that comes round the top is led down the right orbit lane.
# (A gate stops a ball on its right-hand side, seen along the line.)
path([(FIELD, H - 1), (FIELD, 18)], bounce=20)
path(arc(40, 18, 16, 270, 360), kind=GATE, bounce=15)
# orbit lanes along both sides: their inner walls also close the bumper area, down to a gap
# through which the balls leave the bumpers
both([(8, 18), (8, 60)], bounce=20)
# dividers of the four top lanes (the orbit walls are the outer two)
for x in (18, 28, 38):
    line(x, 14, x, 24, bounce=30)
# the island in the middle. Its roof is the floor of the bumper area and slopes to the gaps in the orbit
# walls; its two long sides lead a ball from the flippers up into the orbit lanes; the cup in its
# underside is the scoop.
path([(28, 62), (45, 71), (34, 96), (32, 92), (32, 84), (24, 84), (24, 92), (22, 96), (11, 71), (28, 62)], bounce=20)
# a ledge above each bank of drop targets: it sends balls that come down the wall back into the field
both([(0, 99), (6, 107), (0, 107)], bounce=20)
# drop targets: three on each side
for i, y in enumerate((110, 118, 126)):
    line(2, y, 2, y + 5, TARGET, i, bounce=50)
    line(FIELD - 2, y, FIELD - 2, y + 5, TARGET, 3 + i, bounce=50)
# outlanes: a guide on each side; a ball that gets behind it is lost, unless the kickback is lit
both([(7, 146), (7, H - 1)], bounce=30)
# slingshots: they lead the ball to the flippers and kick it away when it comes in hard
line(7, 154, 12, 172, SLING, 0)
line(FIELD - 7, 154, FIELD - 12, 172, SLING, 1)
# apron below the flippers, a funnel to the drain
both([(12, H - 15), (23, H - 1)], bounce=20)
# the plunger top (moves down while you pull)
line(FIELD, PLUNGER_Y, 63, PLUNGER_Y, PLUNGER, bounce=0)

bumpers = [(18, 35, 4.5), (38, 35, 4.5), (28, 48, 4.5)]    # x, y, radius
JITTER = [9, -13, 4, -7, 13, -4, 7, -9]                    # degrees a bumper kick is turned, one after the other
lanes = [(13, 19), (23, 19), (33, 19), (43, 19)]            # lamp of each top lane
lane_half = 5                                               # half the width of a lane
ramp_len = [0.0]                                            # how far along the ramp each of its points is
for (xa, ya), (xb, yb) in zip(RAMP, RAMP[1:]):
    ramp_len.append(round(ramp_len[-1] + math.hypot(xb - xa, yb - ya), 2))
table = dict(
    W=W, H=H, lines=lines, bumpers=bumpers, lanes=lanes, laneHalf=lane_half,
    laneX=LANE_X, plungerY=PLUNGER_Y, pivotL=PIVOT_L, pivotR=PIVOT_R,
    field=FIELD, spinY=SPIN_Y, loopY=LOOP_Y, scoop=SCOOP, jitter=JITTER,
    post=POST, ramp=RAMP, rampLen=ramp_len, rampLock=RAMP_LOCK, rampLamps=RAMP_LAMPS,
)


def render():
    """The picture behind the moving parts: walls, lamps, shading. 1 = dark pixel."""
    im = Image.new('1', (W, H), 0)
    d = ImageDraw.Draw(im)

    def dots(points):
        for x, y in points:
            im.putpixel((x, y), 1)

    for x1, y1, x2, y2, kind, id, _ in lines:
        if kind in (TARGET, PLUNGER):
            continue                      # drawn by the game: they move
        if kind == GATE:
            continue                      # dotted, see below: the ball goes through from the lane side
        d.line((x1, y1, x2, y2), fill=1)
    gate = Image.new('1', (W, H), 0)
    for x1, y1, x2, y2, kind, id, _ in lines:
        if kind == GATE:
            ImageDraw.Draw(gate).line((x1, y1, x2, y2), fill=1)
    dots((x, y) for y in range(H) for x in range(W) if gate.getpixel((x, y)) and (x + y) % 2 == 0)
    # everything outside the playfield is dark: the corners above the arch, the blocks behind the slingshots,
    # the island and the ledges above the drop targets
    closed = im.copy()
    cd = ImageDraw.Draw(closed)
    for x in (PIVOT_L[0], PIVOT_R[0]):
        cd.line((x, PIVOT_L[1] - 2, x, PIVOT_L[1] + 3), fill=1)      # the flipper pivots close the blocks
    for seed in ((0, 0), (63, 0), (10, H - 8), (FIELD - 10, H - 8), (28, 70), (2, 105), (FIELD - 2, 105)):
        tmp = closed.copy()
        ImageDraw.floodfill(tmp, seed, 1)
        for y in range(H):
            for x in range(W):
                if tmp.getpixel((x, y)) and not closed.getpixel((x, y)):
                    im.putpixel((x, y), 1)
    # the ramp: a light track over the dark island, then two dotted rails down to the left flipper
    inside = [(x, y) for y in range(60, 100) for x in range(W) if im.getpixel((x, y))]
    track = Image.new('1', (W, H), 0)
    td = ImageDraw.Draw(track)
    pts = [(28, 86)] + RAMP[1:7] + [(15, 82)]
    for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
        for i in range(41):
            x, y = xa + (xb - xa) * i / 40, ya + (yb - ya) * i / 40
            td.ellipse((x - 2.5, y - 2.5, x + 2.5, y + 2.5), fill=1)
    for x, y in inside:
        if track.getpixel((x, y)):
            im.putpixel((x, y), 0)
    # the sides of the island stay whole: the ball below the ramp still bounces off them
    for x1, y1, x2, y2, kind, id, _ in lines:
        if kind == WALL and 60 < min(y1, y2) and max(y1, y2) <= 96 and 8 <= min(x1, x2) and max(x1, x2) <= 48 and y1 != y2:
            d.line((x1, y1, x2, y2), fill=1)
    dots((x, y) for x in (11, 19) for y in range(76, 148, 2) if not im.getpixel((x, y)) and not (x == 19 and y < 86))
    # the three ramp lamps on the island: small rings, the game fills them in
    for x, y in RAMP_LAMPS:
        for dx, dy in ((-1, -1), (0, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (0, 1), (1, 1)):
            im.putpixel((x + dx, y + dy), 0)
    # bumpers: a ring with a dot
    for x, y, r in bumpers:
        d.ellipse((x - 4, y - 4, x + 4, y + 4), outline=1)
        d.rectangle((x - 1, y - 1, x + 1, y + 1), fill=1)
    # lamps of the top lanes: small rings, the game fills them in
    for x, y in lanes:
        d.rectangle((x - 1, y - 1, x + 1, y + 1), outline=1)
    # rounded tops of the lane dividers and the orbit walls
    for x, y in ((8, 18), (18, 14), (28, 14), (38, 14), (48, 18)):
        d.line((x - 1, y, x + 1, y), fill=1)
    # the hole of the scoop
    sx, sy = SCOOP
    dots([(sx - 1, sy - 2), (sx, sy - 2), (sx + 1, sy - 2), (sx - 2, sy - 1), (sx + 2, sy - 1), (sx - 2, sy), (sx + 2, sy),
          (sx - 2, sy + 1), (sx + 2, sy + 1), (sx - 1, sy + 2), (sx, sy + 2), (sx + 1, sy + 2)])
    # two chevrons that point at the scoop, and an arrow to each orbit lane
    for y in (103, 108):
        dots([(28, y), (27, y + 1), (29, y + 1), (26, y + 2), (30, y + 2)])
    for x, step in ((34, 1), (FIELD - 34, -1)):
        dots([(x + step, 108), (x + 2 * step, 108), (x + 3 * step, 108), (x + 2 * step, 109), (x + 3 * step, 109),
              (x + step, 110), (x + 3 * step, 110), (x, 111)])
    # small arrows that point at the drop targets
    for tip, step in ((22, 1), (FIELD - 22, -1)):
        for k in range(3):
            dots((tip + step * k, yy) for yy in range(120 - k, 120 + k + 1))
    # the posts the spinner turns on
    dots([(1, SPIN_Y), (7, SPIN_Y)])
    # a few inserts on the open playfield
    for x, y in ((23, 136), (33, 136), (28, 144), (28, 128)):
        dots([(x, y - 1), (x - 1, y), (x + 1, y), (x, y + 1)])
    # flipper pivots
    for x, y in (PIVOT_L, PIVOT_R):
        d.rectangle((x - 1, y - 1, x + 1, y + 1), fill=1)
    return im


def main():
    im = render()
    # C header
    c = ['/* Made by tools/table.py: do not edit by hand. */', '#pragma once', '#include <stdint.h>', '']
    c.append('#define TABLE_W %d\n#define TABLE_H %d' % (W, H))
    c.append('typedef struct {\n    int16_t x1, y1, x2, y2;\n    uint8_t kind, id, bounce;\n} TableLine;')
    c.append('enum { LineWall, LineGate, LineSling, LineTarget, LinePlunger };')
    c.append('#define TABLE_LINES %d' % len(lines))
    c.append('static const TableLine table_lines[TABLE_LINES] = {')
    c += ['    {%d, %d, %d, %d, %d, %d, %d},' % l for l in lines]
    c.append('};')
    c.append('#define TABLE_BUMPERS %d' % len(bumpers))
    c.append('static const float table_bumpers[TABLE_BUMPERS][3] = {%s};' % ', '.join('{%.1ff, %.1ff, %.1ff}' % (x, y, r) for x, y, r in bumpers))
    c.append('#define TABLE_LANES %d' % len(lanes))
    c.append('static const uint8_t table_lanes[TABLE_LANES][2] = {%s};' % ', '.join('{%d, %d}' % l for l in lanes))
    c.append('#define LANE_HALF %d' % lane_half)
    c.append('#define FIELD_X %d' % FIELD)
    c.append('#define LANE_X %.1ff' % LANE_X)
    c.append('#define PLUNGER_Y %d' % PLUNGER_Y)
    c.append('#define PIVOT_LX %d\n#define PIVOT_LY %d\n#define PIVOT_RX %d\n#define PIVOT_RY %d' % (*PIVOT_L, *PIVOT_R))
    c.append('#define SPIN_Y %d\n#define LOOP_Y %d\n#define SCOOP_X %d\n#define SCOOP_Y %d' % (SPIN_Y, LOOP_Y, *SCOOP))
    c.append('#define POST_X %d\n#define POST_Y %d' % POST)
    c.append('/* the ramp: its points, how far along the ramp each one is, and the point where a ball waits */')
    c.append('#define RAMP_POINTS %d\n#define RAMP_LOCK %d' % (len(RAMP), RAMP_LOCK))
    c.append('static const float table_ramp[RAMP_POINTS][2] = {%s};' % ', '.join('{%.1ff, %.1ff}' % q for q in RAMP))
    c.append('static const float table_ramp_len[RAMP_POINTS] = {%s};' % ', '.join('%.2ff' % v for v in ramp_len))
    c.append('static const uint8_t table_ramp_lamps[3][2] = {%s};' % ', '.join('{%d, %d}' % q for q in RAMP_LAMPS))
    c.append('/* a bumper kick is turned by the next of these angles: cosine and sine */')
    c.append('#define BUMPER_JITTER %d' % len(JITTER))
    c.append('static const float bumper_jitter[BUMPER_JITTER][2] = {%s};' % ', '.join('{%.6ff, %.6ff}' % (math.cos(math.radians(a)), math.sin(math.radians(a))) for a in JITTER))
    # the picture behind the moving parts as runs of dark pixels per row: quick to draw on the Flipper
    runs, starts = [], []
    for y in range(H):
        starts.append(len(runs))
        x = 0
        while x < W:
            if im.getpixel((x, y)):
                x0 = x
                while x < W and im.getpixel((x, y)):
                    x += 1
                runs.append((x0, x - x0))
            else:
                x += 1
    starts.append(len(runs))
    c.append('/* the picture behind the moving parts: the runs of dark pixels (x, length) of row y are')
    c.append('   table_runs[table_row_start[y]] up to table_runs[table_row_start[y + 1]] */')
    c.append('static const uint16_t table_row_start[TABLE_H + 1] = {')
    for i in range(0, len(starts), 16):
        c.append('    ' + ', '.join('%d' % v for v in starts[i:i + 16]) + ',')
    c.append('};')
    c.append('#define TABLE_RUNS %d' % len(runs))
    c.append('static const uint8_t table_runs[TABLE_RUNS][2] = {')
    for i in range(0, len(runs), 8):
        c.append('    ' + ', '.join('{%d, %d}' % r for r in runs[i:i + 8]) + ',')
    c.append('};\n')
    with open(os.path.join(ROOT, 'pinball_table.h'), 'w') as f:
        f.write('\n'.join(c))
    # browser: the table goes into web/pinball.js, between the two markers
    data = []
    for y in range(H):
        for b in range(W // 8):
            data.append(sum(1 << i for i in range(8) if im.getpixel((b * 8 + i, y))))
    js = 'const TABLE=' + json.dumps(dict(table, bg=''.join('%02x' % v for v in data)), separators=(',', ':')) + ';'
    path_js = os.path.join(ROOT, 'web', 'pinball.js')
    with open(path_js) as f:
        src = f.read()
    a, b = src.index('/*TABLE-BEGIN*/'), src.index('/*TABLE-END*/')
    with open(path_js, 'w') as f:
        f.write(src[:a] + '/*TABLE-BEGIN*/\n' + js + '\n' + src[b:])
    if '--preview' in sys.argv:
        s = 4
        big = Image.new('RGB', (W * s, H * s), (255, 138, 0))
        for y in range(H):
            for x in range(W):
                if im.getpixel((x, y)):
                    big.paste((28, 18, 8), (x * s, y * s, x * s + s, y * s + s))
        big.save(os.path.join(ROOT, 'table.png'))


if __name__ == '__main__':
    main()
