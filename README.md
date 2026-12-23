# BIG GLOVES

![The title over an arena, with two pixel boxers facing each other](media/card.jpg)

An ode to [Bruisers 2D Boxing](https://store.steampowered.com/app/3740090/Bruisers_2D_Boxing/),
the pixel boxing game by FunOldGames and Halfbrick Studios. Seen from the side,
one ring, in the browser.

![A flurry, a man on the canvas and the referee counting](media/play.gif)

## The game

Slip, counter, keep your distance. Red is what your head can still take, blue is
your wind.

- **Quick fight**: any two of twelve boxers, 3, 5 or 8 rounds of one minute,
  three levels, four places: a backyard, a gym, a club and an arena.
- **The climb**: make your boxer and get past ten men. Three camp sessions before
  each fight, and the damage stays with you. It is saved between visits.
- **Two players** on one keyboard, or with gamepads.
- **Five punches**: jab, straight, hook, uppercut and overhand. All but the
  overhand can go to the body.
- **Three styles**: Slick, Bully and Balanced.
- Parries, counters, clinches, cuts, swelling, knockdowns, a count you can beat,
  one job in the corner between rounds, three judges, and the punch numbers at the end.

A slip beats what comes straight, a duck beats a hook, an uppercut beats a duck.
A guard raised just before the punch knocks it aside. Body shots take wind he
does not get back until the corner.

The original has much more life outside the ring: meals, weight, jobs, money, the
mob and bareknuckle leagues. None of that is here.

## Keys

| Key | What it does |
| --- | --- |
| A D, or arrows | Move |
| S, or down | Duck. Punch while ducking to hit the body |
| J K U I, or Z X C V | Jab, straight, hook, uppercut |
| Up and straight | Overhand |
| Shift | Guard, low while ducking |
| Space | Slip |
| O or B | Clinch, up close |
| P, M | Pause, sound |

Two players on one keyboard:

| | Left | Right |
| --- | --- | --- |
| Move | A D W S | Arrows |
| Jab, straight, hook, uppercut | F G R T | M `,` `.` `/` |
| Guard, slip, clinch | Left Shift, Q, E | Right Shift, L or right Ctrl, N |

Gamepad: X Y A B to punch, RB to guard, LB to slip, LT to clinch. A phone gets
buttons.

## Run it locally

No build and no dependencies, only a static server:

```bash
python3 -m http.server 9353
```

Then open http://localhost:9353.

## How it is made

No image files in the game. The look is the gritty kind of pixel art, with
[Mother Russia Bleeds](https://store.steampowered.com/app/361300/Mother_Russia_Bleeds/)
on the wall while drawing: big pixels, small heads, no outlines, black shadows,
one strong lamp in every place.

- **Bodies** are capsules and ellipsoids, posed and drawn again as six flat tones,
  thirteen drawings a second, a little faster on a punch. That is why a glove
  really reaches the chin it hits. Muscles are grooves, cloth has folds.
- **Heads** are placed by hand, dot by dot, as text in `src/body.js`: a face, six
  haircuts, two beards, a mouthguard, and the dots where a cut bleeds.
- **Rooms** are painted flat, then lit: the light falls in a few levels, with dots
  between them. Each crowd is drawn in only five inks.

| File | What it holds |
| --- | --- |
| `src/sim.js` | the rules. No picture, no sound, no clock |
| `src/brain.js` | the computer's boxer, who sees you late like a person does |
| `src/climb.js` | the ten men, the camp, the damage |
| `src/boxers.js` | who everybody is |
| `src/body.js`, `src/pose.js` | the pixel sculptor and the postures |
| `src/ring.js` | the ring, the four rooms, the referee, the crowd |
| `src/audio.js` | bell, leather, crowd and the tune |
| `src/main.js` | menus, controls and time |

## Tests

```bash
npm test
```

It checks the rules one at a time, climbs the ladder fourteen times, lets the
computer box itself 160 times to compare the averages, checks that no style is
better than the others on equal numbers, and puts a clumsy automatic player at
each level: he wins most nights on Rookie, about a quarter on Pro, none on Legend.

## Names and marks

A tribute, not a recreation: the code, pictures, boxers, sounds and tune are
original, and it is not affiliated with FunOldGames or Halfbrick Studios. The
fonts, PRECINCT and MARQUEE, come from COLD CASE under the SIL Open Font License
(`fonts/OFL.txt`).
