# Pinball

A 1-bit pinball table for the Flipper Zero. You turn the Flipper a quarter turn, so the screen stands upright (64 pixels wide, 128 high) and the keys sit below it. The Down and Up keys are then on the left and right: those are your flippers.

<img src="screenshots/pinball-handheld.png" alt="A white Flipper Zero turned a quarter turn: the pinball table on the upright screen, the keys below it" width="240">

**Play it in your browser:** [davyschroeder.nl/pinball.html](https://davyschroeder.nl/pinball.html)

## How to play

- Hold OK to pull the plunger and let go to shoot. How hard you shoot decides which top lane the ball drops into; the blinking lane is the skill shot, worth 1,000.
- Light all three top lanes and everything scores double, then triple, up to 5 times, until the ball is lost. The flippers also shift the lane lights sideways.
- Bumpers are 100 points, drop targets 150. Knock down all three targets on one side for 1,000 points and a lit kickback on that side; both sides in one ball gives an extra ball, once per game.
- A ball in an outlane is lost, unless the arrow there is lit: then the kickback shoots it back up, once. A ball lost in the first seconds comes back for free.

Hold the Flipper upright with the screen on top, like a remote control.

| | Flipper, held upright | Browser |
|---|---|---|
| Left flipper | the key on the left (Down) | ← (or A, Z) |
| Right flipper | the key on the right (Up) | → (or D, M) |
| Plunger | hold OK, let go to shoot | Space, Enter or ↓ |
| Pause | Back | Esc |
| Quit | Back on the title screen, or hold Back | |

## On your real Flipper

1. Download this repository (Code → Download ZIP) or clone it. The app needs `application.fam`, `pinball.c`, `pinball_table.h` and `pinball.png` together in one folder.
2. Install [ufbt](https://github.com/flipperdevices/flipperzero-ufbt) and connect your Flipper with USB.
3. Build and start the game in that folder:

```
pip install --upgrade ufbt
cd fz_pinball
ufbt launch
```

After that the game is also listed under Apps → Games. The high score is kept on the SD card (`apps_data/fz_pinball/best.bin`).

## Status

The game logic and the drawing of the C version have been run on a PC against a small stand-in for the Flipper API, with the warning flags of the Flipper app build and with address and undefined-behaviour checks on. It has **not** been built with ufbt or played on a real Flipper yet. If `ufbt launch` reports an error, please open an issue with the message.

The physics of the two versions were compared frame by frame on the same key presses: the ball follows the same path until, after a few bounces, the rounding of the Flipper's 32-bit numbers and the browser's 64-bit numbers makes them drift apart.

## The table

![The table on the 64x128 screen](screenshots/pinball.png)

Everything the ball can touch is a line or a circle in `tools/table.py`. The picture behind the moving parts is drawn from those same lines, so what you see is what the ball hits. After a change, run:

```
python3 tools/table.py            # needs Pillow; add --preview for an enlarged table.png
```

It writes `pinball_table.h` for the Flipper and puts the same table into `web/pinball.js` for the browser. The speeds (gravity, flippers, bumpers) are constants at the top of `pinball.c` and `web/pinball.js`; keep them the same in both.

## Files

| File | What it is |
|---|---|
| `pinball.c` | The game for the Flipper |
| `pinball_table.h` | The table: walls, bumpers and the picture (made by `tools/table.py`) |
| `application.fam` | App manifest for ufbt |
| `pinball.png` | Icon in the app menu (10x10) |
| `tools/table.py` | The description of the table |
| `web/pinball.js` | The browser version: the game, and below it the part for the page |
| `web/index.html` | The browser version as one file that also works from disk |

`web/index.html` is made from the game's page on [davyschroeder.nl](https://davyschroeder.nl/pinball.html), which uses `web/pinball.js`. On that page the drawn Flipper is turned a quarter turn as well: the picture is written into its lying 128x64 screen turned back, and the keys keep the places they have on the real Flipper.

Invict Game Studio · [davyschroeder.nl](https://davyschroeder.nl)
