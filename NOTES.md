# Whale of the Aurora · 星鲸巡游

Open index.html in a WebGL 2 browser. Tap or press a key to start. Drag, use WASD, or use arrows to steer. Hold Space or press and hold to boost. Collect shards and center the whale in each ring. Avoid storm columns to keep your multiplier. Tap or press a key after the eighth gate to continue.

The scene uses procedural geometry, shaders, a spatially hashed flock, drifting clouds, crystal islands, light falls, storm lightning, a swimming whale and fin trails. The seeded route changes each night. Wind, storm count and shrinking gates cap at night six. Six sky palettes repeat. The HUD traces successful gates. Audio starts on interaction. The share button draws a 1080 × 1350 postcard with a real QR code for https://collections.byteonchain.com/aurora-whale/ (integrator swap, decode-verified 2026-12-26).

Desktop starts with 1,200 birds and 3,100 cloud sprites. Narrow screens start with 460 and 1,260. Pixel ratio starts at up to 2. Below 43 fps over three seconds, the game reduces resolution toward 0.65 and draws fewer clouds and flock glows. Hidden tabs and the postcard pause simulation.

## Verification and limits

- Node logic tests passed for gate boundaries, scoring, difficulty, seed repeatability and 600 flock steps.
- Node flight tests exercise course progression, boost, steering, collision and postcard creation with mocked rendering. They use actual Three.js scene geometry.
- Chromium failed at startup because the sandbox denied socket shutdown. No screenshot was captured. Visual quality, GPU shader compilation, frame rate, sound and WeChat behavior still need a real browser check.
- OpenGame was unavailable and its external setup conflicted with the directory restriction. The game uses the included local Three.js library.
- The sandbox mounts .git read-only. Stage commits are in .history inside this directory. Inspect with `git --git-dir=.history log --oneline`. The portable aurora.bundle contains the same history and can be cloned with `git clone aurora.bundle aurora`.

## Integrator pass (2026-12-26, local QA)
- Real QR matrix embedded in main.js; generated card decoded back to the game URL.
- Portrait camera pulls back by aspect so the whale and tail fluke stay in frame on phones.
- Canonical/OG/Twitter meta, og.jpg, inline favicon, GA4 (G-7QW8H73KHZ) and a Collections hub link added.
- Headless Chromium (SwiftShader) screenshots verified: title, boost flight, storm pillar, settlement, share card, night 2 palette, mobile title/flight. No page errors (GA tag unreachable from the QA VM only).
- SwiftShader runs ~1.5 fps at 1280x800 even after auto-quality drops pixel ratio to 0.65; that is software rendering, but real-GPU frame rate is still unverified. Flock CPU cost measured in Node: ~4.0 ms/frame at 1,200 birds, ~0.84 ms at 460.
- Not deployed yet; awaiting Daniel's go-ahead for collections.byteonchain.com/aurora-whale/.
