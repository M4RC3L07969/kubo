# kubo

[Português](README.md) · **English**

[![CI](https://github.com/M4RC3L07969/kubo/actions/workflows/ci.yml/badge.svg)](https://github.com/M4RC3L07969/kubo/actions/workflows/ci.yml)

**Use it online: https://kubotimer.com**

A speedcubing timer in the style of [csTimer](https://cstimer.net/), built with React.
It generates the same kind of scrambles used at official competitions, times
inspection with the WCA rules and computes the averages every cuber tracks.

Events: **2x2 to 7x7, Pyraminx, Skewb, FTO, Megaminx, Square-1, Clock, 3x3 OH, 3BLD, 4BLD and 5BLD**.
FTO becomes an official WCA event on January 2, 2027, and Clock stops being official after the July 2027 World Championship (it stays in kubo).

## Features

- **Official scrambles** following the WCA standard, with previous/next buttons.
- **Blindfolded events** start with inspection turned off, as the rules say.
- **3x3 training (unofficial):** PLL, OLL, last layer, cross solved (F2L + last layer) and last slot + last layer. Each has its own records and starts without inspection.
- **Scramble drawing:** a small unfolded picture of how the puzzle should look after the scramble, to check you applied it right. Click to enlarge; you can hide it in Options.
- **15 s inspection** with the WCA rules, which you can turn off to practice blindfolded (BLD).
- **Hold to start:** the space bar must be held for 0.3 s.
- **Averages:** mo3, ao5, ao12 and, as the session grows, ao50 (50+ times), ao100 (100+) and ao1000 (1000+).
- **See inside an average:** click any number in the "current / best" table to see the times in that average, with the trimmed ones in parentheses and each scramble. The **Copy** button builds a text ready to share.
- **Standard deviation (σ):** how much your times vary. Lower means more consistent.
- **Charts:** the **Chart** button in the stats table. The **Progress** tab shows every time (records in red) and the ao5, ao12 and ao100 lines; the **Distribution** tab shows how many times fell in each range and how many were under each mark. You can view the last 100, the last 1000 or all of them.
- **Records in red:** every time or average that was a record when it happened is red in the list, so you can see your progress.
- **Penalties:** mark +2 or DNF and delete times.
- **Sessions:** each session has its own event, inspection on or off, and its own times and records.
- **Backup:** data is saved in the browser, with `.json` export and import.
- **Sign in with Google (optional):** syncs your times between computer and phone. Without signing in, everything keeps working in the browser.
- **Import from csTimer:** brings your sessions from all the events above, with times, penalties, scrambles and dates.
- **Look:** light, dark or system theme. Works on phones: tapping the timer works like the space bar.
- **Learn:** lessons with an animated 3D cube: holding the cube (colors and standard position), notation (R, U, F, ', 2, Rw, M/E/S, x/y/z), how to scramble step by step, the 7-step **beginner method** (every example case and every rule in the text is checked by tests on a virtual cube) and how to use the timer.
- **Algorithms (CFOP):** F2L (41 cases), 2-look OLL and PLL (10 and 6) and full OLL and PLL (57 and 21), VHLS (32) and COLL (40), each case with a drawing, an animated 3D cube, alternatives and a copy button. Tests check on a virtual cube that every algorithm solves the case it is named after, that no case repeats and that each set covers every case.
- **Your progress:** mark each case as *don't know*, *learning* or *know*, pick the alternative you use or paste your own algorithm (kubo checks on a virtual cube that it solves the case) and filter the lesson by level. Saved in the browser and, when signed in, in your account.
- **Case training:** in PLL, OLL, VHLS and COLL training, draw all cases, only the ones you are learning or the ones you pick one by one.
- **Portuguese and English:** opens in Portuguese when the browser uses any variant of Portuguese, and in English otherwise. You can pick in **Options → Language**.

## Running it

You need [Node.js](https://nodejs.org/) 20.19 or newer.

```powershell
npm install
npm run dev
```

Then open http://localhost:5173. The port is fixed on purpose: the browser
stores times per address, so changing ports would make your times "disappear"
(they would still be saved, just under the old address). If port 5173 is busy,
Vite tells you instead of silently switching.

For the same reason, times on `localhost` and on the online site are separate.
To move them, use **Export/Import JSON**.

Other commands:

| Command            | What for                                                     |
| ------------------ | ------------------------------------------------------------ |
| `npm test`         | rule tests (averages, inspection, data, csTimer, training)   |
| `npm run test:e2e` | E2E tests: a real browser uses kubo the way you would        |
| `npm run build`    | builds the final version into `dist/`                        |
| `npm run preview`  | opens the final version at http://localhost:4173/kubo/       |
| `npm run lint`     | looks for problems in the code                               |

The first time you run the E2E tests, install the Playwright browser:
`npx playwright install chromium`.

## How to use

| Action                        | How                                                              |
| ----------------------------- | ---------------------------------------------------------------- |
| Start (no inspection)         | hold space until the number turns **green**, then release        |
| Start (with inspection)       | press space once to start inspection, then hold until green and release |
| Stop                          | any key                                                          |
| Cancel before starting        | Esc                                                              |
| Esc while solving             | stops and records a **DNF** (same as csTimer)                    |
| Change penalty or delete      | buttons under the time, or click the time in the list            |

Timer colors (the same as csTimer):

- **red**: holding, not ready yet;
- **yellow**: holding during inspection;
- **green**: you can release.

## Rules

### Inspection (WCA Regulations, article A3)

| Inspection time when you start | Result          |
| ------------------------------ | --------------- |
| under 15 s                     | no penalty      |
| from 15 s to just under 17 s   | **+2**          |
| 17 s or more                   | **DNF**         |

At the exact boundaries (15.00 s and 17.00 s) the bigger penalty applies, as
the regulations say since 2024. There are alerts at **8 s** and **12 s**, by
voice or beep (you choose in Options).

### Averages

- **mo3**: plain mean of the last 3. One DNF makes it DNF.
- **ao5 / ao12**: drops the best and the worst time and averages the rest.
- **ao50 / ao100 / ao1000**: drop 5% on each side, rounded up, as csTimer does (3, 5 and 50 times on each side).
- **σ (standard deviation)**: computed over the session's valid times (no DNFs). Inside an average, only over the times that count.
- A DNF counts as the worst time. If there are more DNFs than dropped times, the average is DNF.
- Singles are truncated to hundredths (12.349 → 12.34). Averages are rounded to hundredths, like the WCA does.

## Where the scrambles come from

There is no database of ready-made scrambles: they are **generated on the spot**.

At official competitions the WCA requires its own program,
[TNoodle](https://www.worldcubeassociation.org/regulations/scrambles/). It uses
the **random-state** method:

1. pick any position of the puzzle, all equally likely;
2. compute a sequence of moves that reaches it.

This is fairer than applying random moves, which make some positions more
likely than others. For big cubes (5x5 to 7x7, 5BLD) and Megaminx that would
be too expensive, so the WCA itself uses enough random moves to mix well.

kubo uses [cubing.js](https://js.cubing.net/cubing/scramble/), maintained by
the same community that maintains TNoodle, and follows the WCA method for each
event:

| Method          | Events                                                        |
| --------------- | ------------------------------------------------------------- |
| random state    | 2x2, 3x3, 4x4, Pyraminx, Skewb, FTO, Square-1, Clock, OH, 3BLD, 4BLD |
| random moves    | 5x5, 6x6, 7x7, 5BLD, Megaminx                                 |

In blindfolded events the scramble ends with moves that turn the whole cube
(such as `Rw` and `Uw`), so the orientation is random too. By the rules only
TNoodle counts at a competition, but kubo's scrambles are of the same kind.

### 3x3 training

Training scrambles do not count for competitions. Like csTimer, kubo picks a
random cube state where only the trained part is out of place (for example, in
PLL only the last-layer pieces swap places, without twisting), with every case
equally likely, and cubing.js computes a sequence that reaches it. So cases do
not come from a fixed list of algorithms.

| Training      | What gets scrambled                                          |
| ------------- | ------------------------------------------------------------ |
| PLL           | last-layer pieces swap places                                |
| OLL           | last-layer pieces twist (and the layer may be turned)        |
| Last layer    | the whole last layer                                         |
| Cross solved  | everything except the cross                                  |
| Last slot     | the last layer and the front-right pair                      |

By default the cross is **white**: you scramble with white on top, as usual,
then flip the cube to solve with the cross on the bottom. Yellow-cross solvers
change this in **Options → Cross in 3x3 training**.

The computing runs in the background, in a separate thread (Web Worker), and
the next scramble is ready while you solve the current one. The first 4x4 and
4BLD scramble may take a few seconds.

## Where data lives

Everything stays in the browser's `localStorage`, stored as JSON
(key `kubo:data:v1`).

- Without signing in, data lives **only in this browser, on this computer**. If you clear the site's data it is gone, so export now and then in **Options → Export JSON** (or sign in with Google).
- **Import JSON** replaces everything saved (the app asks first).
- If the saved content is corrupted, the app starts over and keeps a copy of the broken content under a backup key.

File format (short version):

```json
{
  "version": 1,
  "settings": { "language": "auto", "inspectionDirection": "up", "inspectionAlert": "voice", "runningDisplay": "tenths", "theme": "system" },
  "currentSessionId": "…",
  "sessions": [
    {
      "id": "…",
      "name": "Session 1",
      "event": "333",
      "inspection": true,
      "solves": [
        { "id": "…", "ms": 12345, "penalty": "none", "scramble": "R U R' …", "event": "333", "date": "2026-12-08T19:00:00.000Z", "inspectionMs": 9876 }
      ]
    }
  ]
}
```

`ms` is the raw time, without penalty. `penalty` is `none`, `+2` or `dnf`.

### Import from csTimer

In csTimer: **Export → Export to file**. In kubo: **Options → Import from csTimer**.

- Each session of an event kubo supports becomes a new session (its name gets "(csTimer)"); nothing you already have is deleted.
- BLD sessions (3BLD, 4BLD and 5BLD) and training sessions (PLL, OLL etc.) come in with inspection off.
- Events kubo does not have (FMC, "2-gen" etc.) are left out, and the preview shows which ones.
- Importing the same file again duplicates nothing: sessions already imported are recognized and skipped.
- csTimer does not store how long inspection took, so that field is empty in imported times.

## Sign-in and sync (Supabase)

With **Sign in with Google**, times also go to a PostgreSQL database on
[Supabase](https://supabase.com/) and look the same on every device you sign in to.

**How it works**

- kubo still saves everything in the browser first. The cloud gets the changes right after (and every minute, when you come back to the tab and when the connection returns). Offline, nothing is lost: it uploads when you are back online.
- The first time you sign in, the times already in the browser are uploaded to your account.
- If the same time is changed on two devices at once, the change that reaches the cloud last wins. Deleting always wins.
- When you **sign out**, times already in the cloud leave the device (they stay in the account). Anything not uploaded yet stays.

**Security**

- The site only has Supabase's **public** key (in `.env.production`). It is meant to be public: on its own it grants access to nothing. The **secret** key is not used anywhere.
- Data is protected by the database's own rules (RLS, row-level security), in [`supabase/migrations`](supabase/migrations):
  - every row has an owner, filled in by the database from the sign-in (the browser does not choose it);
  - each person can only read, create and change their own sessions and times;
  - nobody truly deletes through the app (deleting sets `deleted`), and nobody can change a row's owner;
  - visitors without signing in can access nothing (only the `kubo_ping` function, which reads and writes no data);
  - the database rejects invalid values (penalty, negative time, huge scramble, malformed event code) and limits each account to 200 sessions and 100,000 times.
- [`supabase/tests/seguranca.sql`](supabase/tests/seguranca.sql) is a **penetration test**: two fake accounts, Ana and Beto, try to read, create, change and delete each other's data, and a visitor tries to get in without signing in. It runs in CI against a local Supabase, and the site is only published if it passes.
- Sign-in only accepts Google and only redirects back to `localhost:5173` and to the published site.

**Supabase free plan**

Supabase pauses free projects after 7 days of low activity. The
[`manter-banco-acordado.yml`](.github/workflows/manter-banco-acordado.yml)
job calls the database every 3 days so that does not happen. If it pauses
anyway, open the project in the Supabase dashboard and click **Resume
project**; no data is lost. (GitHub turns off scheduled jobs in repositories
with no commits for 60 days, but emails a warning first.)

**Database changes**

Every change becomes a new file in `supabase/migrations/` and must pass the
penetration test. To run the test locally, with the
[Supabase CLI](https://supabase.com/docs/guides/local-development) and Docker:

```powershell
npx supabase db start
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/seguranca.sql
```

## Tests and deployment

On every push to GitHub, the [`ci.yml`](.github/workflows/ci.yml) workflow runs:

1. lint;
2. rule tests (Vitest), including sync;
3. build;
4. database penetration test (local Supabase);
5. E2E tests (Playwright) on the final build. The page clock is controlled by the test, so it can check exactly: releasing the bar before 0.3 s does not start, 15.5 s of inspection becomes +2, 17.2 s becomes DNF, alerts at 8 s and 12 s, records in red, csTimer import, backup and the right language for each browser.

Vercel publishes the site at [kubotimer.com](https://kubotimer.com) on every push to `main`, and only puts it live after the CI tests pass.

## Project structure

```
src/
  App.jsx                 app shell: data, options and which page to show
  pages/                  pages (timer, learn and the lessons)
  components/             screen parts (display, list, dialogs)
    ui/                   shadcn/ui components
  hooks/                  state: timer, scrambles, data, theme, language
  i18n/                   translations (pt-BR and en-US, with i18next)
  lib/
    timer-machine.js      timer phases (hold, inspection, solve)
    inspection.js         inspection rules
    stats.js              averages, records, standard deviation and distribution
    chart-scale.js        chart scales and ticks
    share.js              text of an average to copy
    time.js               time and penalty formatting
    scramble.js           scrambles (cubing.js)
    training.js           3x3 training scrambles
    beginner.js           beginner method steps and examples
    storage.js            save, load, export and import
    cstimer-import.js     reading the csTimer export file
    alerts.js             voice and beep at 8 s and 12 s
    supabase.js           Supabase connection and Google sign-in
    sync.js               sync rules (what to upload, how to merge)
    sync-remote.js        upload and download from Supabase
supabase/
  migrations/             database structure and security rules (SQL)
  tests/seguranca.sql     penetration test (Ana × Beto × visitor)
e2e/                      E2E tests (Playwright) and sample files
.github/                  workflows (tests/deploy, keep the database awake)
```

The rules live in `src/lib/`, separate from the screen, and have tests (`*.test.js`).

## Tech

- [React](https://react.dev/) 19 with [Vite](https://vite.dev/), in JavaScript
- [Tailwind CSS](https://tailwindcss.com/) 4 and [shadcn/ui](https://ui.shadcn.com/) (components in `src/components/ui`; to add others, use `npx shadcn@latest add <name>`)
- [cubing.js](https://js.cubing.net/cubing/) for scrambles and drawings
- [i18next](https://www.i18next.com/) with [react-i18next](https://react.i18next.com/) for Portuguese and English
- [Supabase](https://supabase.com/) (PostgreSQL + Google sign-in) for sync
- [Vitest](https://vitest.dev/) for rule tests and [Playwright](https://playwright.dev/) for E2E tests

## License

[MIT](LICENSE).

cubing.js has its own license (MPL-2.0 or GPL-3.0, your choice) and is only a
dependency installed by `npm install`; none of its files are copied into this
repository.
