# BRIEF — Whale of the Aurora (showpiece 3D game)

Build a complete, polished, single-page 3D browser game in the current directory.
This is a SHOWPIECE for OpenAI's "12 Days of Astra" contest: it must look
stunning in a screenshot within 3 seconds and feel like a tech demo + real game.
A previous balloon game was judged "doesn't show Astra's superpowers" — this one
must be unmistakably ambitious: multiple interacting simulated systems, custom
shaders, procedural everything, no external assets.

## Concept
"Whale of the Aurora · 星鲸巡游" — you ride a giant luminous sky-whale above a
sea of clouds at night, under animated aurora curtains. A flock of ~1200 glowing
birds (real boids simulation) streams around you and reacts to your flight.
You weave through floating islands and storm pillars, gathering star shards to
light up constellations, level by level.

## Required systems (all of them, working)
1. **Sky-whale**: procedurally built from geometry (body, tail flukes, fins,
   glowing belly runes/veins via emissive shader), spine undulation animation
   (vertex shader or bone-less sine chain), banking/pitching with steering,
   tail beats faster when boosting, particle trail of stardust from fins.
2. **Aurora sky**: custom fragment shader aurora curtains (layered noise bands,
   green→teal→violet), starfield with twinkle, large moon with glow, gradient
   night sky. Aurora reacts subtly to score/combo (brightens on Perfect streak).
3. **Cloud sea**: thousands of soft particles / instanced billboards below,
   drifting, lit by moon + aurora tint, whale shadow/glow reflection on clouds.
4. **Boids flock**: ~1200 birds (instanced, wing-flap in shader), separation/
   alignment/cohesion + attractor following the whale, scatter burst when you
   boost or pass a gate, reform after. Must stay smooth (spatial hashing or
   GPU-friendly approximation; degrade count on mobile).
5. **Floating islands**: procedural low-poly islands with glowing crystals,
   waterfalls of light particles falling off edges, slow bobbing/rotation.
6. **Gameplay**: steer with mouse/touch drag or A/D + W/S (and arrows); hold
   Space / press-hold to boost (speed lines + FOV kick + whale song swell).
   Each level: fly through 8 constellation gates (rings of stars that connect
   with lines when completed) and collect star shards along the path.
   Storm pillars (dark swirling columns with lightning flashes) are hazards:
   clipping one scatters the flock, breaks combo, screen shake — no game over,
   cozy but with stakes. Perfect = through gate centre. Combo multiplier,
   score, stars at level end, press any key / tap for next level, difficulty
   (wind gusts, pillar density, gate size) rises and caps at level 6.
   Six night palettes cycle per level (aurora colours shift).
7. **Post feel without heavy libs**: additive glow sprites, fog, vignette via
   CSS overlay, colour grading overlay per palette. If you add bloom, keep it
   cheap and optional with auto-quality scaling (FPS monitor drops pixel ratio /
   particle counts before dropping frames).
8. **Procedural audio** (WebAudio, starts on first interaction): ambient pad
   chord, whale song (sine glissandi with reverb-ish delay), chime arpeggio on
   shard/gate, whoosh on boost, rumble near storm pillars. Mute button.
9. **Share card**: 1080x1350 canvas card with score/stars/level + QR code
   placeholder box labelled with the game URL text
   "collections.byteonchain.com/aurora-whale/" (draw a simple QR-like matrix
   placeholder; the integrator will swap in the real QR module).
   WeChat in-app: show card fullscreen with "长按图片保存到相册" hint.
10. **UI**: English first, Chinese secondary （双语小字）. Title screen with
    "Press any key / tap to fly", HUD minimal (score, combo, gates, level),
    level-clear panel. No timers. Floating buttons minimal (mute, share).

## Tech constraints
- Static site, no build step. Three.js: bundle locally if available on disk
  (check ../dawn-balloon-3d for a local three.js copy and reuse the file),
  otherwise vendor a pinned version into ./vendor/ — do NOT rely on CDN at
  runtime if avoidable; if CDN is the only option, note it in README.
- Files: index.html + main.js (+ modules if needed) + README.md with the full
  prompt used and how to run. og meta tags (title/description) included.
- Must run from file:// or any static host; relative paths only.
- Performance: target 60fps desktop, graceful scaling on mobile; cap pixel
  ratio at 2; pause heavy sim when tab hidden.
- Deterministic-ish level generation from a seed so levels are reproducible.

## Acceptance tests (write and run them)
- A node test (game-logic.test.mjs) covering pure logic: gate perfect/through
  thresholds, combo scoring, level difficulty caps, boids step stability
  (no NaN after 600 steps), seeded RNG reproducibility.
- Self-check with a headless screenshot if a browser is available; otherwise
  state clearly in NOTES.md what you could not verify visually.
- NOTES.md: what was built, controls, known limits, perf scaling behaviour.

## Rules
- Work only inside the current directory. Do not read .env or credential files.
- Commit locally with git after each meaningful stage (init repo if needed).
- A blocked step is recorded in NOTES.md and skipped, never a reason to stop.
- Finish with a short summary in NOTES.md: how to play, systems implemented,
  test results.
