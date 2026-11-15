# Pythimoire prototypes

Two UI skins on one engine, one content pack and one save. Progress made in one skin shows in the other.

| | Look | Notes |
|---|---|---|
| [p1/](p1/) | Flat pixel washi: 16-bit panels, top bookmarks, chunky stepped page flip | First prototype |
| [p2/](p2/) | Illustrated grimoire, HD pixel: wood desk, leather book, ink-wash landscapes, ribbon bookmarks on the fore-edge, shrine boss arena | All art is painted in code at runtime (`p2/src/kit/`), no image files |

Both test the same three features:

| Feature | What to try |
|---|---|
| Trials | MCQ with a "why" for every option, hint ladder 1–4 (level 4 crosses out two options), missed questions return reworded as echoes. P2 runs sessions of 8 and turns the page per trial. |
| Boss | Off-by-One Oni: HP = 5 questions, 3 hearts, 会心 crit for unassisted hits, hint scrolls, no XP loss, rematch puts misses first |
| Fairies | Lumi / Tsubaki / Noctis give the same hint at each level; only the voice changes |

Keys: `1`–`4` (or `A`–`D` in p2) answer · `H` hint · `Enter` next / turn page.

## Run locally

```bash
python prototypes/serve.py
```

Open http://127.0.0.1:5174 (caching is off, so edits show on reload). Tests, no packages needed:

```bash
node --test prototypes/tests/
```

## Layout

```
content/sample-pack.json   questions, fairy lines, concepts, every number (self-written)
engine/                    pure rules, no DOM: trials, hints, boss, xp/ranks, progress, events
shared/                    app core (store, bus, Chronicle, prefs), DOM helpers, EN/VI strings
p1/  p2/                   skins: index.html, styles.css, src/ (views + art)
tests/                     node --test on the engine and pack
```

Production keeps `engine/`, `shared/app-core.js` and the pack format. It swaps localStorage for IndexedDB + sync, and swaps the runtime-painted textures for a UI-kit sheet + manifest, which the CSS custom properties (`--tx-*`, `--fr-*`, `--rb-*`) already expect.

## Share with friends (closed demo)

Static files only. Plan: Cloudflare Pages + Cloudflare Access.

1. Push the repo (private) to GitHub.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repo. Build command: none. Output directory: `prototypes`.
3. Zero Trust → Access → Applications → add a self-hosted app for the `*.pages.dev` URL (include preview URLs). Policy: Allow → Emails → your friends' addresses. Login: one-time PIN by email.
4. Send the URL. Friends enter their email, get a code, and land on the prototype picker.

Check current Cloudflare free-tier limits at setup time and note them in `docs/DEVLOG.md`.
