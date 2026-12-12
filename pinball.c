/*
 * Pinball - Invict Game Studio
 * Flipper Zero external app (.fap). Build: ufbt launch
 *
 * A pinball table for the upright screen: hold the Flipper with the screen on top, like a remote control.
 * The Down and Up keys are then on the left and right, and they are the flippers.
 *
 * Left/right (the Down and Up keys): flippers   OK: hold to pull the plunger, let go to shoot
 * Back: pause   Back on the title screen, or hold Back: quit
 *
 * The table itself (walls, bumpers, picture) is in pinball_table.h, made by tools/table.py.
 * The browser version in web/ uses the same table and the same rules.
 */
#include <furi.h>
#include <gui/gui.h>
#include <input/input.h>
#include <notification/notification_messages.h>
#include <storage/storage.h>
#include <math.h> /* sinf, cosf, sqrtf */
#include <stdlib.h>
#include <stdio.h>
#include <string.h>

#include "pinball_table.h"

#define SCREEN_W 64
#define SCREEN_H 128
#define BALL_R 2.5f
#define GRAV 120.0f /* pixels per second squared down the table */
#define SUBSTEPS 4 /* 60 frames a second, 4 physics steps per frame */
#define STEP_DT (1.0f / 240.0f)
#define VMAX 300.0f
#define FLEN 10.5f /* flipper length */
#define FRAD 1.5f /* flipper half thickness */
#define FLIP_REST 0.48869219f /* 28 degrees down */
#define FLIP_UP (-0.48869219f)
#define W_UP 20.0f /* flipper speed, radians per second */
#define W_DOWN 14.0f
#define BUMP_KICK 150.0f
#define SLING_KICK 100.0f
#define SLING_MIN 55.0f
#define LAUNCH_MIN 150.0f
#define LAUNCH_MAX 285.0f
#define KICK_UP 250.0f
#define SAVE_FRAMES (8 * 60) /* ball save after a ball comes into play */
#define BEST_PATH APP_DATA_PATH("best.bin")

/* 3x5 pixel font, space to Z: bit k is pixel k, counted row by row */
static const uint16_t font[59] = {
    0x0000, 0x2092, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
    0x0000, 0x05d0, 0x0000, 0x01c0, 0x0000, 0x0000, 0x7b6f, 0x749a, 0x72a3, 0x38a3,
    0x49ed, 0x38cf, 0x7bce, 0x24a7, 0x7bef, 0x39ef, 0x0000, 0x0000, 0x4454, 0x0e38,
    0x1511, 0x0000, 0x0000, 0x5bea, 0x3aeb, 0x624e, 0x3b6b, 0x72cf, 0x12cf, 0x6b4e,
    0x5bed, 0x7497, 0x2b24, 0x5aed, 0x7249, 0x5bfd, 0x5b6b, 0x2b6a, 0x12eb, 0x6b6a,
    0x5aeb, 0x388e, 0x2497, 0x7b6d, 0x2b6d, 0x5fed, 0x5aad, 0x24ad, 0x72a7,
};

typedef enum { StTitle, StPlay, StPause, StOver } State;
typedef enum { EvTick, EvInput } EvType;
typedef struct {
    EvType type;
    InputEvent input;
} AppEvent;

/* sounds, lowest priority first: one frame plays the most important one */
typedef enum {
    SndNone,
    SndSling,
    SndBumper,
    SndLane,
    SndTarget,
    SndClick,
    SndLaunch,
    SndKick,
    SndSaved,
    SndBank,
    SndMult,
    SndSkill,
    SndStart,
    SndDrain,
    SndExtra,
    SndOver,
} Snd;

typedef struct {
    FuriMutex* mutex;
    State st;
    uint32_t tick;
    int32_t score, best;
    int balls, ball_no, mult;
    float bx, by, vx, vy; /* the ball */
    bool live, in_lane;
    float charge; /* how far the plunger is pulled, 0..1 */
    bool charging, need_release;
    float la, lw, ra, rw; /* flippers: angle and angular speed, left and right */
    bool lit[3], lane_in[3], skill_on;
    int skill;
    bool up[6], banks[2], extra, kb[2];
    int bank_t[2], kb_t[2], save_t, bump_t[3], bump_cool[3], sling_t[2], lane_t;
    char msg[24];
    int msg_t, wait_t, auto_t, stuck_t, play_t;
    bool new_best;
    /* keys */
    bool key_left, key_right, key_ok, key_down;
    bool ok_pressed, back_pressed, left_down, right_down;
    Snd snd;
    uint32_t snd_tick;
} Game;

/* ---------- sound ---------- */
static const NotificationSequence seq_sling = {&message_note_d4, &message_delay_10, &message_sound_off, NULL};
static const NotificationSequence seq_bumper = {&message_note_b5, &message_delay_10, &message_note_e5, &message_delay_10, &message_sound_off, NULL};
static const NotificationSequence seq_lane = {&message_note_e6, &message_delay_25, &message_sound_off, NULL};
static const NotificationSequence seq_target = {&message_note_f5, &message_delay_10, &message_note_c5, &message_delay_10, &message_sound_off, NULL};
static const NotificationSequence seq_click = {&message_note_a4, &message_delay_25, &message_sound_off, NULL};
static const NotificationSequence seq_launch = {
    &message_note_g3, &message_delay_25, &message_note_d4, &message_delay_25, &message_note_a4,
    &message_delay_25, &message_note_e5, &message_delay_25, &message_sound_off, NULL};
static const NotificationSequence seq_kick = {
    &message_note_d4, &message_delay_25, &message_note_a4, &message_delay_25, &message_note_d6, &message_delay_50, &message_sound_off, NULL};
static const NotificationSequence seq_saved = {
    &message_note_g4, &message_delay_50, &message_note_d5, &message_delay_50, &message_note_b5, &message_delay_50, &message_sound_off, NULL};
static const NotificationSequence seq_bank = {&message_note_e5, &message_delay_50, &message_note_a5, &message_delay_100, &message_sound_off, NULL};
static const NotificationSequence seq_mult = {
    &message_note_g5, &message_delay_50, &message_note_b5, &message_delay_50, &message_note_d6, &message_delay_100, &message_sound_off, NULL};
static const NotificationSequence seq_skill = {
    &message_note_c6, &message_delay_50, &message_note_e6, &message_delay_50, &message_note_g6, &message_delay_100, &message_sound_off, NULL};
static const NotificationSequence seq_start = {&message_note_c5, &message_delay_50, &message_note_g5, &message_delay_50, &message_sound_off, NULL};
static const NotificationSequence seq_drain = {
    &message_vibro_on, &message_note_e4, &message_delay_100, &message_note_c4, &message_delay_100, &message_note_g3,
    &message_delay_100, &message_sound_off, &message_vibro_off, NULL};
static const NotificationSequence seq_extra = {
    &message_note_g5, &message_delay_50, &message_note_b5, &message_delay_50, &message_note_d6, &message_delay_50, &message_note_g6,
    &message_delay_250, &message_sound_off, NULL};
static const NotificationSequence seq_over = {
    &message_note_g4, &message_delay_100, &message_note_e4, &message_delay_100, &message_note_c4, &message_delay_250, &message_sound_off, NULL};

static void sound(Game* g, Snd s) {
    if(s > g->snd) g->snd = s;
}

/* at most one sound per frame; the little ones (bumpers, slingshots) not more often than every 4 frames */
static void sound_play(Game* g, NotificationApp* n) {
    Snd s = g->snd;
    g->snd = SndNone;
    if(s == SndNone) return;
    if(s <= SndTarget && g->tick - g->snd_tick < 4) return;
    g->snd_tick = g->tick;
    switch(s) {
    case SndSling:
        notification_message(n, &seq_sling);
        break;
    case SndBumper:
        notification_message(n, &seq_bumper);
        break;
    case SndLane:
        notification_message(n, &seq_lane);
        break;
    case SndTarget:
        notification_message(n, &seq_target);
        break;
    case SndClick:
        notification_message(n, &seq_click);
        break;
    case SndLaunch:
        notification_message(n, &seq_launch);
        break;
    case SndKick:
        notification_message(n, &seq_kick);
        break;
    case SndSaved:
        notification_message(n, &seq_saved);
        break;
    case SndBank:
        notification_message(n, &seq_bank);
        break;
    case SndMult:
        notification_message(n, &seq_mult);
        break;
    case SndSkill:
        notification_message(n, &seq_skill);
        break;
    case SndStart:
        notification_message(n, &seq_start);
        break;
    case SndDrain:
        notification_message(n, &seq_drain);
        break;
    case SndExtra:
        notification_message(n, &seq_extra);
        break;
    case SndOver:
        notification_message(n, &seq_over);
        break;
    default:
        break;
    }
}

/* ---------- small helpers ---------- */
static inline float absf(float v) {
    return v < 0 ? -v : v;
}

static inline int iround(float v) {
    return (int)(v + (v >= 0 ? 0.5f : -0.5f));
}

static float rndf(void) {
    return (float)(rand() % 1000) / 1000.0f;
}

static int best_load(void) {
    int32_t best = 0;
    Storage* s = furi_record_open(RECORD_STORAGE);
    File* f = storage_file_alloc(s);
    if(storage_file_open(f, BEST_PATH, FSAM_READ, FSOM_OPEN_EXISTING)) {
        if(storage_file_read(f, &best, sizeof(best)) != sizeof(best)) best = 0;
    }
    storage_file_close(f);
    storage_file_free(f);
    furi_record_close(RECORD_STORAGE);
    return best < 0 ? 0 : best;
}

static void best_save(int32_t best) {
    Storage* s = furi_record_open(RECORD_STORAGE);
    File* f = storage_file_alloc(s);
    if(storage_file_open(f, BEST_PATH, FSAM_WRITE, FSOM_CREATE_ALWAYS)) storage_file_write(f, &best, sizeof(best));
    storage_file_close(f);
    storage_file_free(f);
    furi_record_close(RECORD_STORAGE);
}

/* ---------- the game ---------- */
static void say(Game* g, const char* m, int t) {
    snprintf(g->msg, sizeof(g->msg), "%s", m);
    g->msg_t = t;
}

static void add(Game* g, int p) {
    g->score += p * g->mult;
}

static float plunger_y(const Game* g) {
    return PLUNGER_Y + 5.0f * g->charge;
}

/* a new ball on the plunger */
static void serve(Game* g) {
    g->bx = LANE_X;
    g->by = PLUNGER_Y - BALL_R;
    g->vx = g->vy = 0;
    g->live = true;
    g->in_lane = true;
    g->charge = 0;
    g->charging = false;
    g->need_release = true;
    for(int i = 0; i < 3; i++) g->lit[i] = g->lane_in[i] = false;
    g->skill = rand() % 3;
    g->skill_on = true;
    g->kb[0] = g->kb[1] = true;
    g->save_t = g->play_t = g->stuck_t = g->auto_t = 0;
}

static void new_game(Game* g) {
    g->st = StPlay;
    g->score = 0;
    g->balls = 3;
    g->ball_no = 1;
    g->mult = 1;
    g->new_best = false;
    g->extra = false;
    for(int i = 0; i < 6; i++) g->up[i] = true;
    for(int i = 0; i < 2; i++) g->bank_t[i] = g->sling_t[i] = g->kb_t[i] = 0, g->banks[i] = false;
    for(int i = 0; i < 3; i++) g->bump_t[i] = g->bump_cool[i] = 0;
    g->msg_t = g->wait_t = g->lane_t = 0;
    g->la = g->ra = FLIP_REST;
    g->lw = g->rw = 0;
    serve(g);
    say(g, "BALL 1", 70);
    sound(g, SndStart);
}

static void launch(Game* g, float power) {
    /* the plunger snaps back to its rest position and takes the ball with it */
    g->by = PLUNGER_Y - BALL_R;
    g->vy = -(LAUNCH_MIN + (LAUNCH_MAX - LAUNCH_MIN) * power);
    g->vx = 0;
    g->charge = 0;
    g->charging = false;
    sound(g, SndLaunch);
}

/* the flippers also shift the lights of the top lanes sideways */
static void rotate_lanes(Game* g, int dir) {
    bool a = g->lit[0], b = g->lit[1], c = g->lit[2];
    if(dir < 0) {
        g->lit[0] = b;
        g->lit[1] = c;
        g->lit[2] = a;
        if(g->skill_on) g->skill = (g->skill + 2) % 3;
    } else {
        g->lit[0] = c;
        g->lit[1] = a;
        g->lit[2] = b;
        if(g->skill_on) g->skill = (g->skill + 1) % 3;
    }
}

static void lane_hit(Game* g, int i) {
    if(g->skill_on) {
        g->skill_on = false;
        if(i == g->skill) {
            add(g, 1000);
            say(g, "SKILL SHOT", 90);
            sound(g, SndSkill);
        }
    }
    if(!g->lit[i]) {
        g->lit[i] = true;
        add(g, 50);
        sound(g, SndLane);
    } else {
        add(g, 10);
    }
    if(g->lit[0] && g->lit[1] && g->lit[2]) {
        g->lit[0] = g->lit[1] = g->lit[2] = false;
        g->lane_t = 40;
        add(g, 500);
        if(g->mult < 5) {
            g->mult++;
            snprintf(g->msg, sizeof(g->msg), "BONUS X%d", g->mult);
            g->msg_t = 90;
        }
        sound(g, SndMult);
    }
}

static void target_hit(Game* g, int id) {
    g->up[id] = false;
    add(g, 150);
    g->skill_on = false;
    sound(g, SndTarget);
    int b = id < 3 ? 0 : 1, o = b * 3;
    if(!g->up[o] && !g->up[o + 1] && !g->up[o + 2]) {
        /* a finished bank lights the kickback on its own side again; both banks in one ball: extra ball */
        add(g, g->kb[b] ? 2000 : 1000);
        g->bank_t[b] = 50;
        g->banks[b] = true;
        g->kb[b] = true;
        if(g->banks[0] && g->banks[1] && !g->extra) {
            g->extra = true;
            g->balls++;
            say(g, "EXTRA BALL", 110);
            sound(g, SndExtra);
        } else {
            say(g, "KICKBACK LIT", 90);
            sound(g, SndBank);
        }
    }
}

/* ball against a line; returns true when it touched */
static bool hit_line(Game* g, const TableLine* l, float xa, float ya, float xb, float yb) {
    float dx = xb - xa, dy = yb - ya, len2 = dx * dx + dy * dy;
    float t = ((g->bx - xa) * dx + (g->by - ya) * dy) / len2;
    if(t < 0)
        t = 0;
    else if(t > 1)
        t = 1;
    float ox = g->bx - (xa + t * dx), oy = g->by - (ya + t * dy), d2 = ox * ox + oy * oy;
    if(d2 >= BALL_R * BALL_R) return false;
    float d = sqrtf(d2), nx, ny;
    if(d > 1e-4f) {
        nx = ox / d;
        ny = oy / d;
    } else {
        d = 0;
        float il = 1.0f / sqrtf(len2);
        nx = -dy * il;
        ny = dx * il;
    }
    float vn = g->vx * nx + g->vy * ny;
    if(l->kind == LineGate) {
        /* one way: only stops a ball that comes from the playfield */
        if(g->bx >= xa || g->vx <= 0) return false;
    }
    g->bx += nx * (BALL_R - d);
    g->by += ny * (BALL_R - d);
    if(vn >= 0) return true;
    float sp = -vn;
    float e = sp < 22.0f ? 0.0f : (float)l->bounce / 100.0f;
    if(l->kind == LineSling && sp > SLING_MIN) {
        float out = e * sp > SLING_KICK ? e * sp : SLING_KICK;
        g->vx += (sp + out) * nx;
        g->vy += (sp + out) * ny;
        g->sling_t[l->id] = 8;
        add(g, 10);
        g->skill_on = false;
        sound(g, SndSling);
        return true;
    }
    g->vx -= (1.0f + e) * vn * nx;
    g->vy -= (1.0f + e) * vn * ny;
    if(l->kind == LineTarget && sp > 12.0f) target_hit(g, l->id);
    return true;
}

static void hit_bumper(Game* g, int i) {
    float ox = g->bx - table_bumpers[i][0], oy = g->by - table_bumpers[i][1];
    float rr = BALL_R + table_bumpers[i][2], d2 = ox * ox + oy * oy;
    if(d2 >= rr * rr) return;
    float d = sqrtf(d2), nx = 0, ny = -1;
    if(d > 1e-4f) {
        nx = ox / d;
        ny = oy / d;
    }
    g->bx += nx * (rr - d);
    g->by += ny * (rr - d);
    float vn = g->vx * nx + g->vy * ny;
    if(vn >= 0) return;
    g->vx += (BUMP_KICK - vn) * nx;
    g->vy += (BUMP_KICK - vn) * ny;
    if(g->bump_cool[i] == 0) {
        g->bump_cool[i] = 4;
        g->bump_t[i] = 8;
        add(g, 100);
        g->skill_on = false;
        sound(g, SndBumper);
    }
}

/* ball against a flipper: side is +1 for the left one, -1 for the right one (mirrored) */
static void hit_flipper(Game* g, float px, float py, float a, float w, float side) {
    float dx = side * cosf(a) * FLEN, dy = sinf(a) * FLEN;
    float t = ((g->bx - px) * dx + (g->by - py) * dy) / (FLEN * FLEN);
    if(t < 0)
        t = 0;
    else if(t > 1)
        t = 1;
    float cx = px + t * dx, cy = py + t * dy, ox = g->bx - cx, oy = g->by - cy;
    float rr = BALL_R + FRAD, d2 = ox * ox + oy * oy;
    if(d2 >= rr * rr) return;
    float d = sqrtf(d2), nx = 0, ny = -1;
    if(d > 1e-4f) {
        nx = ox / d;
        ny = oy / d;
    }
    g->bx += nx * (rr - d);
    g->by += ny * (rr - d);
    /* how fast the flipper surface moves at the point of contact */
    float rx = cx - px, ry = cy - py, sx = -side * w * ry, sy = side * w * rx;
    float vn = (g->vx - sx) * nx + (g->vy - sy) * ny;
    if(vn >= 0) return;
    float e = -vn < 22.0f ? 0.0f : 0.25f;
    g->vx -= (1.0f + e) * vn * nx;
    g->vy -= (1.0f + e) * vn * ny;
}

static float flipper_move(float a, bool pressed, float* w) {
    float t = pressed ? FLIP_UP : FLIP_REST, p = a;
    if(a > t) {
        a -= W_UP * STEP_DT;
        if(a < t) a = t;
    } else if(a < t) {
        a += W_DOWN * STEP_DT;
        if(a > t) a = t;
    }
    *w = (a - p) / STEP_DT;
    return a;
}

/* one physics step of 1/240 s */
static void step(Game* g, bool left, bool right) {
    g->la = flipper_move(g->la, left, &g->lw);
    g->ra = flipper_move(g->ra, right, &g->rw);
    if(!g->live) return;
    g->vy += GRAV * STEP_DT;
    g->bx += g->vx * STEP_DT;
    g->by += g->vy * STEP_DT;
    for(int pass = 0; pass < 2; pass++) {
        for(int i = 0; i < TABLE_LINES; i++) {
            const TableLine* l = &table_lines[i];
            if(l->kind == LineTarget && !g->up[l->id]) continue;
            if(l->kind == LinePlunger) {
                float y = plunger_y(g);
                hit_line(g, l, l->x1, y, l->x2, y);
            } else {
                hit_line(g, l, l->x1, l->y1, l->x2, l->y2);
            }
        }
        for(int i = 0; i < TABLE_BUMPERS; i++) hit_bumper(g, i);
        hit_flipper(g, PIVOT_LX, PIVOT_LY, g->la, g->lw, 1.0f);
        hit_flipper(g, PIVOT_RX, PIVOT_RY, g->ra, g->rw, -1.0f);
    }
    float v2 = g->vx * g->vx + g->vy * g->vy;
    if(v2 > VMAX * VMAX) {
        float s = VMAX / sqrtf(v2);
        g->vx *= s;
        g->vy *= s;
    }
    /* top lanes */
    for(int i = 0; i < TABLE_LANES; i++) {
        bool inside = absf(g->bx - table_lanes[i][0]) < LANE_HALF - 0.5f && absf(g->by - table_lanes[i][1]) < 3.0f;
        if(inside && !g->lane_in[i]) lane_hit(g, i);
        g->lane_in[i] = inside;
    }
}

/* one frame of 1/60 s */
static void game_frame(Game* g) {
    g->tick++;
    bool ok = g->ok_pressed, back = g->back_pressed, ld = g->left_down, rd = g->right_down;
    g->ok_pressed = g->back_pressed = g->left_down = g->right_down = false;
    if(g->st == StTitle) {
        if(ok) new_game(g);
        return;
    }
    if(g->st == StPause) {
        if(ok || back) {
            g->st = StPlay;
            g->need_release = true; /* the OK that resumes does not pull the plunger */
            sound(g, SndClick);
        }
        return;
    }
    if(g->st == StOver) {
        if(ok && g->tick > 40)
            new_game(g);
        else if(back)
            g->st = StTitle;
        return;
    }
    if(back) {
        g->st = StPause;
        sound(g, SndClick);
        return;
    }
    if(ld) rotate_lanes(g, -1);
    if(rd) rotate_lanes(g, 1);

    /* plunger: hold to pull, let go to shoot.
       A key that was already down when the ball arrived (the OK that started the game) does not pull. */
    bool plunge = g->key_ok || g->key_down;
    if(!plunge) g->need_release = false;
    bool ready = g->live && g->in_lane && g->by > plunger_y(g) - BALL_R - 1.5f && absf(g->vy) < 25.0f;
    if(ready && g->auto_t == 0) {
        if(plunge && !g->need_release) {
            g->charging = true;
            g->charge += 1.0f / 55.0f;
            if(g->charge > 1.0f) g->charge = 1.0f;
        } else if(g->charging) {
            launch(g, g->charge);
        }
    } else if(!plunge) {
        g->charging = false;
        if(!ready) g->charge = 0;
    }
    if(g->auto_t > 0 && --g->auto_t == 0 && g->live && g->in_lane) launch(g, 0.8f);

    for(int s = 0; s < SUBSTEPS; s++) step(g, g->key_left, g->key_right);

    for(int i = 0; i < 3; i++) {
        if(g->bump_t[i] > 0) g->bump_t[i]--;
        if(g->bump_cool[i] > 0) g->bump_cool[i]--;
    }
    for(int i = 0; i < 2; i++) {
        if(g->sling_t[i] > 0) g->sling_t[i]--;
        if(g->kb_t[i] > 0) g->kb_t[i]--;
        /* a finished bank comes back up, once the ball is out of the way */
        if(g->bank_t[i] > 0 && --g->bank_t[i] == 0) {
            float tx = i == 0 ? 2.0f : 54.0f;
            if(g->live && absf(g->bx - tx) < 7.0f && g->by > 52.0f && g->by < 86.0f)
                g->bank_t[i] = 10;
            else
                g->up[i * 3] = g->up[i * 3 + 1] = g->up[i * 3 + 2] = true;
        }
    }
    if(g->lane_t > 0) g->lane_t--;
    if(g->msg_t > 0) g->msg_t--;

    if(g->live) {
        if(g->in_lane && g->bx < 56.0f) {
            /* the ball left the lane: it is in play */
            g->in_lane = false;
            if(g->play_t == 0 && g->save_t < SAVE_FRAMES) g->save_t = SAVE_FRAMES;
        }
        if(!g->in_lane) {
            g->play_t++;
            if(g->save_t > 0) g->save_t--;
            if(g->skill_on && g->play_t > 240) g->skill_on = false;
            /* a ball that lies still somewhere up the table gets a nudge */
            if(g->by < 100.0f && g->vx * g->vx + g->vy * g->vy < 16.0f) {
                if(++g->stuck_t > 150) {
                    g->vx = (rndf() - 0.5f) * 120.0f;
                    g->vy = -60.0f;
                    g->stuck_t = 0;
                }
            } else {
                g->stuck_t = 0;
            }
        }
        /* kickback: a lit outlane shoots the ball back up the table, once */
        if(!g->in_lane && g->by > 116.0f && g->vy > 0) {
            int side = g->bx < 7.0f ? 0 : (g->bx > 49.0f && g->bx < 56.0f ? 1 : -1);
            if(side >= 0 && g->kb[side]) {
                g->kb[side] = false;
                g->kb_t[side] = 12;
                g->vy = -KICK_UP;
                g->vx = side == 0 ? 50.0f : -50.0f;
                say(g, "KICKBACK", 70);
                sound(g, SndKick);
            }
        }
        if(g->by > SCREEN_H + 5) {
            g->live = false;
            if(g->save_t > 0) {
                say(g, "BALL SAVED", 90);
                sound(g, SndSaved);
                g->wait_t = -40;
            } else {
                g->balls--;
                sound(g, SndDrain);
                g->wait_t = 70;
                if(g->balls > 0) say(g, "BALL LOST", 60);
            }
        }
    } else if(g->wait_t < 0) {
        /* saved: the same ball comes back and is shot into play */
        if(++g->wait_t == 0) {
            int sv = g->save_t;
            bool lit[3] = {g->lit[0], g->lit[1], g->lit[2]}, kb[2] = {g->kb[0], g->kb[1]};
            serve(g);
            for(int i = 0; i < 3; i++) g->lit[i] = lit[i];
            g->kb[0] = kb[0];
            g->kb[1] = kb[1];
            g->skill_on = false;
            g->save_t = sv > 180 ? sv : 180;
            g->play_t = 1;
            g->auto_t = 20;
        }
    } else if(g->wait_t > 0 && --g->wait_t == 0) {
        if(g->balls > 0) {
            g->mult = 1;
            g->banks[0] = g->banks[1] = false;
            g->ball_no++;
            serve(g);
            snprintf(g->msg, sizeof(g->msg), "BALL %d", g->ball_no);
            g->msg_t = 70;
        } else {
            g->st = StOver;
            g->tick = 0;
            if(g->score > g->best) {
                g->best = g->score;
                g->new_best = true;
                best_save(g->best);
            }
            sound(g, SndOver);
        }
    }
}

/* ---------- drawing ---------- */
/* everything goes through these, so nothing is ever drawn off the screen */
static void dot(Canvas* c, int x, int y) {
    if(x >= 0 && y >= 0 && x < SCREEN_W && y < SCREEN_H) canvas_draw_dot(c, x, y);
}

static void box(Canvas* c, int x, int y, int w, int h) {
    if(x < 0) {
        w += x;
        x = 0;
    }
    if(y < 0) {
        h += y;
        y = 0;
    }
    if(x + w > SCREEN_W) w = SCREEN_W - x;
    if(y + h > SCREEN_H) h = SCREEN_H - y;
    if(w > 0 && h > 0) canvas_draw_box(c, x, y, w, h);
}

/* a line dot by dot; fat draws a plus on every dot, for the flippers */
static void line(Canvas* c, int xa, int ya, int xb, int yb, bool fat) {
    int dx = abs(xb - xa), sx = xa < xb ? 1 : -1, dy = -abs(yb - ya), sy = ya < yb ? 1 : -1, e = dx + dy;
    for(;;) {
        dot(c, xa, ya);
        if(fat) {
            dot(c, xa, ya - 1);
            dot(c, xa, ya + 1);
            dot(c, xa - 1, ya);
            dot(c, xa + 1, ya);
        }
        if(xa == xb && ya == yb) break;
        int e2 = 2 * e;
        if(e2 >= dy) {
            e += dy;
            xa += sx;
        }
        if(e2 <= dx) {
            e += dx;
            ya += sy;
        }
    }
}

static int text_width(const char* t, int s) {
    return (int)strlen(t) * 4 * s - s;
}

static void text(Canvas* c, const char* t, int x, int y, int s) {
    for(; *t; t++, x += 4 * s) {
        if(*t < 32 || *t > 90) continue;
        uint16_t gl = font[*t - 32];
        for(int k = 0; k < 15; k++)
            if(gl >> k & 1) box(c, x + (k % 3) * s, y + (k / 3) * s, s, s);
    }
}

static void text_center(Canvas* c, const char* t, int y, int s) {
    text(c, t, (SCREEN_W - text_width(t, s)) / 2, y, s);
}

static void draw_flipper(Canvas* c, int px, int py, float a, float side) {
    line(c, px, py, iround(px + side * cosf(a) * FLEN), iround(py + sinf(a) * FLEN), true);
}

static void draw_cb(Canvas* c, void* ctx) {
    Game* g = ctx;
    if(furi_mutex_acquire(g->mutex, 25) != FuriStatusOk) return;
    char buf[32];
    bool blink = (g->tick >> 3) & 1;
    canvas_clear(c);
    canvas_set_color(c, ColorBlack);

    /* the table: runs of dark pixels, row by row */
    const uint8_t(*run)[2] = table_runs;
    for(int y = 0; y < SCREEN_H; y++)
        for(int n = table_run_count[y]; n > 0; n--, run++) canvas_draw_box(c, (*run)[0], y, (*run)[1], 1);

    /* lamps of the top lanes */
    for(int i = 0; i < 3; i++) {
        bool on = g->st == StTitle ? (int)((g->tick >> 4) % 3) == i :
                                     g->lit[i] || (g->lane_t > 0 && blink) || (g->skill_on && i == g->skill && blink);
        if(on) {
            /* a lit lamp is a small diamond */
            int x = table_lanes[i][0], y = table_lanes[i][1];
            dot(c, x, y - 2);
            box(c, x - 1, y - 1, 3, 3);
            dot(c, x - 2, y);
            dot(c, x + 2, y);
            dot(c, x, y + 2);
        }
    }
    /* bumpers light up when hit */
    static const int8_t rays[8][2] = {{6, 0}, {5, 5}, {0, 6}, {-5, 5}, {-6, 0}, {-5, -5}, {0, -6}, {5, -5}};
    for(int i = 0; i < 3; i++) {
        if(g->bump_t[i] <= 0) continue;
        int bx = (int)table_bumpers[i][0], by = (int)table_bumpers[i][1];
        for(int y = -4; y <= 4; y++)
            for(int x = -4; x <= 4; x++)
                if(x * x + y * y <= 18) dot(c, bx + x, by + y);
        if(g->bump_t[i] > 4)
            for(int k = 0; k < 8; k++) dot(c, bx + rays[k][0], by + rays[k][1]);
    }
    /* slingshots flash */
    if(g->sling_t[0] > 0) line(c, 8, 90, 14, 108, false);
    if(g->sling_t[1] > 0) line(c, 48, 90, 42, 108, false);
    /* drop targets that are still standing */
    for(int i = 0; i < 6; i++)
        if(g->up[i]) box(c, i < 3 ? 1 : 54, 58 + (i % 3) * 8, 2, 6);
    /* kickback arrows in the outlanes */
    for(int i = 0; i < 2; i++) {
        bool on = g->kb_t[i] > 0 ? blink : (g->kb[i] && g->st != StTitle);
        if(!on) continue;
        int x = i == 0 ? 3 : 52, y = 119;
        dot(c, x, y);
        box(c, x - 1, y + 1, 3, 1);
        dot(c, x - 2, y + 2);
        dot(c, x, y + 2);
        dot(c, x + 2, y + 2);
        dot(c, x, y + 3);
        dot(c, x, y + 4);
    }
    /* ball save lamp between the flippers */
    if(g->st == StPlay && g->save_t > 0 && (g->save_t > 120 || blink)) {
        dot(c, 28, 120);
        box(c, 27, 121, 3, 1);
        box(c, 26, 122, 5, 1);
        box(c, 27, 123, 3, 1);
        dot(c, 28, 124);
    }
    /* plunger */
    {
        int py = iround(plunger_y(g));
        box(c, 57, py, 6, 2);
        box(c, 59, py + 2, 2, SCREEN_H - py - 2);
    }
    /* flippers */
    draw_flipper(c, PIVOT_LX, PIVOT_LY, g->la, 1.0f);
    draw_flipper(c, PIVOT_RX, PIVOT_RY, g->ra, -1.0f);
    /* ball: a 5x5 disc with a glint */
    if(g->live) {
        int x = (int)(g->bx + 0.5f) - 2, y = (int)(g->by + 0.5f) - 2;
        box(c, x + 1, y, 3, 5);
        box(c, x, y + 1, 5, 3);
        canvas_set_color(c, ColorWhite);
        dot(c, x + 1, y + 1);
        canvas_set_color(c, ColorBlack);
    }
    /* score bar */
    box(c, 0, 0, SCREEN_W, 8);
    canvas_set_color(c, ColorWhite);
    if(g->st != StTitle) {
        const char* m = NULL;
        if(g->msg_t > 0) {
            m = (g->msg_t > 20 || blink) ? g->msg : "";
        } else if(g->st == StPlay && g->live && g->in_lane && !g->charging && g->auto_t == 0 && g->vy == 0) {
            m = ((g->tick >> 5) & 1) ? "HOLD OK" : "";
        }
        if(m) {
            text(c, m, 1, 1, 1);
        } else {
            snprintf(buf, sizeof(buf), "%ld", (long)g->score);
            text(c, buf, 1, 1, 1);
            if(g->mult > 1) {
                snprintf(buf, sizeof(buf), "X%d", g->mult);
                text(c, buf, 36, 1, 1);
            }
        }
        for(int i = 0; i < g->balls && i < 4; i++) box(c, SCREEN_W - 4 - i * 4, 2, 3, 3);
    } else {
        snprintf(buf, sizeof(buf), "BEST %ld", (long)g->best);
        text_center(c, buf, 1, 1);
    }

    /* screens on top of the table */
    if(g->st == StTitle) {
        box(c, 2, 56, 60, 32);
        canvas_set_color(c, ColorBlack);
        canvas_draw_frame(c, 2, 56, 60, 32);
        text_center(c, "PINBALL", 61, 2);
        if(((g->tick >> 5) & 1) == 0) text_center(c, "PRESS OK", 77, 1);
    } else if(g->st == StPause) {
        box(c, 6, 56, 52, 24);
        canvas_set_color(c, ColorBlack);
        canvas_draw_frame(c, 6, 56, 52, 24);
        text_center(c, "PAUSE", 60, 2);
        text_center(c, "OK = RESUME", 73, 1);
    } else if(g->st == StOver) {
        box(c, 2, 48, 60, 46);
        canvas_set_color(c, ColorBlack);
        canvas_draw_frame(c, 2, 48, 60, 46);
        text_center(c, "GAME OVER", 53, 1);
        snprintf(buf, sizeof(buf), "%ld", (long)g->score);
        text_center(c, buf, 62, strlen(buf) > 7 ? 1 : 2);
        snprintf(buf, sizeof(buf), "BEST %ld", (long)g->best);
        text_center(c, buf, 76, 1);
        if(g->new_best) {
            if(blink) text_center(c, "NEW RECORD!", 84, 1);
        } else {
            text_center(c, "OK = AGAIN", 84, 1);
        }
    }
    furi_mutex_release(g->mutex);
}

/* ---------- callbacks ---------- */
static void input_cb(InputEvent* e, void* ctx) {
    FuriMessageQueue* q = ctx;
    AppEvent ev = {.type = EvInput, .input = *e};
    furi_message_queue_put(q, &ev, 0);
}

static void timer_cb(void* ctx) {
    FuriMessageQueue* q = ctx;
    AppEvent ev = {.type = EvTick};
    furi_message_queue_put(q, &ev, 0);
}

/* ---------- main ---------- */
int32_t pinball_app(void* p) {
    UNUSED(p);
    srand(furi_get_tick());

    Game* g = malloc(sizeof(Game));
    memset(g, 0, sizeof(Game));
    g->mutex = furi_mutex_alloc(FuriMutexTypeNormal);
    g->st = StTitle;
    g->la = g->ra = FLIP_REST;
    for(int i = 0; i < 6; i++) g->up[i] = true;
    g->best = best_load();

    FuriMessageQueue* q = furi_message_queue_alloc(16, sizeof(AppEvent));
    ViewPort* vp = view_port_alloc();
    /* upright: the screen is 64 wide and 128 high, and the keys turn along with it */
    view_port_set_orientation(vp, ViewPortOrientationVertical);
    view_port_draw_callback_set(vp, draw_cb, g);
    view_port_input_callback_set(vp, input_cb, q);
    Gui* gui = furi_record_open(RECORD_GUI);
    gui_add_view_port(gui, vp, GuiLayerFullscreen);
    NotificationApp* notif = furi_record_open(RECORD_NOTIFICATION);
    notification_message(notif, &sequence_display_backlight_enforce_on);

    FuriTimer* timer = furi_timer_alloc(timer_cb, FuriTimerTypePeriodic, q);
    furi_timer_start(timer, furi_kernel_get_tick_frequency() / 60);

    bool running = true;
    AppEvent ev;
    while(running) {
        if(furi_message_queue_get(q, &ev, FuriWaitForever) != FuriStatusOk) continue;
        furi_mutex_acquire(g->mutex, FuriWaitForever);
        if(ev.type == EvTick) {
            game_frame(g);
            sound_play(g, notif);
        } else {
            InputEvent* e = &ev.input;
            bool press = e->type == InputTypePress, release = e->type == InputTypeRelease;
            if(press || release) {
                switch(e->key) {
                case InputKeyLeft:
                    if(press && !g->key_left) g->left_down = true;
                    g->key_left = press;
                    break;
                case InputKeyRight:
                    if(press && !g->key_right) g->right_down = true;
                    g->key_right = press;
                    break;
                case InputKeyOk:
                    if(press) g->ok_pressed = true;
                    g->key_ok = press;
                    break;
                case InputKeyDown:
                    g->key_down = press;
                    break;
                default:
                    break;
                }
            }
            if(e->key == InputKeyBack) {
                if(e->type == InputTypeLong) {
                    running = false;
                } else if(e->type == InputTypeShort) {
                    if(g->st == StTitle)
                        running = false;
                    else
                        g->back_pressed = true;
                }
            }
        }
        furi_mutex_release(g->mutex);
        if(ev.type == EvTick) view_port_update(vp);
    }

    furi_timer_stop(timer);
    furi_timer_free(timer);
    notification_message(notif, &sequence_display_backlight_enforce_auto);
    furi_record_close(RECORD_NOTIFICATION);
    gui_remove_view_port(gui, vp);
    view_port_free(vp);
    furi_record_close(RECORD_GUI);
    furi_message_queue_free(q);
    furi_mutex_free(g->mutex);
    free(g);
    return 0;
}
