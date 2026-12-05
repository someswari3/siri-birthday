/* ============================================================
   SIRI'S MAGICAL BIRTHDAY — interaction & animation engine
   No external libraries. Everything is generated locally.
============================================================ */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const random = (min, max) => min + Math.random() * (max - min);
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scenes = $$(".scene");
  const progressDots = $$(".progress-dot");
  const skipButton = $("#skip-button");
  const musicToggle = $("#music-toggle");
  const musicLabel = $("#music-label");
  const muteToggle = $("#mute-toggle");
  const envelope = $("#envelope");
  const envelopeStage = $("#envelope-stage");
  const letterCard = $("#letter-card");
  const letterScene = $("#scene-5");
  const replayButton = $("#replay-button");

  let currentScene = 1;
  let scene3Timer = null;
  let letterOpen = false;
  let letterRevealTimer = null;
  let hasInteracted = false;

  /* ============================================================
     SCENE FLOW
  ============================================================ */
  function updateProgress() {
    progressDots.forEach((dot) => {
      const active = Number(dot.dataset.go) === currentScene;
      dot.classList.toggle("is-active", active);
      if (active) {
        dot.setAttribute("aria-current", "step");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  function updateSkipButton() {
    const labels = {
      1: 'Skip to the bouquet <span aria-hidden="true">➜</span>',
      2: 'Skip to the sunset <span aria-hidden="true">➜</span>',
      3: 'Skip to the lake <span aria-hidden="true">➜</span>',
      4: 'Skip to the letter <span aria-hidden="true">➜</span>'
    };
    if (currentScene >= scenes.length) {
      skipButton.classList.add("is-hidden");
      skipButton.setAttribute("aria-hidden", "true");
      skipButton.tabIndex = -1;
    } else {
      skipButton.classList.remove("is-hidden");
      skipButton.removeAttribute("aria-hidden");
      skipButton.tabIndex = 0;
      skipButton.innerHTML = labels[currentScene];
      skipButton.setAttribute("aria-label", `Skip to scene ${currentScene + 1}`);
    }
  }

  function clearScene3Timer() {
    if (scene3Timer) {
      clearTimeout(scene3Timer);
      scene3Timer = null;
    }
  }

  function goToScene(target, options = {}) {
    const next = clamp(Number(target) || 1, 1, scenes.length);
    if (next === currentScene && !options.force) {
      // Scene 2 is the garden (preserved original behavior, no special build needed)
      if (next === 2) return;
      if (next === 3) buildBouquetPetals();
      if (next === 5) buildLanterns();
    }

    clearScene3Timer();
    currentScene = next;

    scenes.forEach((scene) => {
      const active = Number(scene.dataset.scene) === currentScene;
      scene.classList.toggle("is-active", active);
      scene.setAttribute("aria-hidden", active ? "false" : "true");
    });

    updateProgress();
    updateSkipButton();

    // The bouquet is rebuilt on entry so its bloom sequence replays.
    if (currentScene === 2) {
      buildBouquetPetals();
    }

    // The sunset flows onward automatically, but the button remains available.
    // The sunset flows into the lantern lake automatically.
if (currentScene === 3) {
  scene3Timer = setTimeout(() => {
    if (currentScene === 3) goToScene(4);
  }, 11500);
}

// Build the lanterns when entering the lake scene.
if (currentScene === 4) {
  buildLanterns();
}

    // Keep keyboard focus in a sensible place after a scene change.
    if (options.focus !== false) {
      const activeScene = scenes.find((scene) => Number(scene.dataset.scene) === currentScene);
      const heading = activeScene?.querySelector("h1, h2");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        window.setTimeout(() => heading.focus({ preventScroll: true }), 350);
      }
    }
  }

  $$("[data-next]").forEach((button) => {
    button.addEventListener("click", () => {
      markInteracted();
      goToScene(button.dataset.next);
    });
  });

  progressDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      markInteracted();
      goToScene(dot.dataset.go);
    });
  });

  skipButton.addEventListener("click", () => {
    markInteracted();
    if (currentScene < scenes.length) goToScene(currentScene + 1);
  });

  $(".brand").addEventListener("click", (event) => {
    event.preventDefault();
    markInteracted();
    goToScene(1, { force: true });
  });

  /* ============================================================
     AMBIENT PARTICLES / STARS
  ============================================================ */
  function makeStars(container, count) {
    if (!container) return;
    container.innerHTML = "";
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("span");
      star.className = "star";
      if (Math.random() > 0.82) star.classList.add("is-cross");
      star.style.left = `${random(0, 100)}%`;
      star.style.top = `${random(0, 100)}%`;
      star.style.setProperty("--size", `${random(1, 3.2).toFixed(1)}px`);
      star.style.setProperty("--twinkle", `${random(2.2, 5.8).toFixed(1)}s`);
      star.style.setProperty("--delay", `${random(-5, 0).toFixed(1)}s`);
      fragment.appendChild(star);
    }
    container.appendChild(fragment);
  }

  function makeParticles(container, count, palette) {
    if (!container) return;
    container.innerHTML = "";
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const particle = document.createElement("span");
      particle.className = "particle";
      particle.style.left = `${random(0, 100)}%`;
      particle.style.top = `${random(35, 105)}%`;
      particle.style.setProperty("--size", `${random(2, 6).toFixed(1)}px`);
      particle.style.setProperty("--color", pick(palette));
      particle.style.setProperty("--duration", `${random(7, 16).toFixed(1)}s`);
      particle.style.setProperty("--delay", `${random(-16, 0).toFixed(1)}s`);
      particle.style.setProperty("--drift", `${random(-80, 80).toFixed(0)}px`);
      fragment.appendChild(particle);
    }
    container.appendChild(fragment);
  }

  function makeFallingPetals(container, count) {
    if (!container) return;
    container.innerHTML = "";
    const colors = ["#f7a8ce", "#ffd1e3", "#d9b8ff", "#ffe3a3", "#ffb7d8"];
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement("span");
      petal.className = "falling-petal";
      petal.style.setProperty("--x", `${random(0, 100)}%`);
      petal.style.setProperty("--size", `${random(5, 12).toFixed(1)}px`);
      petal.style.setProperty("--color", pick(colors));
      petal.style.setProperty("--duration", `${random(8, 17).toFixed(1)}s`);
      petal.style.setProperty("--delay", `${random(-17, 0).toFixed(1)}s`);
      petal.style.setProperty("--drift", `${random(-100, 100).toFixed(0)}px`);
      fragment.appendChild(petal);
    }
    container.appendChild(fragment);
  }

  function makeButterflies(container, count) {
    if (!container) return;
    container.innerHTML = "";
    const wings = ["#ffb7d8", "#d9b8ff", "#ffe08a", "#a8d8ff"];
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const butterfly = document.createElement("span");
      butterfly.className = "butterfly";
      butterfly.style.setProperty("--x", `${random(3, 94)}%`);
      butterfly.style.setProperty("--y", `${random(22, 74)}%`);
      butterfly.style.setProperty("--duration", `${random(3.5, 7).toFixed(1)}s`);
      butterfly.style.setProperty("--delay", `${random(-7, 0).toFixed(1)}s`);
      butterfly.style.setProperty("--drift", `${random(-70, 70).toFixed(0)}px`);
      butterfly.style.setProperty("--wing", pick(wings));
      fragment.appendChild(butterfly);
    }
    container.appendChild(fragment);
  }

  /* ============================================================
     SCENE 2 — LUXURY BOUQUET PETALS & SPARKLES
  ============================================================ */
  function buildBouquetPetals() {
    makeFallingPetals($("#bouquet-petals"), window.innerWidth < 640 ? 16 : 26);
    makeParticles($("#bouquet-sparkles"), window.innerWidth < 640 ? 14 : 22, ["#ffe6a3", "#f7b7d2", "#d9b8ff", "#fff3c4"]);
  }

  /* ============================================================
     CINEMATIC CITY BUILDERS
     Layered skylines, bridge lights, river reflections and bokeh
     are generated in DOM/CSS — no image assets required.
  ============================================================ */
  function windowColor() {
    return pick(["#ffd978", "#ffe0b2", "#fffbe6", "#e8c47a", "#fff3c4"]);
  }

  function buildingTop() {
    return pick([
      "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
      "polygon(0 0, 100% 0, 50% 20%, 100% 100%, 0 100%)",
      "polygon(0 0, 82% 0, 82% 16%, 92% 16%, 92% 10%, 100% 10%, 100% 100%, 0 100%)",
      "polygon(0 0, 100% 0, 100% 86%, 80% 86%, 50% 100%, 20% 86%, 0 86%)"
    ]);
  }

  function makeBuilding(width, heightPct, top, shade, boxShadow) {
    const el = document.createElement("div");
    el.className = `building ${shade}`;
    el.style.setProperty("--w", `${width}px`);
    el.style.setProperty("--h", `${heightPct}%`);
    el.style.setProperty("--top", top);
    if (boxShadow) el.style.boxShadow = boxShadow;
    return el;
  }

  function litWindows(cols, rows, ox, oy, cellW, cellH, density) {
    const shots = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (Math.random() > density) continue;
        shots.push(`${ox + c * cellW}px ${oy + r * cellH}px 0 -1px ${windowColor()}`);
      }
    }
    return shots.join(", ");
  }

  function makeBokeh(container, count, colors, sizeRange, opacityRange, blurRange, topMax = 65) {
    if (!container) return;
    container.innerHTML = "";
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement("div");
      dot.className = "city-light";
      dot.style.left = `${random(0, 100)}%`;
      dot.style.top = `${random(0, topMax)}%`;
      dot.style.setProperty("--s", `${random(sizeRange[0], sizeRange[1]).toFixed(0)}px`);
      dot.style.setProperty("--o", random(opacityRange[0], opacityRange[1]).toFixed(2));
      dot.style.setProperty("--b", `${random(blurRange[0], blurRange[1])}px`);
      dot.style.setProperty("--c", pick(colors));
      dot.style.setProperty("--dx", `${random(6, 18).toFixed(0)}px`);
      dot.style.setProperty("--d", `${random(7, 15).toFixed(1)}s`);
      dot.style.setProperty("--dl", `${random(-15, 0).toFixed(1)}s`);
      fragment.appendChild(dot);
    }
    container.appendChild(fragment);
  }

  /* Scene 1 — grand fireworks city skyline (three depth tiers). */
  function buildScene1City() {
    const tiers = [
      { sel: ".city-far", count: 5, h: [50, 78], w: [50, 100], shade: "far", density: .28 },
      { sel: ".city-mid", count: 8, h: [68, 100], w: [65, 125], shade: "", density: .5 },
      { sel: ".city-near", count: 5, h: [82, 118], w: [80, 150], shade: "near", density: .65 }
    ];
    tiers.forEach((tier) => {
      const container = $(tier.sel);
      if (!container) return;
      container.innerHTML = "";
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < tier.count; i += 1) {
        const width = random(tier.w[0], tier.w[1]).toFixed(0);
        const height = random(tier.h[0], tier.h[1]).toFixed(0);
        const cols = Math.max(2, Math.floor(width / 22));
        const rows = Math.max(2, Math.floor(height / 26));
        const cellW = width / cols;
        const cellH = height / rows;
        const windows = litWindows(cols, rows, 10, 14, cellW, cellH, tier.density);
        fragment.appendChild(makeBuilding(width, height, buildingTop(), tier.shade, windows || null));
      }
      container.appendChild(fragment);
    });
    makeBokeh($(".city-bokeh"), 12, ["#ffd978", "#f7b7d2", "#c9a7f5", "#ffe0b2"], [70, 170], [.06, .14], [22, 42]);
  }

  /* Scene 2 — illuminated riverside city for the bouquet presentation. */
  function buildRiversideCity() {
    const buildings = $(".rb-buildings");
    if (!buildings) return;
    buildings.innerHTML = "";
    const fragment = document.createDocumentFragment();
    const count = window.innerWidth < 640 ? 9 : 13;
    for (let i = 0; i < count; i += 1) {
      const width = random(55, 130).toFixed(0);
      const height = random(75, 125).toFixed(0);
      const cols = Math.max(2, Math.floor(width / 20));
      const rows = Math.max(2, Math.floor(height / 24));
      const cellW = width / cols;
      const cellH = height / rows;
      const windows = litWindows(cols, rows, 10, 12, cellW, cellH, .55);
      fragment.appendChild(makeBuilding(width, height, buildingTop(), "", windows || null));
    }
    buildings.appendChild(fragment);

    const lights = $(".streetlights");
    if (lights) {
      lights.innerHTML = "";
      const lightFragment = document.createDocumentFragment();
      const lightCount = window.innerWidth < 640 ? 4 : 7;
      for (let i = 0; i < lightCount; i += 1) {
        const pole = document.createElement("div");
        pole.className = "streetlight";
        pole.style.left = `${(i + 1) * (100 / (lightCount + 1))}%`;
        pole.style.setProperty("--h", `${random(14, 24).toFixed(0)}vh`);
        lightFragment.appendChild(pole);
      }
      lights.appendChild(lightFragment);
    }

    const reflections = $(".river-reflections");
    if (reflections) {
      reflections.innerHTML = "";
      const reflectionFragment = document.createDocumentFragment();
      const reflectionCount = window.innerWidth < 640 ? 14 : 22;
      for (let i = 0; i < reflectionCount; i += 1) {
        const reflection = document.createElement("div");
        reflection.className = "river-reflection";
        reflection.style.left = `${random(0, 100)}%`;
        reflection.style.bottom = `${random(18, 44)}%`;
        reflection.style.setProperty("--w", `${random(70, 220).toFixed(0)}px`);
        reflection.style.setProperty("--h", `${random(50, 130).toFixed(0)}px`);
        reflection.style.setProperty("--blur", `${random(1, 4).toFixed(1)}px`);
        reflection.style.setProperty("--o", random(.18, .42).toFixed(2));
        reflection.style.setProperty("--sx", random(.7, 1.3).toFixed(2));
        reflection.style.setProperty("--dur", `${random(4, 9).toFixed(1)}s`);
        reflection.style.setProperty("--delay", `${random(-9, 0).toFixed(1)}s`);
        reflectionFragment.appendChild(reflection);
      }
      reflections.appendChild(reflectionFragment);
    }

    makeBokeh($(".river-bokeh"), 10, ["#ffd978", "#ffe0b2", "#fffbe6"], [60, 140], [.25, .5], [12, 26], 60);
  }

  /* ============================================================
     SCENE 5 — HUNDREDS OF FLOATING LANTERNS + REFLECTIONS
     Three depth layers create foreground/midground/background.
  ============================================================ */
  function buildLanterns() {
    const field = $("#lantern-field");
    const reflections = $("#reflection-field");
    if (!field || !reflections) return;

    field.innerHTML = "";
    reflections.innerHTML = "";

    const isMobile = window.innerWidth < 640;
    const layers = [
      { name: "far", count: isMobile ? 70 : 115, scale: [0.32, 0.62], opacity: [0.22, 0.48], duration: [18, 32] },
      { name: "mid", count: isMobile ? 60 : 100, scale: [0.58, 1.0], opacity: [0.45, 0.78], duration: [14, 26] },
      { name: "near", count: isMobile ? 30 : 60, scale: [1.0, 1.7], opacity: [0.7, 1.0], duration: [11, 21] }
    ];
    const lanternFragment = document.createDocumentFragment();

    layers.forEach((layer) => {
      for (let i = 0; i < layer.count; i += 1) {
        const lantern = document.createElement("span");
        lantern.className = `lantern ${layer.name}`;
        const duration = random(layer.duration[0], layer.duration[1]);
        lantern.style.setProperty("--x", `${random(-2, 102)}%`);
        lantern.style.setProperty("--s", random(layer.scale[0], layer.scale[1]).toFixed(2));
        lantern.style.setProperty("--dur", `${duration.toFixed(1)}s`);
        // Negative delays prepopulate the sky so the lake is already magical on entry.
        lantern.style.setProperty("--delay", `${random(-duration, 0).toFixed(1)}s`);
        lantern.style.setProperty("--drift", `${random(-75, 75).toFixed(0)}px`);
        lantern.style.setProperty("--opacity", random(layer.opacity[0], layer.opacity[1]).toFixed(2));
        lanternFragment.appendChild(lantern);
      }
    });
    field.appendChild(lanternFragment);

    const reflectionFragment = document.createDocumentFragment();
    const reflectionCount = isMobile ? 55 : 90;
    for (let i = 0; i < reflectionCount; i += 1) {
      const reflection = document.createElement("span");
      reflection.className = "reflection";
      const duration = random(3.2, 7.5);
      reflection.style.setProperty("--x", `${random(0, 100)}%`);
      reflection.style.setProperty("--y", `${random(0, 72)}%`);
      reflection.style.setProperty("--s", random(0.5, 1.5).toFixed(2));
      reflection.style.setProperty("--dur", `${duration.toFixed(1)}s`);
      reflection.style.setProperty("--delay", `${random(-duration, 0).toFixed(1)}s`);
      reflectionFragment.appendChild(reflection);
    }
    reflections.appendChild(reflectionFragment);
  }

  /* ============================================================
     SCENE 1 — CANVAS FIREWORKS
     Rockets rise, burst into coloured sparks, then fade with gravity.
  ============================================================ */
  const canvas = $("#fireworks-canvas");
  const context = canvas?.getContext("2d");
  let fireworksWidth = 0;
  let fireworksHeight = 0;
  let dpr = 1;
  let rockets = [];
  let sparks = [];
  let lastLaunch = 0;
  let fireworksFrame = 0;

  function sizeFireworksCanvas() {
    if (!canvas || !context) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    fireworksWidth = window.innerWidth;
    fireworksHeight = window.innerHeight;
    canvas.width = Math.floor(fireworksWidth * dpr);
    canvas.height = Math.floor(fireworksHeight * dpr);
    canvas.style.width = `${fireworksWidth}px`;
    canvas.style.height = `${fireworksHeight}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function launchRocket() {
    const startX = random(fireworksWidth * 0.1, fireworksWidth * 0.9);
    rockets.push({
      x: startX,
      y: fireworksHeight + 10,
      targetY: random(fireworksHeight * 0.12, fireworksHeight * 0.52),
      speed: random(7.5, 12.5),
      hue: pick([45, 48, 330, 285, 195, 265]),
      trail: []
    });
  }

  function burstRocket(rocket) {
    const palette = [rocket.hue, (rocket.hue + 35) % 360, (rocket.hue + 320) % 360];
    const amount = prefersReducedMotion ? 34 : Math.floor(random(58, 105));
    for (let i = 0; i < amount; i += 1) {
      const angle = (Math.PI * 2 * i) / amount + random(-0.08, 0.08);
      const speed = random(1.2, 6.4);
      sparks.push({
        x: rocket.x,
        y: rocket.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: random(55, 105),
        maxLife: 105,
        hue: pick(palette),
        size: random(1.2, 3.2),
        gravity: random(0.025, 0.055),
        friction: random(0.972, 0.986)
      });
    }
    // A bright central flash makes each burst feel cinematic.
    sparks.push({
      x: rocket.x,
      y: rocket.y,
      vx: 0,
      vy: 0,
      life: 18,
      maxLife: 18,
      hue: 48,
      size: 22,
      gravity: 0,
      friction: 1,
      flash: true
    });
  }

  function drawFireworks(now) {
    fireworksFrame = requestAnimationFrame(drawFireworks);
    if (!context || currentScene !== 1) return;

    context.clearRect(0, 0, fireworksWidth, fireworksHeight);
    context.globalCompositeOperation = "lighter";

    // Launch a steady stream of rockets, with occasional paired bursts.
    if (now - lastLaunch > (prefersReducedMotion ? 900 : 520)) {
      launchRocket();
      if (Math.random() > 0.55) launchRocket();
      lastLaunch = now;
    }

    rockets = rockets.filter((rocket) => {
      rocket.trail.push({ x: rocket.x, y: rocket.y });
      if (rocket.trail.length > 9) rocket.trail.shift();
      rocket.y -= rocket.speed;
      rocket.x += Math.sin(rocket.y * 0.025) * 0.45;

      context.beginPath();
      rocket.trail.forEach((point, index) => {
        const alpha = index / rocket.trail.length;
        context.fillStyle = `hsla(${rocket.hue}, 100%, 72%, ${alpha * 0.55})`;
        context.arc(point.x, point.y, 1.6 * alpha + 0.4, 0, Math.PI * 2);
        context.fill();
      });

      if (rocket.y <= rocket.targetY || rocket.speed < 1.2) {
        burstRocket(rocket);
        return false;
      }
      return true;
    });

    sparks = sparks.filter((spark) => {
      spark.life -= 1;
      if (spark.life <= 0) return false;

      spark.vx *= spark.friction;
      spark.vy = spark.vy * spark.friction + spark.gravity;
      spark.x += spark.vx;
      spark.y += spark.vy;

      const alpha = clamp(spark.life / spark.maxLife, 0, 1);
      if (spark.flash) {
        const gradient = context.createRadialGradient(spark.x, spark.y, 0, spark.x, spark.y, spark.size);
        gradient.addColorStop(0, `hsla(${spark.hue}, 100%, 92%, ${alpha})`);
        gradient.addColorStop(0.35, `hsla(${spark.hue}, 100%, 70%, ${alpha * 0.65})`);
        gradient.addColorStop(1, `hsla(${spark.hue}, 100%, 55%, 0)`);
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
        context.fill();
      } else {
        context.fillStyle = `hsla(${spark.hue}, 100%, ${62 + alpha * 25}%, ${alpha})`;
        context.beginPath();
        context.arc(spark.x, spark.y, spark.size * (0.5 + alpha * 0.7), 0, Math.PI * 2);
        context.fill();
      }
      return true;
    });

    context.globalCompositeOperation = "source-over";
  }

  function resetFireworks() {
    rockets = [];
    sparks = [];
    lastLaunch = 0;
    if (context) context.clearRect(0, 0, fireworksWidth, fireworksHeight);
  }

  /* ============================================================
     SCENE 5 — ENVELOPE & LETTER
  ============================================================ */
  function openLetter() {
    if (letterOpen) return;
    letterOpen = true;
    envelope.setAttribute("aria-expanded", "true");
    envelopeStage.classList.add("is-open");
    letterScene.classList.add("letter-open");

    // Wait for the flap/letter animation before revealing the full card.
    letterRevealTimer = window.setTimeout(() => {
      letterCard.classList.add("is-visible");
      letterCard.setAttribute("aria-hidden", "false");
      replayButton.focus({ preventScroll: true });
    }, prefersReducedMotion ? 150 : 1050);
  }

  envelope.addEventListener("click", () => {
    markInteracted();
    openLetter();
  });

  function resetLetter() {
    if (letterRevealTimer) {
      clearTimeout(letterRevealTimer);
      letterRevealTimer = null;
    }
    letterOpen = false;
    envelope.setAttribute("aria-expanded", "false");
    envelopeStage.classList.remove("is-open");
    letterScene.classList.remove("letter-open");
    letterCard.classList.remove("is-visible");
    letterCard.setAttribute("aria-hidden", "true");
  }

  replayButton.addEventListener("click", () => {
    markInteracted();
    resetLetter();
    resetFireworks();
    buildLanterns();
    goToScene(1, { force: true, focus: false });
    window.setTimeout(() => {
      const firstHeading = $("#scene-1 h1");
      firstHeading?.setAttribute("tabindex", "-1");
      firstHeading?.focus({ preventScroll: true });
    }, 500);
  });

  /* ============================================================
     ORIGINAL AMBIENT MUSIC — Web Audio API
     A soft, slowly breathing pad plus a sparse music-box arpeggio.
     Nothing is downloaded and nothing autoplays before a gesture.
  ============================================================ */
  const music = {
    ctx: null,
    master: null,
    padFilter: null,
    delay: null,
    arpTimer: null,
    started: false,
    playing: false,
    muted: false,
    noteIndex: 0
  };

  const arpNotes = [587.33, 739.99, 880.0, 987.77, 880.0, 739.99, 659.25, 587.33];

  function ensureMusic() {
    if (music.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    music.ctx = new AudioContext();
    music.master = music.ctx.createGain();
    music.master.gain.value = 0.0001;
    music.master.connect(music.ctx.destination);

    // Warm, low-pass filtered chord pad.
    music.padFilter = music.ctx.createBiquadFilter();
    music.padFilter.type = "lowpass";
    music.padFilter.frequency.value = 950;
    music.padFilter.Q.value = 0.7;

    const padGain = music.ctx.createGain();
    padGain.gain.value = 0.055;
    music.padFilter.connect(padGain);
    padGain.connect(music.master);

    // D major add9 colour: D, A, D, F#, A, E.
    const padFrequencies = [146.83, 220.0, 293.66, 369.99, 440.0, 329.63];
    padFrequencies.forEach((frequency, index) => {
      const oscillator = music.ctx.createOscillator();
      const voiceGain = music.ctx.createGain();
      oscillator.type = index % 2 === 0 ? "sine" : "triangle";
      oscillator.frequency.value = frequency;
      oscillator.detune.value = random(-7, 7);
      voiceGain.gain.value = index < 2 ? 0.32 : 0.16;
      oscillator.connect(voiceGain);
      voiceGain.connect(music.padFilter);
      oscillator.start();
    });

    // Very slow filter movement keeps the pad alive.
    const lfo = music.ctx.createOscillator();
    const lfoGain = music.ctx.createGain();
    lfo.frequency.value = 0.055;
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain);
    lfoGain.connect(music.padFilter.frequency);
    lfo.start();

    // A small echo gives the arpeggio a magical, spacious tail.
    music.delay = music.ctx.createDelay(1.2);
    music.delay.delayTime.value = 0.46;
    const feedback = music.ctx.createGain();
    feedback.gain.value = 0.27;
    const wet = music.ctx.createGain();
    wet.gain.value = 0.18;
    music.delay.connect(feedback);
    feedback.connect(music.delay);
    music.delay.connect(wet);
    wet.connect(music.master);

    music.started = true;
  }

  function playArpNote() {
    if (!music.ctx || !music.playing) return;
    const now = music.ctx.currentTime;
    const oscillator = music.ctx.createOscillator();
    const gain = music.ctx.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = arpNotes[music.noteIndex % arpNotes.length];
    music.noteIndex += 1;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    oscillator.connect(gain);
    gain.connect(music.master);
    gain.connect(music.delay);
    oscillator.start(now);
    oscillator.stop(now + 2.2);
  }

  function startArp() {
    if (music.arpTimer) clearInterval(music.arpTimer);
    playArpNote();
    music.arpTimer = window.setInterval(playArpNote, 1050);
  }

  function updateMusicUI() {
    document.body.classList.toggle("music-playing", music.playing && !music.muted);
    document.body.classList.toggle("music-muted", music.muted);
    musicLabel.textContent = music.muted ? "Muted" : music.playing ? "Pause music" : "Play music";
    musicToggle.setAttribute("aria-label", music.playing ? "Pause background music" : "Play background music");
    muteToggle.setAttribute("aria-label", music.muted ? "Unmute background music" : "Mute background music");
    muteToggle.setAttribute("aria-pressed", music.muted ? "true" : "false");
  }

  async function startMusic() {
    ensureMusic();
    if (!music.ctx) return;
    if (music.ctx.state === "suspended") {
      try { await music.ctx.resume(); } catch (error) { /* ignored */ }
    }
    music.playing = true;
    const now = music.ctx.currentTime;
    music.master.gain.cancelScheduledValues(now);
    music.master.gain.setValueAtTime(Math.max(music.master.gain.value, 0.0001), now);
    music.master.gain.exponentialRampToValueAtTime(music.muted ? 0.0001 : 0.62, now + 1.4);
    startArp();
    updateMusicUI();
  }

  function pauseMusic() {
    music.playing = false;
    if (music.arpTimer) {
      clearInterval(music.arpTimer);
      music.arpTimer = null;
    }
    if (music.ctx && music.master) {
      const now = music.ctx.currentTime;
      music.master.gain.cancelScheduledValues(now);
      music.master.gain.setValueAtTime(Math.max(music.master.gain.value, 0.0001), now);
      music.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
    updateMusicUI();
  }

  function toggleMute() {
    ensureMusic();
    music.muted = !music.muted;
    if (music.ctx && music.master) {
      const now = music.ctx.currentTime;
      const target = music.muted || !music.playing ? 0.0001 : 0.62;
      music.master.gain.cancelScheduledValues(now);
      music.master.gain.setValueAtTime(Math.max(music.master.gain.value, 0.0001), now);
      music.master.gain.exponentialRampToValueAtTime(target, now + 0.35);
    }
    updateMusicUI();
  }

  musicToggle.addEventListener("click", () => {
    markInteracted();
    if (!music.started) {
      startMusic();
    } else if (music.playing) {
      pauseMusic();
    } else {
      startMusic();
    }
  });

  muteToggle.addEventListener("click", () => {
    markInteracted();
    if (!music.started) {
      ensureMusic();
      music.muted = true;
      updateMusicUI();
    } else {
      toggleMute();
    }
  });

  /* ============================================================
     FIRST-GESTURE AUDIO + GLOBAL BOOKKEEPING
  ============================================================ */
  function markInteracted() {
    if (hasInteracted) return;
    hasInteracted = true;
    document.body.classList.add("has-interacted");
  }

  // Autoplay is only attempted inside a real user gesture.
  document.addEventListener("pointerdown", (event) => {
    markInteracted();
    if (!music.started && !event.target.closest("#mute-toggle, #music-toggle")) {
      startMusic();
    }
  }, { once: true });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab") markInteracted();
    if ((event.key === "Enter" || event.key === " ") && !music.started && !event.target.closest("#mute-toggle, #music-toggle")) {
      startMusic();
    }
    if (event.key === "ArrowRight" && currentScene < scenes.length) {
      goToScene(currentScene + 1);
    }
    if (event.key === "ArrowLeft" && currentScene > 1) {
      goToScene(currentScene - 1);
    }
  });

  /* ============================================================
     BOOT
  ============================================================ */
  function boot() {
    sizeFireworksCanvas();
    makeStars($("#stars-1"), window.innerWidth < 640 ? 70 : 120);
    makeStars($("#lake-stars"), window.innerWidth < 640 ? 55 : 95);
    makeStars($("#letter-stars"), 70);
    makeParticles($("#particles-1"), 28, ["#ffd978", "#f7b7d2", "#c9a7f5", "#9fd8ff", "#fff3c4"]);
    makeParticles($("#particles-3"), 24, ["#ffe6a3", "#f7b7d2", "#fff3c4", "#d9b8ff"]);
    makeFallingPetals($("#letter-petals"), 18);
    buildLanterns();
    buildScene1City();
    buildRiversideCity();

    // Scene 1 is active in the markup; initialise progress and skip state.
    updateProgress();
    updateSkipButton();
    updateMusicUI();
    fireworksFrame = requestAnimationFrame(drawFireworks);
  }

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      sizeFireworksCanvas();
      if (currentScene === 2) {
        buildBouquetPetals();
        buildRiversideCity();
      }
      // Rebuild lantern density only when crossing the mobile breakpoint.
      if (currentScene === 5) buildLanterns();
    }, 180);
  });

  // Pause the audio engine when the tab is hidden to avoid background noise.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && music.playing) pauseMusic();
  });

  boot();
})();