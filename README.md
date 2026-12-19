# Pinball

A 1-bit pinball table for the Flipper Zero. You turn the Flipper a quarter turn, so the screen stands upright (64 pixels wide, 128 high) and the keys sit below it. The Down and Up keys are then on the left and right: those are your flippers. The table is higher than the screen, and the view scrolls along with the ball.

<img src="screenshots/pinball-handheld.png" alt="A white Flipper Zero turned a quarter turn: the top of the pinball table on the upright screen, the keys below it" width="240">

**Play it in your browser:** [davyschroeder.nl/pinball.html](https://davyschroeder.nl/pinball.html)

## How to play

- Hold OK to pull the plunger and let go to shoot. The ball drops into one of the four top lanes; the blinking lane is the skill shot, worth 1,000. The flippers shift the lane lights sideways, so you can put the blinking one where the ball will land.
- Light all four top lanes and everything scores double, then triple, up to 5 times, until the ball is lost.
- Bumpers are 100 points. A shot all the way up the lane on the far left or right is a loop, worth 300, and the spinner in the left lane gives 20 for every turn.
- A soft shot into the cup in the middle drops into the scoop, which shoots the ball back up to the bumpers. It pays the jackpot while the arrows under it blink: at least 500, and every bumper hit and spinner turn adds 25. After that, a loop lights it again.
- A hard shot into the same cup runs up the ramp, which brings the ball back to the left flipper: 400 points. The third ramp shot starts a multiball with three balls. Until one ball is left, every ramp shot pays the jackpot and the scoop stays lit.
- Drop targets are 150. Knock down all three on one side for 500 points and a lit kickback on that side, or 1,000 if it was still lit. Both sides in one ball gives an extra ball, once per game.
- A finished bank of drop targets, or the start of a multiball, raises the post between the flippers for 20 seconds: no ball can fall between them until it goes down again.
- A ball in an outlane is lost, unless the arrow there is lit: then the kickback shoots it back and lobs it over to the other flipper, once. A ball lost in the first seconds comes back for free.

Hold the Flipper upright with the screen on top, like a remote control.

| | Flipper, held upright | Browser |
|---|---|---|
| Left flipper | the key on the left (Down) | ← (or A, Z) |
| Right flipper | the key on the right (Up) | → (or D, M) |
| Plunger | hold OK, let go to shoot | Space, Enter or ↓ |
| Pause | Back | Esc |
| Quit | Back on the title screen, or hold Back | |

![The top of the table with the bumpers, and the bottom with the flippers](screenshots/pinball.png)

## On your real Flipper

### Download (easiest)

1. Download [`fz_pinball.fap`](https://github.com/davyschroeder/fz_pinball/releases/latest/download/fz_pinball.fap). It is built automatically from the newest code on `main` for the official firmware.
2. Open [qFlipper](https://flipper.net/downloads) and connect your Flipper with USB.
3. In the file manager, drag the file to `SD Card/apps/Games`.
4. Start it on your Flipper with **Apps → Games**.

Does the Flipper say the API doesn't match? Update the firmware in qFlipper first.

### Build it yourself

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

Every push to `main` is built with ufbt on GitHub for the official firmware, so the code compiles. Whether it has been played on a real Flipper I cannot tell from here: if something is off, please open an issue. What has been tested besides the build:

- The game logic and the drawing of the C version were run on a PC against a small stand-in for the Flipper API, with the warning flags of the Flipper app build and with address and undefined-behaviour checks on, for about 1,000 seconds of random key mashing. Nothing was drawn off the screen.
- The C version and the browser version were compared on 36 short scenarios, 6,000 frames together: plunger, top lanes, bumpers, spinner and loops, scoop and jackpot, ramp and multiball, two balls hitting each other, drop targets, slingshots, flippers, kickbacks, ball save, game over and pause. Score, lights and messages were the same frame for frame, the ball stayed within 0.03 pixel, and the 58 screen pictures taken along the way were the same pixel for pixel. Over a longer time the two do drift apart: the Flipper calculates with 32-bit numbers and the browser with 64-bit ones, and a pinball makes small differences big.
- The table was play-tested in the browser version by script players, not yet by many people. With nobody at the flippers every ball drains between them. A kickback brought the ball back onto the other flipper in all 400 tries. In games that started one ramp shot away from a multiball, no ball got stuck or left the table.

How fast the Flipper draws the table is not known yet. The game counts its frames by the clock, so the ball keeps its speed even when the Flipper cannot draw 60 pictures a second.

## The table

<img src="screenshots/table.png" alt="The whole table: four top lanes, three bumpers, the island with the scoop and the ramp, two banks of drop targets, slingshots and flippers" width="192">

The table is 64 pixels wide and 192 high, one and a half times the screen. The screen shows 120 rows of it under the score bar: the top while the ball is up there, and the flippers in time when it comes down.

From top to bottom: the arch with four top lanes, three bumpers between the two orbit lanes (the spinner hangs in the left one), the island with the cup in its underside (scoop and ramp entrance; the ramp runs over the island and down the left side as two dotted rails), a bank of three drop targets on each side, and the slingshots, the outlanes with their kickbacks, and the flippers.

Everything the ball can touch is a line or a circle in `tools/table.py`. The picture behind the moving parts is drawn from those same lines, so what you see is what the ball hits. After a change, run:

```
python3 tools/table.py            # needs Pillow; add --preview for an enlarged table.png
```

It writes `pinball_table.h` for the Flipper and puts the same table into `web/pinball.js` for the browser. The speeds (gravity, flippers, bumpers) and the rules are constants and code in `pinball.c` and `web/pinball.js`; keep them the same in both.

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
