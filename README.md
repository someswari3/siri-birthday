# Siri's Magical Birthday ✨

A complete, animated five-scene birthday surprise built with plain HTML, CSS and JavaScript. No frameworks, paid APIs, external images, or font downloads are required.

## Run it locally

### Option A — Node (recommended)

```bash
cd C:\rapunzel
npm start
```

Then open **http://127.0.0.1:4173** in your browser.

### Option B — Python

```bash
cd C:\rapunzel
python -m http.server 4173
```

Then open **http://127.0.0.1:4173**.

> Opening `index.html` directly also works in most browsers, but a local server is recommended so the audio and browser security rules behave consistently.

## The experience

1. **Grand fireworks opening** — animated canvas fireworks, sparkling stars, golden 3D-feeling title, and an entrance button.
2. **Magical flower garden** — procedurally generated flowers bloom one by one, with falling petals and butterflies.
3. **Fairytale transition** — a pastel sunset, glowing SVG kingdom and tower, then an automatic glide into the lake.
4. **The lantern lake** — original inline SVG artwork of Rapunzel and Flynn in a wooden boat, hundreds of floating golden lanterns, water reflections, and the Tangled-inspired quote.
5. **Personal birthday letter** — a 3D envelope that opens on click, a warm letter for Siri, and a replay button.

## Controls

- **Enter / scene buttons** move through the story.
- **Progress dots** jump to any scene.
- **Skip** moves to the next scene.
- **Music button** plays/pauses the original synthesized ambient soundtrack.
- **Mute button** mutes/unmutes.
- **Arrow keys** move backward/forward between scenes.
- Audio starts only after the first user interaction, as required by browser autoplay rules.

## Project files

- `index.html` — all five scenes and original SVG illustrations.
- `styles.css` — cinematic visual system, responsive layouts and CSS animation.
- `script.js` — scene flow, canvas fireworks, procedural garden, lanterns, Web Audio music and interactions.
- `server.js` — optional zero-dependency local static server.
- `package.json` — `npm start` shortcut.

## Notes

- Tested in Chromium at desktop (1440×900), phone (390×844) and small phone (320×568) sizes.
- All artwork is original inline SVG/CSS; there are no broken image dependencies.
- The soundtrack is generated with the Web Audio API and does not download any audio files.
- `prefers-reduced-motion` is respected by shortening non-essential animation.