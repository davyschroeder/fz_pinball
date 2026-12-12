#!/usr/bin/env python3
"""The pinball table: one description, used by both versions of the game.

    python3 tools/table.py            # writes pinball_table.h (C) and the table inside web/pinball.js (browser)
    python3 tools/table.py --preview  # also writes table.png, 6x enlarged

Coordinates are pixels on the upright screen: 64 wide, 128 high, y down. A point (x, y) is the centre of
pixel (x, y). Everything the ball can touch is a line or a circle in this file; the background picture is
drawn from the same lines, so what you see is what the ball hits.
"""
import json
import os
import sys

from PIL import Image, ImageDraw

W, H = 64, 128
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# kinds of line
WALL, GATE, SLING, TARGET, PLUNGER = 0, 1, 2, 3, 4

LANE_X = 59.5                 # centre of the plunger lane
PLUNGER_Y = 120               # top of the plunger at rest
PIVOT_L, PIVOT_R = (13, 110), (43, 110)

lines = []   # x1, y1, x2, y2, kind, id, bounce (percent)


def line(x1, y1, x2, y2, kind=WALL, id=0, bounce=45):
    lines.append((x1, y1, x2, y2, kind, id, bounce))


def path(points, **kw):
    for a, b in zip(points, points[1:]):
        line(*a, *b, **kw)


# outer shape: left wall, arched top, right wall
path([(0, 127), (0, 26)])
path([(0, 26), (2, 17), (7, 11), (15, 9)], bounce=25)
path([(15, 9), (47, 9)], bounce=35)
path([(47, 9), (54, 11), (60, 16), (63, 26)], bounce=25)
path([(63, 26), (63, 127)], bounce=20)
# plunger lane: the wall between lane and playfield, and the one-way gate above it
path([(56, 127), (56, 30)], bounce=30)
line(56, 13, 56, 30, GATE)
# dividers of the three top lanes
for x in (13, 23, 33, 43):
    line(x, 16, x, 23, bounce=40)
# outlanes: a guide on each side; a ball that gets behind it is lost, unless the kickback is lit
line(7, 82, 7, 127, bounce=30)
line(49, 82, 49, 127, bounce=30)
# slingshots: they lead the ball to the flippers and kick it away when it comes in hard
line(7, 90, 13, 108, SLING, 0)
line(49, 90, 43, 108, SLING, 1)
# apron below the flippers, a funnel to the drain
line(13, 113, 23, 127, bounce=20)
line(43, 113, 33, 127, bounce=20)
# drop targets: three on each side
for i, y in enumerate((58, 66, 74)):
    line(2, y, 2, y + 5, TARGET, i, bounce=50)
    line(54, y, 54, y + 5, TARGET, 3 + i, bounce=50)
# the plunger top (moves down while you pull)
line(56, PLUNGER_Y, 63, PLUNGER_Y, PLUNGER, bounce=0)

bumpers = [(15, 37, 4.5), (41, 37, 4.5), (28, 49, 4.5)]   # x, y, radius
lanes = [(18, 19), (28, 19), (38, 19)]                     # lamp of each top lane
lane_half = 5                                              # half the width of a lane
table = dict(
    W=W, H=H, lines=lines, bumpers=bumpers, lanes=lanes, laneHalf=lane_half,
    laneX=LANE_X, plungerY=PLUNGER_Y, pivotL=PIVOT_L, pivotR=PIVOT_R,
)


def render():
    """The picture behind the moving parts: walls, lamps, shading. 1 = dark pixel."""
    im = Image.new('1', (W, H), 0)
    d = ImageDraw.Draw(im)
    for x1, y1, x2, y2, kind, id, _ in lines:
        if kind in (TARGET, PLUNGER):
            continue                      # drawn by the game: they move
        if kind == GATE:
            for y in range(y1, y2 + 1, 2):
                im.putpixel((x1, y), 1)   # dotted: the ball goes through from the lane side
            continue
        d.line((x1, y1, x2, y2), fill=1)
    # everything outside the playfield is dark: the corners above the arch (they run into the score bar)
    # and the blocks behind the slingshots
    closed = im.copy()
    cd = ImageDraw.Draw(closed)
    cd.line((56, 13, 56, 30), fill=1)                      # the gate is dotted in the picture
    cd.line((13, 108, 13, 113), fill=1)                    # the flipper pivots close the apron
    cd.line((43, 108, 43, 113), fill=1)
    for seed in ((0, 10), (63, 10), (10, 120), (46, 120)):
        tmp = closed.copy()
        ImageDraw.floodfill(tmp, seed, 1)
        for y in range(8, H):
            for x in range(W):
                if tmp.getpixel((x, y)) and not closed.getpixel((x, y)):
                    im.putpixel((x, y), 1)
    for x in range(W):
        im.putpixel((x, 8), 1)
    # bumpers: a ring with a dot
    for x, y, r in bumpers:
        d.ellipse((x - 4, y - 4, x + 4, y + 4), outline=1)
        d.rectangle((x - 1, y - 1, x + 1, y + 1), fill=1)
    # lamps of the top lanes: small rings, the game fills them in
    for x, y in lanes:
        d.rectangle((x - 1, y - 1, x + 1, y + 1), outline=1)
    # rounded tops of the lane dividers
    for x in (13, 23, 33, 43):
        d.line((x - 1, 16, x + 1, 16), fill=1)
    # a few inserts on the open playfield
    for x, y in ((28, 66), (20, 84), (36, 84), (28, 92)):
        im.putpixel((x, y - 1), 1); im.putpixel((x - 1, y), 1); im.putpixel((x + 1, y), 1); im.putpixel((x, y + 1), 1)
    # small arrows that point at the drop targets
    for tip, step in ((7, 1), (49, -1)):
        for k in range(3):
            for yy in range(68 - k, 68 + k + 1):
                im.putpixel((tip + step * k, yy), 1)
    # flipper pivots
    for x, y in (PIVOT_L, PIVOT_R):
        d.rectangle((x - 1, y - 1, x + 1, y + 1), fill=1)
    return im


def xbm_bytes(im):
    out = []
    for y in range(H):
        for b in range(W // 8):
            v = 0
            for i in range(8):
                if im.getpixel((b * 8 + i, y)):
                    v |= 1 << i
            out.append(v)
    return out


def main():
    im = render()
    data = xbm_bytes(im)
    # C header
    c = ['/* Made by tools/table.py: do not edit by hand. */', '#pragma once', '#include <stdint.h>', '']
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
    c.append('#define LANE_X %.1ff' % LANE_X)
    c.append('#define PLUNGER_Y %d' % PLUNGER_Y)
    c.append('#define PIVOT_LX %d\n#define PIVOT_LY %d\n#define PIVOT_RX %d\n#define PIVOT_RY %d' % (*PIVOT_L, *PIVOT_R))
    # the picture behind the moving parts as runs of dark pixels per row: quick to draw on the Flipper
    runs, counts = [], []
    for y in range(H):
        n, x = 0, 0
        while x < W:
            if im.getpixel((x, y)):
                x0 = x
                while x < W and im.getpixel((x, y)):
                    x += 1
                runs.append((x0, x - x0))
                n += 1
            else:
                x += 1
        counts.append(n)
    c.append('/* the picture behind the moving parts: for every row, the runs of dark pixels (x, length) */')
    c.append('static const uint8_t table_run_count[%d] = {' % H)
    for i in range(0, H, 16):
        c.append('    ' + ', '.join('%d' % v for v in counts[i:i + 16]) + ',')
    c.append('};')
    c.append('#define TABLE_RUNS %d' % len(runs))
    c.append('static const uint8_t table_runs[TABLE_RUNS][2] = {')
    for i in range(0, len(runs), 8):
        c.append('    ' + ', '.join('{%d, %d}' % r for r in runs[i:i + 8]) + ',')
    c.append('};\n')
    with open(os.path.join(ROOT, 'pinball_table.h'), 'w') as f:
        f.write('\n'.join(c))
    # browser: the table goes into web/pinball.js, between the two markers
    js = 'const TABLE=' + json.dumps(dict(table, bg=''.join('%02x' % v for v in data)), separators=(',', ':')) + ';'
    path_js = os.path.join(ROOT, 'web', 'pinball.js')
    with open(path_js) as f:
        src = f.read()
    a, b = src.index('/*TABLE-BEGIN*/'), src.index('/*TABLE-END*/')
    with open(path_js, 'w') as f:
        f.write(src[:a] + '/*TABLE-BEGIN*/\n' + js + '\n' + src[b:])
    if '--preview' in sys.argv:
        big = Image.new('RGB', (W * 6, H * 6), (255, 138, 0))
        for y in range(H):
            for x in range(W):
                if im.getpixel((x, y)):
                    for j in range(6):
                        for i in range(6):
                            big.putpixel((x * 6 + i, y * 6 + j), (28, 18, 8))
        big.save(os.path.join(ROOT, 'table.png'))


if __name__ == '__main__':
    main()
