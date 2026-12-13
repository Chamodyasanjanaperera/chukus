/* ==========================================================================
   For Chukus — Forever and a Day
   Interactive Gate, Scrollytelling Engine, Atmosphere Canvas & Soundtrack
   ========================================================================== */

(() => {
  const body = document.body;
  const gate = document.getElementById('gate');
  const gateCanvas = document.getElementById('gateCanvas');
  const gateProgressFill = document.getElementById('gateProgressFill');
  const gateHint = document.getElementById('gateHint');
  const beginBtn = document.getElementById('beginBtn');

  const audio = document.getElementById('soundtrack');
  const audioPill = document.getElementById('audioPill');
  const audioToggle = document.getElementById('audioToggle');
  const audioLabel = document.getElementById('audioLabel');
  const watchFilmBtn = document.getElementById('watchFilmBtn');
  const watchFilmIcon = document.getElementById('watchFilmIcon');
  const watchFilmLabel = document.getElementById('watchFilmLabel');
  const filmProgressFill = document.getElementById('filmProgressFill');
  const cursorAura = document.getElementById('cursorAura');
  const chapterRail = document.getElementById('chapterRail');

  const promiseBtn = document.getElementById('promiseBtn');
  const promiseBtnText = document.getElementById('promiseBtnText');
  const replayTop = document.getElementById('replayTop');
  const cosmicReplayTop = document.getElementById('cosmicReplayTop');
  const portalBackPill = document.getElementById('portalBackPill');
  const portalWarpOverlay = document.getElementById('portalWarpOverlay');
  const heartDiveCutscene = document.getElementById('heartDiveCutscene');
  const heartDiveStage = document.getElementById('heartDiveStage');
  const heartApertureRim = document.getElementById('heartApertureRim');
  const heartBeatAura = document.getElementById('heartBeatAura');

  const secretUniverse = document.getElementById('secretUniverse');
  const fixedCosmos = document.getElementById('fixedCosmos');
  const fixedCosmosRealms = document.getElementById('fixedCosmosRealms');
  const fixedCosmosVignette = document.getElementById('fixedCosmosVignette');
  const earthEntryGlow = document.getElementById('earthEntryGlow');
  const earthDescentTrack = document.getElementById('earthDescentTrack');
  const earthArrivalSubtitle = document.getElementById('earthArrivalSubtitle');
  const cosmicVoyage = document.getElementById('cosmicVoyage');
  const cosmosStage3D = document.getElementById('cosmosStage3D');
  const cosmosCanvas = document.getElementById('cosmosCanvas');
  const cosmosWhisper = document.getElementById('cosmosWhisper');
  const cosmosHud = document.getElementById('cosmosHud');
  const cosmicRealm1 = document.getElementById('cosmicRealm1');
  const cosmicRealm2 = document.getElementById('cosmicRealm2');
  const cosmicRealm3 = document.getElementById('cosmicRealm3');
  const cosmicRealm4 = document.getElementById('cosmicRealm4');
  const cosmosMemories = Array.from(document.querySelectorAll('.cosmos-memory'));

  const lanternBtn = document.getElementById('lanternBtn');
  const lanternBtnText = document.getElementById('lanternBtnText');
  const chitCards = Array.from(document.querySelectorAll('.chit-card'));
  const chitModal = document.getElementById('chitModal');
  const chitModalBackdrop = document.getElementById('chitModalBackdrop');
  const chitModalClose = document.getElementById('chitModalClose');
  const chitModalImg = document.getElementById('chitModalImg');
  const chitModalTitle = document.getElementById('chitModalTitle');
  const chitModalNote = document.getElementById('chitModalNote');
  const chitPrev = document.getElementById('chitPrev');
  const chitNext = document.getElementById('chitNext');

  let storyStarted = false;
  let audioPlaying = false;
  let fadeInterval = null;

  /* ========================================================================
     1. SOFT WEB AUDIO CHIME (subtle harmonic sparkle on key interactions)
     ======================================================================== */
  let audioCtx = null;

  function playSoftChime(notes = [523.25, 659.25, 783.99, 1046.5]) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.11);

        gain.gain.setValueAtTime(0.0001, now + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.045, now + i * 0.11 + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 2.2);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 2.3);
      });
    } catch (_) {
      // Ignore if audio context is unavailable
    }
  }

  function playWarmHeartbeat() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      // Two gentle lub-dub heartbeat pulses
      [0, 0.24, 0.85, 1.09].forEach((offset, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        const peakFreq = idx % 2 === 0 ? 78 : 66;
        osc.frequency.setValueAtTime(peakFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(38, now + offset + 0.18);

        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(idx % 2 === 0 ? 0.14 : 0.1, now + offset + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.24);
      });
    } catch (_) {
      // Ignore if audio context is unavailable
    }
  }

  /* ========================================================================
     2. SOUNDTRACK PLAYER (with smooth fade-in / fade-out)
     ======================================================================== */
  function fadeAudioTo(targetVol, durationMs = 2200, onDone) {
    if (fadeInterval) clearInterval(fadeInterval);
    const steps = 30;
    const stepTime = durationMs / steps;
    const startVol = audio.volume;
    const delta = (targetVol - startVol) / steps;
    let count = 0;

    fadeInterval = setInterval(() => {
      count++;
      const next = Math.max(0, Math.min(1, startVol + delta * count));
      audio.volume = next;
      if (count >= steps) {
        clearInterval(fadeInterval);
        fadeInterval = null;
        if (onDone) onDone();
      }
    }, stepTime);
  }

  function startSoundtrack() {
    if (!audio) return;
    audio.volume = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          audioPlaying = true;
          updateAudioUI();
          fadeAudioTo(0.75, 2400);
        })
        .catch(() => {
          audioPlaying = false;
          updateAudioUI();
        });
    }
  }

  function updateAudioUI() {
    if (audioPlaying) {
      audioToggle.classList.add('playing');
      audioLabel.textContent = 'Music On';
    } else {
      audioToggle.classList.remove('playing');
      audioLabel.textContent = 'Play Music';
    }
  }

  audioToggle.addEventListener('click', () => {
    if (audioPlaying) {
      fadeAudioTo(0, 600, () => {
        audio.pause();
        audioPlaying = false;
        updateAudioUI();
      });
    } else {
      startSoundtrack();
    }
  });

  /* ========================================================================
     3. INTERACTIVE OPENING GATE (Golden Thread Drawing + Touch to Begin)
     ======================================================================== */
  const gCtx = gateCanvas.getContext('2d');
  let drawing = false;
  let lastPoint = null;
  let traceDistance = 0;
  const TRACE_GOAL = 420; // px of gentle tracing to unlock

  function resizeGateCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    gateCanvas.width = window.innerWidth * dpr;
    gateCanvas.height = window.innerHeight * dpr;
    gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeGateCanvas();
  window.addEventListener('resize', resizeGateCanvas);

  // Subtle fading trail loop on gate canvas
  function animateGateFade() {
    if (storyStarted) return;
    gCtx.fillStyle = 'rgba(8, 10, 16, 0.045)';
    gCtx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    requestAnimationFrame(animateGateFade);
  }
  requestAnimationFrame(animateGateFade);

  function getPointerPos(e) {
    if (e.touches && e.touches[0]) {
      return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    return { x: e.clientX, y: e.clientY };
  }

  function onGateDown(e) {
    if (storyStarted) return;
    drawing = true;
    lastPoint = getPointerPos(e);
  }

  function onGateMove(e) {
    if (!drawing || storyStarted) return;
    const pos = getPointerPos(e);
    if (!lastPoint) {
      lastPoint = pos;
      return;
    }

    const dx = pos.x - lastPoint.x;
    const dy = pos.y - lastPoint.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 1) {
      gCtx.save();
      gCtx.beginPath();
      gCtx.moveTo(lastPoint.x, lastPoint.y);
      gCtx.lineTo(pos.x, pos.y);
      gCtx.strokeStyle = 'rgba(232, 195, 122, 0.85)';
      gCtx.lineWidth = 2.2;
      gCtx.lineCap = 'round';
      gCtx.shadowColor = 'rgba(232, 195, 122, 0.9)';
      gCtx.shadowBlur = 14;
      gCtx.stroke();
      gCtx.restore();

      traceDistance += dist;
      const pct = Math.min(100, (traceDistance / TRACE_GOAL) * 100);
      gateProgressFill.style.width = `${pct}%`;

      if (pct > 35 && pct < 100) {
        gateHint.textContent = 'Keep going — the flower is blooming...';
      }

      if (traceDistance >= TRACE_GOAL) {
        unlockStory();
      }
    }

    lastPoint = pos;
  }

  function onGateUp() {
    drawing = false;
    lastPoint = null;
  }

  gateCanvas.addEventListener('mousedown', onGateDown);
  window.addEventListener('mousemove', onGateMove);
  window.addEventListener('mouseup', onGateUp);

  gateCanvas.addEventListener('touchstart', onGateDown, { passive: true });
  gateCanvas.addEventListener('touchmove', onGateMove, { passive: true });
  gateCanvas.addEventListener('touchend', onGateUp);

  beginBtn.addEventListener('click', unlockStory);

  window.addEventListener('keydown', (e) => {
    if (!storyStarted && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      unlockStory();
    }
  });

  function unlockStory() {
    if (storyStarted) return;
    storyStarted = true;
    gateProgressFill.style.width = '100%';
    gateHint.textContent = 'Welcome, Chukus ♡';

    playSoftChime([523.25, 659.25, 783.99, 1046.5]);
    startSoundtrack();
    spawnPetalBurst(window.innerWidth / 2, window.innerHeight / 2, 26);

    setTimeout(() => {
      gate.classList.add('dismissed');
      body.classList.remove('gate-locked');
      audioPill.classList.add('visible');
      chapterRail.classList.add('visible');
    }, 260);
  }

  /* ========================================================================
     4. AMBIENT ATMOSPHERE CANVAS (Golden Fireflies & Drifting Araliya Petals)
     ======================================================================== */
  const atmCanvas = document.getElementById('atmosphere');
  const ctx = atmCanvas.getContext('2d');
  let W = window.innerWidth;
  let H = window.innerHeight;
  let scrollVelocity = 0;
  let lastScrollY = window.scrollY;

  function resizeAtm() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    atmCanvas.width = W * dpr;
    atmCanvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeAtm();
  window.addEventListener('resize', resizeAtm);

  const motes = [];
  const petals = [];
  const burstParticles = [];
  const floatingLanterns = [];

  const MOTE_COUNT = Math.min(55, Math.floor(W / 24));
  const PETAL_COUNT = Math.min(16, Math.max(8, Math.floor(W / 110)));

  for (let i = 0; i < MOTE_COUNT; i++) {
    motes.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.9 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.12 - Math.random() * 0.25,
      alpha: 0.15 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    });
  }

  for (let i = 0; i < PETAL_COUNT; i++) {
    petals.push({
      x: Math.random() * W,
      y: Math.random() * H,
      size: 6 + Math.random() * 7,
      vx: -0.18 + Math.random() * 0.45,
      vy: 0.22 + Math.random() * 0.35,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.012,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.26,
    });
  }

  function spawnPetalBurst(cx, cy, count = 34) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 4.4;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: 5 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.08,
        life: 1,
        decay: 0.008 + Math.random() * 0.009,
        isPetal: Math.random() > 0.42,
      });
    }
  }

  function drawAraliyaPetal(x, y, size, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;

    const grad = ctx.createRadialGradient(-size * 0.3, 0, 0.5, 0, 0, size * 1.2);
    grad.addColorStop(0, '#f3d27a');
    grad.addColorStop(0.42, '#faf5ea');
    grad.addColorStop(1, 'rgba(250, 245, 234, 0.65)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function spawnLanterns(count = 7) {
    for (let i = 0; i < count; i++) {
      floatingLanterns.push({
        x: W * (0.14 + Math.random() * 0.72),
        y: H + 30 + Math.random() * 140,
        w: 18 + Math.random() * 14,
        h: 24 + Math.random() * 18,
        vy: 0.45 + Math.random() * 0.55,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.01,
        alpha: 0.85 + Math.random() * 0.15,
      });
    }
  }

  function drawLantern(l, t) {
    const flicker = 0.88 + 0.12 * Math.sin(t * 0.008 + l.sway);
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.globalAlpha = l.alpha;

    // Soft golden aura
    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, l.w * 2.4);
    aura.addColorStop(0, `rgba(255, 214, 130, ${0.42 * flicker})`);
    aura.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, l.w * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Glowing paper lantern body
    const bodyGrad = ctx.createLinearGradient(0, -l.h / 2, 0, l.h / 2);
    bodyGrad.addColorStop(0, 'rgba(255, 240, 200, 0.92)');
    bodyGrad.addColorStop(0.65, 'rgba(246, 194, 98, 0.92)');
    bodyGrad.addColorStop(1, 'rgba(220, 132, 48, 0.85)');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-l.w * 0.45, -l.h * 0.5);
    ctx.lineTo(l.w * 0.45, -l.h * 0.5);
    ctx.lineTo(l.w * 0.34, l.h * 0.5);
    ctx.lineTo(-l.w * 0.34, l.h * 0.5);
    ctx.closePath();
    ctx.fill();

    // Warm flame dot at base
    ctx.fillStyle = `rgba(255, 248, 220, ${flicker})`;
    ctx.beginPath();
    ctx.arc(0, l.h * 0.32, l.w * 0.13, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderAtmosphere(t) {
    ctx.clearRect(0, 0, W, H);
    scrollVelocity *= 0.9;

    // Golden light motes
    for (const m of motes) {
      m.x += m.vx + Math.sin(t * 0.0008 + m.phase) * 0.12;
      m.y += m.vy - scrollVelocity * 0.06;

      if (m.y < -10) m.y = H + 10;
      if (m.y > H + 10) m.y = -10;
      if (m.x < -10) m.x = W + 10;
      if (m.x > W + 10) m.x = -10;

      const twinkle = 0.55 + 0.45 * Math.sin(t * 0.002 + m.phase);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(238, 202, 128, ${m.alpha * twinkle})`;
      ctx.fill();
    }

    // Gently drifting white Araliya petals
    for (const p of petals) {
      p.sway += 0.012;
      p.x += p.vx + Math.sin(p.sway) * 0.35;
      p.y += p.vy - scrollVelocity * 0.04;
      p.rot += p.vrot;

      if (p.y > H + 20) {
        p.y = -20;
        p.x = Math.random() * W;
      }
      if (p.x > W + 20) p.x = -20;
      if (p.x < -20) p.x = W + 20;

      drawAraliyaPetal(p.x, p.y, p.size, p.rot, p.alpha);
    }

    // Celebratory burst particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.035;
      b.vx *= 0.985;
      b.rot += b.vrot;
      b.life -= b.decay;

      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      if (b.isPetal) {
        drawAraliyaPetal(b.x, b.y, b.size, b.rot, b.life * 0.9);
      } else {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(242, 208, 134, ${b.life})`;
        ctx.fill();
      }
    }

    // Floating Awara Kale lanterns
    for (let i = floatingLanterns.length - 1; i >= 0; i--) {
      const l = floatingLanterns[i];
      l.sway += l.swaySpeed;
      l.x += Math.sin(l.sway) * 0.42;
      l.y -= l.vy;
      if (l.y < H * 0.16) {
        l.alpha -= 0.006;
      }
      if (l.alpha <= 0 || l.y < -80) {
        floatingLanterns.splice(i, 1);
        continue;
      }
      drawLantern(l, t);
    }

    requestAnimationFrame(renderAtmosphere);
  }
  requestAnimationFrame(renderAtmosphere);

  /* ========================================================================
     5. CINEMATIC TYPOGRAPHY, RACK FOCUS, PINNED STAGES, SMOOTH CAMERA & FILM MODE
     ======================================================================== */

  // Split chapter titles & poetic leads into staggered movie-credit words
  function prepareCinemaTypography() {
    const targets = document.querySelectorAll('.chapter-title, .poetic-lead');
    targets.forEach((el) => {
      let wordIdx = 0;
      function wrapNodes(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          const parts = node.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement('span');
              span.className = 'cine-word';
              span.style.setProperty('--word-delay', `${wordIdx * 75}ms`);
              span.textContent = part;
              wordIdx++;
              frag.appendChild(span);
            }
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
          Array.from(node.childNodes).forEach(wrapNodes);
        }
      }
      Array.from(el.childNodes).forEach(wrapNodes);
    });
  }
  prepareCinemaTypography();

  // Warm Lantern Cursor Aura
  let auraX = window.innerWidth / 2;
  let auraY = window.innerHeight / 2;
  let targetAuraX = auraX;
  let targetAuraY = auraY;

  window.addEventListener(
    'pointermove',
    (e) => {
      targetAuraX = e.clientX;
      targetAuraY = e.clientY;
    },
    { passive: true }
  );

  // Reveal Observer
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  // Smart Lazy-Load & Auto-Play-When-Visible for Living Portrait Videos (zero initial load cost!)
  const liveVideos = document.querySelectorAll('.live-memory-video');
  if (liveVideos.length) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (entry.isIntersecting) {
            if (!vid.src && vid.dataset.src) {
              vid.src = vid.dataset.src;
              vid.load();
            }
            const p = vid.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } else if (!vid.paused) {
            vid.pause();
          }
        });
      },
      { rootMargin: '260px 0px', threshold: 0.05 }
    );
    liveVideos.forEach((v) => videoObserver.observe(v));
  }

  // Background color & dynamic film color-grading wash shifting by section theme
  const themeColors = {
    midnight: { bg: '#080a10', grade: 'rgba(62, 88, 160, 0.16)' },
    dusk: { bg: '#130e10', grade: 'rgba(218, 134, 62, 0.2)' },
    warm: { bg: '#120f0c', grade: 'rgba(214, 152, 92, 0.17)' },
    awarakale: { bg: '#090d17', grade: 'rgba(232, 184, 96, 0.2)' },
    cosmic: { bg: '#040711', grade: 'rgba(88, 138, 245, 0.22)' },
  };

  const themedSections = document.querySelectorAll('[data-theme]');
  const railDots = document.querySelectorAll('.rail-dot');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const theme = entry.target.getAttribute('data-theme');
          if (theme && themeColors[theme]) {
            document.documentElement.style.setProperty('--bg-current', themeColors[theme].bg);
            document.documentElement.style.setProperty('--grade-color', themeColors[theme].grade);
          }
          const id = entry.target.getAttribute('id');
          if (id) {
            railDots.forEach((dot) => {
              dot.classList.toggle('active', dot.dataset.target === id);
            });
          }
        }
      });
    },
    { threshold: 0.28 }
  );
  themedSections.forEach((sec) => sectionObserver.observe(sec));

  // Pinned "Movie Subtitle" Stages, Story Filaments, Optical Lens Depth & Top Film Progress Bar
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  const storyFilaments = Array.from(document.querySelectorAll('.story-filament'));
  const opticalSceneBlocks = Array.from(
    document.querySelectorAll('#story .scene:not(.scene-epilogue) .scene-inner')
  );
  const pinnedStages = Array.from(document.querySelectorAll('.pinned-stage')).map((stage) => ({
    el: stage,
    bgImg: stage.querySelector('.pinned-bg img'),
    beats: Array.from(stage.querySelectorAll('.subtitle-beat')),
  }));

  function updateScrollChoreography() {
    const vh = window.innerHeight;
    const scrollTop = window.scrollY;
    const docMax = Math.max(1, document.documentElement.scrollHeight - vh);

    // 1. Top golden film progress bar
    if (filmProgressFill) {
      const pct = Math.max(0, Math.min(100, (scrollTop / docMax) * 100));
      filmProgressFill.style.width = `${pct.toFixed(2)}%`;
    }

    // 2. Subtle GPU parallax on editorial cards
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax || '0');
      const rect = el.getBoundingClientRect();
      if (rect.bottom > -140 && rect.top < vh + 140) {
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const shift = centerOffset * speed;
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      }
    });

    // 2B. Scroll-drawn Golden Fate Threads connecting chapters
    storyFilaments.forEach((fil) => {
      const r = fil.getBoundingClientRect();
      if (r.bottom > -40 && r.top < vh) {
        const fillPct = Math.max(0, Math.min(100, ((vh * 0.82 - r.top) / (vh * 0.42)) * 100));
        fil.style.setProperty('--filament-fill', `${fillPct.toFixed(1)}%`);
      }
    });

    // 2C. 35mm Anamorphic Lens Exit Softening (scenes gently dim into shadow as they pass the top lens edge instead of scrolling off rigidly)
    if (!prefersReducedMotion && !secretUnlocked) {
      opticalSceneBlocks.forEach((blk) => {
        const r = blk.getBoundingClientRect();
        if (r.bottom < vh * 0.26 && r.bottom > -80) {
          const exitP = Math.max(0.22, Math.min(1, r.bottom / (vh * 0.26)));
          blk.style.opacity = exitP.toFixed(3);
        } else if (blk.style.opacity && blk.style.opacity !== '1') {
          blk.style.opacity = '1';
        }
      });
    }

    // 3. Pinned Cinema Subtitle Stages (scroll-scrubbed crossfades + Ken Burns zoom)
    pinnedStages.forEach(({ el, bgImg, beats }) => {
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - vh);
      if (rect.bottom < -vh || rect.top > vh * 1.5) return;

      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));

      if (bgImg) {
        const scale = 1.01 + progress * 0.11;
        bgImg.style.transform = `scale(${scale.toFixed(4)})`;
      }

      if (beats.length) {
        const idx = Math.min(beats.length - 1, Math.floor(progress * beats.length));
        beats.forEach((b, i) => {
          b.classList.toggle('is-active', i === idx);
        });
      }
    });

    // 4. Hidden Finale Act I: Multi-Realm Galaxy Crossfade + Poetic Whispers + 3D Z-Axis Memory Voyage
    if (secretUnlocked && fixedCosmos) {
      fixedCosmos.style.opacity = '1';
    }

    if (secretUnlocked && cosmicVoyage && cosmosMemories.length) {
      const rect = cosmicVoyage.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - vh);

      // Compute continuous voyage progress (clamped 0..1 so Realm 3 stays locked smoothly behind Act III Sanctuary!)
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      cosmosWarpProgress = p;

      // Compute Earth Descent Progress IMMEDIATELY as earthDescentTrack enters the bottom of the viewport (er.top < vh) — ZERO dead scroll gap!
      let earthP = 0;
      if (earthDescentTrack) {
        const er = earthDescentTrack.getBoundingClientRect();
        const totalSpan = Math.max(1, er.height);
        earthP = Math.max(0, Math.min(1, (vh - er.top) / totalSpan));
      }

      if (cosmicRealm1 && cosmicRealm2 && cosmicRealm3 && cosmicRealm4) {
        // Realm 1: Swirling Spiral Galaxies -> Realm 2: Starlit Araliya Ocean -> Realm 3: Golden Stardust River & Blue Earth -> Realm 4: Zoom INTO Earth to reveal Us on the Araliya Cliff!
        const r1 = p < 0.28 ? 0.88 : Math.max(0, 0.88 * (1 - (p - 0.28) / 0.16));
        let r2 = 0;
        if (p > 0.24 && p <= 0.42) {
          r2 = 0.88 * ((p - 0.24) / 0.18);
        } else if (p > 0.42 && p <= 0.65) {
          r2 = 0.88;
        } else if (p > 0.65 && p < 0.81) {
          r2 = 0.88 * (1 - (p - 0.65) / 0.16);
        }

        const baseR3 = p < 0.63 ? 0 : Math.min(0.92, 0.92 * ((p - 0.63) / 0.18));

        // Exponential camera dive straight into the glowing blue Earth (51% 34%) during earthP (0 -> 0.62)!
        const diveT = Math.max(0, Math.min(1, earthP / 0.62));
        const earthZoomScale = (1 + Math.max(0, p - 0.63) * 0.14) * (1 + Math.pow(diveT, 2.25) * 9.5);
        const r3FadeOut = earthP < 0.28 ? 1 : Math.max(0, 1 - (earthP - 0.28) / 0.34);
        const finalR3 = baseR3 * r3FadeOut;

        // Realm 4 (us-galaxy-world.jpg) emerges seamlessly out of Earth's golden dawn clouds inside the SAME fixed viewport (ZERO seams!)
        const landT = earthP < 0.24 ? 0 : Math.min(1, (earthP - 0.24) / 0.38);
        const cliffScale = 1.14 - landT * 0.14;

        cosmicRealm1.style.opacity = r1.toFixed(3);
        const galScale = 1.01 + p * 0.18;
        const galRot = p * 5.5;
        cosmicRealm1.style.transform = `scale(${galScale.toFixed(4)}) rotate(${galRot.toFixed(2)}deg)`;

        cosmicRealm2.style.opacity = r2.toFixed(3);
        cosmicRealm2.style.transform = `scale(${(1 + Math.max(0, p - 0.24) * 0.15).toFixed(4)})`;

        cosmicRealm3.style.opacity = finalR3.toFixed(3);
        cosmicRealm3.style.transform = `scale(${earthZoomScale.toFixed(4)})`;

        cosmicRealm4.style.opacity = (landT * 0.98).toFixed(3);
        cosmicRealm4.style.transform = `scale(${cliffScale.toFixed(4)})`;

        // Golden sunrise atmospheric cloud entry flare right as camera passes through Earth's horizon
        if (earthEntryGlow) {
          let flare = 0;
          if (earthP > 0.14 && earthP <= 0.4) {
            flare = (earthP - 0.14) / 0.26;
          } else if (earthP > 0.4 && earthP < 0.68) {
            flare = 1 - (earthP - 0.4) / 0.28;
          }
          earthEntryGlow.style.opacity = (Math.max(0, Math.min(1, flare)) * 0.78).toFixed(3);
        }

        // Gently quiet down the space-warp canvas once landed on Earth so the cliffside painting glows crystal-clear
        if (cosmosCanvas) {
          const canvasAlpha = 1 - landT * 0.82;
          cosmosCanvas.style.opacity = canvasAlpha.toFixed(3);
        }
        if (fixedCosmosVignette) {
          fixedCosmosVignette.style.opacity = (1 - landT * 0.45).toFixed(3);
        }

        // Subtitle on Earth ("You are my whole world...") blooms once landed (earthP 0.56..0.92), then yields gracefully as the Queen Letter rises onto the right side of the painting!
        if (earthArrivalSubtitle && earthDescentTrack) {
          const er = earthDescentTrack.getBoundingClientRect();
          let subAlpha = 0;
          if (earthP > 0.52 && earthP <= 0.74) {
            subAlpha = (earthP - 0.52) / 0.22;
          } else if (earthP > 0.74) {
            // Fade out cleanly as Act III letter scrolls onto the image
            const exitT = er.bottom < vh ? Math.max(0, (er.bottom - vh * 0.55) / (vh * 0.45)) : 1;
            subAlpha = exitT;
          }
          subAlpha = Math.max(0, Math.min(1, subAlpha));
          earthArrivalSubtitle.style.opacity = subAlpha.toFixed(3);
          earthArrivalSubtitle.style.filter = subAlpha < 0.96 ? `blur(${((1 - subAlpha) * 7).toFixed(1)}px)` : 'none';
          earthArrivalSubtitle.style.transform = `translateY(${((1 - subAlpha) * 14).toFixed(1)}px)`;
        }
      }

      if (rect.bottom > -vh && rect.top < vh * 1.5) {
        // Cinematic Voiceover Whispers woven into the voyage
        if (cosmosWhisper) {
          let whisperHTML = '';
          if (p > 0.008 && p < 0.065) {
            whisperHTML = 'In every quiet corner of my heart… <em>there is only you.</em>';
          } else if (p > 0.44 && p < 0.5) {
            whisperHTML = 'Every smile, every playful glance —<br /><em>my whole universe is made of them.</em>';
          } else if (p > 0.775 && p < 0.835) {
            whisperHTML = 'And every single star led me home… <em>to us.</em>';
          }

          if (whisperHTML) {
            if (cosmosWhisper.dataset.current !== whisperHTML) {
              cosmosWhisper.innerHTML = whisperHTML;
              cosmosWhisper.dataset.current = whisperHTML;
            }
            cosmosWhisper.classList.add('visible');
          } else {
            cosmosWhisper.classList.remove('visible');
          }
        }

        // Dynamic HUD whisper
        if (cosmosHud) {
          const hudFade = p > 0.96 ? Math.max(0, 1 - (p - 0.96) / 0.04) : 1;
          cosmosHud.style.opacity = hudFade.toFixed(2);
          cosmosHud.innerHTML =
            p < 0.78
              ? '<span>Every star &amp; galaxy in my heart is you · Scroll deeper</span>'
              : '<span>And every star of you led straight to us ♥</span>';
        }

        const total = cosmosMemories.length;
        const isMobile = window.innerWidth < 860;
        // Pack cards right up to 0.985 so Earth zoom begins IMMEDIATELY as the 22nd couple photo dissolves!
        const usableEnd = 0.985;
        const usableStart = 0.04;
        const span = (usableEnd - usableStart) / total;

        cosmosMemories.forEach((card, i) => {
          const centerP = usableStart + (i + 0.5) * span;
          const halfWindow = span * 1.38;
          const rel = (p - centerP) / halfWindow; // -1 (deep galaxy) -> 0 (sharp focus) -> +1 (dissolve past)

          if (rel < -1.12 || rel > 1.02) {
            card.style.opacity = '0';
            card.style.filter = 'blur(0px)';
            card.style.transform = 'translate3d(-50%, -50%, -1200px)';
            return;
          }

          const rawX = parseFloat(card.dataset.x || '0');
          const rawY = parseFloat(card.dataset.y || '0');
          const offsetX = isMobile ? rawX * 0.28 : rawX;
          const offsetY = isMobile ? rawY * 0.42 : rawY;

          // Cap forward Z at +165px so cards NEVER clip the top or bottom of the viewport!
          const z = rel < 0 ? rel * 1050 : rel * 165;
          const tiltY = isMobile || rawX === 0 ? 0 : (rawX < 0 ? 8 : -8) * (1 - Math.min(1, Math.abs(rel) * 0.5));

          let alpha = 1;
          let blurPx = 0;
          if (rel < -0.32) {
            const tIn = (-rel - 0.32) / 0.76;
            alpha = Math.max(0, 1 - tIn);
            blurPx = tIn * 7;
          } else if (rel > 0.36) {
            const tOut = (rel - 0.36) / 0.62;
            alpha = Math.max(0, 1 - tOut);
            blurPx = tOut * 8;
          }

          card.style.opacity = alpha.toFixed(3);
          card.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
          card.style.transform = `translate3d(calc(-50% + ${offsetX}vw), calc(-50% + ${offsetY}vh), ${z.toFixed(1)}px) rotateY(${tiltY.toFixed(2)}deg)`;
        });
      }
    }
  }

  // Weightless Inertial Smooth-Scroll Camera + "Watch Film" Auto-Play Engine
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  let smoothScrollTarget = window.scrollY;
  let smoothScrollCurrent = window.scrollY;
  let isSmoothAnimating = false;
  let watchFilmActive = false;
  let currentFilmSpeed = 1.0;
  let secretUnlocked = false;
  let cosmosWarpProgress = 0;
  let heartBreachWarpBoost = 0;

  /* ========================================================================
     5B. 3D WARP STARFIELD, GOLDEN STARDUST RIVER & SHOOTING STARS CANVAS
     ======================================================================== */
  const cCtx = cosmosCanvas ? cosmosCanvas.getContext('2d') : null;
  const warpStars = [];
  const riverParticles = [];
  const shootingStars = [];

  function initCosmosCanvas() {
    if (!cosmosCanvas || !cCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cosmosCanvas.width = window.innerWidth * dpr;
    cosmosCanvas.height = window.innerHeight * dpr;
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!warpStars.length) {
      for (let i = 0; i < 190; i++) {
        const rand = Math.random();
        warpStars.push({
          x: (Math.random() - 0.5) * 2600,
          y: (Math.random() - 0.5) * 1700,
          z: Math.random() * 1200 + 40,
          size: 0.65 + Math.random() * 1.85,
          tint: rand > 0.7 ? 'gold' : rand > 0.42 ? 'blue' : 'violet',
        });
      }
      // Flowing Golden Stardust River particles streaming along a winding cosmic ribbon
      for (let i = 0; i < 95; i++) {
        riverParticles.push({
          t: Math.random(),
          speed: 0.0009 + Math.random() * 0.0016,
          spread: (Math.random() - 0.5) * 2,
          size: 0.9 + Math.random() * 2.3,
          twinkle: Math.random() * Math.PI * 2,
        });
      }
    }
  }
  initCosmosCanvas();
  window.addEventListener('resize', initCosmosCanvas);

  let lastWarpProgress = 0;
  function renderCosmosCanvas(t) {
    if (secretUnlocked && cosmosCanvas && cCtx && fixedCosmos) {
      const cosmosVisible = parseFloat(fixedCosmos.style.opacity || '0') > 0.04;
      if (cosmosVisible) {
        const cw = window.innerWidth;
        const ch = window.innerHeight;
        cCtx.clearRect(0, 0, cw, ch);

        const deltaWarp = (cosmosWarpProgress - lastWarpProgress) * 3800;
        lastWarpProgress = cosmosWarpProgress;
        heartBreachWarpBoost *= 0.955;
        const baseDrift = 0.85 + heartBreachWarpBoost + Math.max(-22, Math.min(34, deltaWarp));
        const streakLen = Math.min(24, Math.abs(baseDrift) * 0.55);

        // 1. 3D Warp Starfield (gold, sapphire-blue & soft-violet nebula stars with hyperspace streaks)
        for (const s of warpStars) {
          s.z -= baseDrift;
          if (s.z <= 22) s.z += 1200;
          if (s.z > 1240) s.z -= 1200;

          const k = 430 / s.z;
          const sx = cw / 2 + s.x * k;
          const sy = ch * 0.46 + s.y * k;
          if (sx < -30 || sx > cw + 30 || sy < -30 || sy > ch + 30) continue;

          const alpha = Math.min(0.96, (1 - s.z / 1240) * 1.18);
          const r = s.size * Math.min(2.4, k * 0.88);
          const rgb =
            s.tint === 'gold'
              ? '246, 208, 132'
              : s.tint === 'blue'
              ? '185, 220, 255'
              : '220, 188, 255';

          if (streakLen > 2.2) {
            const kPrev = 430 / Math.min(1260, s.z + streakLen * 3.2);
            const px = cw / 2 + s.x * kPrev;
            const py = ch * 0.46 + s.y * kPrev;
            cCtx.beginPath();
            cCtx.moveTo(px, py);
            cCtx.lineTo(sx, sy);
            cCtx.strokeStyle = `rgba(${rgb}, ${(alpha * 0.55).toFixed(3)})`;
            cCtx.lineWidth = Math.max(0.8, r * 0.75);
            cCtx.stroke();
          }

          cCtx.beginPath();
          cCtx.arc(sx, sy, r, 0, Math.PI * 2);
          cCtx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          cCtx.fill();
        }

        // 2. Flowing Golden Stardust River winding across the lower cosmic ocean toward the horizon
        for (const rp of riverParticles) {
          rp.t += rp.speed + Math.max(0, deltaWarp) * 0.00012;
          if (rp.t > 1) rp.t -= 1;

          // Perspective depth: rp.t = 0 (foreground bottom) -> 1 (horizon center)
          const depth = 1 - rp.t;
          const py = ch * (0.5 + depth * 0.52);
          const curveCenter = cw * 0.5 + Math.sin(depth * 4.4 + t * 0.0004) * (cw * 0.22 * depth);
          const ribbonWidth = (16 + cw * 0.16 * depth) * rp.spread;
          const px = curveCenter + ribbonWidth;

          const shimmer = 0.45 + 0.55 * Math.sin(t * 0.003 + rp.twinkle);
          const pAlpha = Math.sin(rp.t * Math.PI) * 0.72 * shimmer;
          const pRadius = rp.size * (0.45 + depth * 1.15);

          cCtx.beginPath();
          cCtx.arc(px, py, pRadius, 0, Math.PI * 2);
          cCtx.fillStyle = `rgba(248, 208, 122, ${pAlpha.toFixed(3)})`;
          cCtx.fill();
        }

        // 3. Occasional Celestial Shooting Stars across the upper galaxy sky
        if (shootingStars.length < 2 && Math.random() < 0.014) {
          const fromLeft = Math.random() > 0.5;
          shootingStars.push({
            x: fromLeft ? cw * (0.08 + Math.random() * 0.35) : cw * (0.55 + Math.random() * 0.38),
            y: ch * (0.06 + Math.random() * 0.28),
            vx: (fromLeft ? 1 : -1) * (5.5 + Math.random() * 4.5),
            vy: 1.8 + Math.random() * 2.4,
            life: 1,
          });
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const st = shootingStars[i];
          st.x += st.vx;
          st.y += st.vy;
          st.life -= 0.022;
          if (st.life <= 0) {
            shootingStars.splice(i, 1);
            continue;
          }
          const tailX = st.x - st.vx * 8.5;
          const tailY = st.y - st.vy * 8.5;
          const grad = cCtx.createLinearGradient(st.x, st.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 244, 214, ${st.life.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(160, 205, 255, 0)');
          cCtx.beginPath();
          cCtx.moveTo(st.x, st.y);
          cCtx.lineTo(tailX, tailY);
          cCtx.strokeStyle = grad;
          cCtx.lineWidth = 1.7;
          cCtx.stroke();
        }
      }
    }
    requestAnimationFrame(renderCosmosCanvas);
  }
  requestAnimationFrame(renderCosmosCanvas);

  let filmAutoPausedAtEpilogue = false;
  let isWarping = false;

  function setWatchFilmState(active) {
    watchFilmActive = active;
    if (active) filmAutoPausedAtEpilogue = false;
    body.classList.toggle('cinema-mode', active);
    if (watchFilmBtn) watchFilmBtn.classList.toggle('active', active);
    if (watchFilmIcon) watchFilmIcon.textContent = active ? '❚❚' : '▸';
    if (watchFilmLabel) watchFilmLabel.textContent = active ? 'Pause Film' : 'Watch Film';

    if (active) {
      smoothScrollCurrent = window.scrollY;
      smoothScrollTarget = window.scrollY;
      if (!audioPlaying) startSoundtrack();
    }
  }

  if (watchFilmBtn) {
    watchFilmBtn.addEventListener('click', () => {
      filmAutoPausedAtEpilogue = false;
      setWatchFilmState(!watchFilmActive);
    });
  }

  // Smooth anchor scrolling for Chapter Rail dots
  railDots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      const targetId = dot.dataset.target;
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        e.preventDefault();
        if (watchFilmActive) setWatchFilmState(false);
        const destY = targetEl.getBoundingClientRect().top + window.scrollY;
        smoothScrollTarget = destY;
        if (!hasFinePointer || prefersReducedMotion) {
          window.scrollTo({ top: destY, behavior: 'smooth' });
        } else {
          isSmoothAnimating = true;
        }
      }
    });
  });

  // Desktop inertial wheel glide
  if (hasFinePointer && !prefersReducedMotion) {
    window.addEventListener(
      'wheel',
      (e) => {
        if (!storyStarted) return;
        if (chitModal && chitModal.classList.contains('open')) return;
        if (e.ctrlKey) return; // allow browser pinch-zoom

        e.preventDefault();
        if (watchFilmActive) setWatchFilmState(false);

        if (!isSmoothAnimating) {
          smoothScrollCurrent = window.scrollY;
          smoothScrollTarget = window.scrollY;
        }

        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
        smoothScrollTarget = Math.max(0, Math.min(maxScroll, smoothScrollTarget + delta * 0.92));
        isSmoothAnimating = true;
      },
      { passive: false }
    );
  }

  // Pause Watch Film mode if user touches screen (except interactive control/portal buttons) or presses navigation keys
  window.addEventListener(
    'touchstart',
    (e) => {
      if (e.target && e.target.closest && e.target.closest('.promise-btn, .film-btn, .audio-btn, .portal-back-pill')) {
        return;
      }
      if (watchFilmActive) {
        filmAutoPausedAtEpilogue = false;
        setWatchFilmState(false);
      }
    },
    { passive: true }
  );

  window.addEventListener('keydown', (e) => {
    if (
      watchFilmActive &&
      ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End'].includes(e.code)
    ) {
      setWatchFilmState(false);
    }
  });

  // Master 60fps Cinema Loop (Smooth Camera + Watch Film Auto-Glide + Cursor Aura)
  function runCinemaLoop() {
    // 1. Update cursor lantern glow + subtle 3D space camera sway
    if (cursorAura) {
      auraX += (targetAuraX - auraX) * 0.1;
      auraY += (targetAuraY - auraY) * 0.1;
      cursorAura.style.transform = `translate3d(${auraX.toFixed(1)}px, ${auraY.toFixed(1)}px, 0)`;

      if (secretUnlocked && hasFinePointer) {
        const normX = (auraX / Math.max(1, W) - 0.5) * 2; // -1..1
        const normY = (auraY / Math.max(1, H) - 0.5) * 2; // -1..1
        if (fixedCosmosRealms) {
          fixedCosmosRealms.style.transform = `translate3d(${(-normX * 14).toFixed(1)}px, ${(-normY * 10).toFixed(1)}px, 0)`;
        }
        if (cosmosStage3D) {
          cosmosStage3D.style.transform = `translate3d(${(normX * 10).toFixed(1)}px, ${(normY * 7).toFixed(1)}px, 0)`;
        }
      }
    }

    // 2. Watch Film auto-glide with smart scene-aware cinema pacing (holds seamlessly during heart-portal flight)
    if (watchFilmActive && !isWarping && storyStarted && (!chitModal || !chitModal.classList.contains('open'))) {
      const vh = window.innerHeight;
      let targetSpeed = 1.0; // default calm reading pace (~60px/sec)

      // Slightly smoother subtitle pacing inside 3-beat pinned stages
      for (const st of pinnedStages) {
        const r = st.el.getBoundingClientRect();
        if (r.top <= 0 && r.bottom >= vh) {
          targetSpeed = 1.2;
          break;
        }
      }

      // Relaxed dreamy glide across Cosmic Ocean & smooth camera dive into Earth
      if (secretUnlocked) {
        if (cosmicVoyage) {
          const cr = cosmicVoyage.getBoundingClientRect();
          if (cr.top <= 0 && cr.bottom >= vh * 0.85) {
            targetSpeed = 1.85;
          }
        }
        if (earthDescentTrack) {
          const er = earthDescentTrack.getBoundingClientRect();
          if (er.top <= 0 && er.bottom >= vh * 0.85) {
            targetSpeed = 1.5;
          }
        }
      }

      // Smoothly ease camera speed so transitions never feel abrupt
      currentFilmSpeed += (targetSpeed - currentFilmSpeed) * 0.045;

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      smoothScrollCurrent += currentFilmSpeed;
      smoothScrollTarget = smoothScrollCurrent;

      if (smoothScrollCurrent >= maxScroll - 2) {
        window.scrollTo(0, maxScroll);
        if (!secretUnlocked) filmAutoPausedAtEpilogue = true;
        setWatchFilmState(false);
      } else {
        window.scrollTo(0, smoothScrollCurrent);
      }
    } else if (isSmoothAnimating) {
      // 3. Inertial wheel camera damping
      const diff = smoothScrollTarget - smoothScrollCurrent;
      if (Math.abs(diff) < 0.45) {
        smoothScrollCurrent = smoothScrollTarget;
        window.scrollTo(0, smoothScrollCurrent);
        isSmoothAnimating = false;
      } else {
        smoothScrollCurrent += diff * 0.088;
        window.scrollTo(0, smoothScrollCurrent);
      }
    } else {
      // Keep synced with native scrollbar drag / touch scroll
      smoothScrollCurrent = window.scrollY;
      smoothScrollTarget = window.scrollY;
    }

    requestAnimationFrame(runCinemaLoop);
  }
  requestAnimationFrame(runCinemaLoop);

  window.addEventListener(
    'scroll',
    () => {
      const curr = window.scrollY;
      scrollVelocity = Math.max(-35, Math.min(35, curr - lastScrollY));
      lastScrollY = curr;
      updateScrollChoreography();
    },
    { passive: true }
  );
  updateScrollChoreography();

  /* ========================================================================
     6. AWARA KALE FLOATING LANTERNS & INTERACTIVE CHITS LIGHTBOX
     ======================================================================== */
  if (lanternBtn) {
    let lanternCount = 0;
    lanternBtn.addEventListener('click', () => {
      lanternCount++;
      playSoftChime([440, 554.37, 659.25, 880]);
      spawnLanterns(8);
      lanternBtnText.textContent =
        lanternCount === 1
          ? 'Lantern released — send another ✦'
          : `Released ${lanternCount} wishes into the night ✦`;
    });
  }

  let activeChitIndex = 0;

  function openChitModal(idx) {
    if (!chitCards.length || !chitModal) return;
    if (watchFilmActive) setWatchFilmState(false);
    activeChitIndex = (idx + chitCards.length) % chitCards.length;
    const card = chitCards[activeChitIndex];
    chitModalImg.src = card.dataset.src || '';
    chitModalImg.alt = card.dataset.title || 'Handwritten note';
    chitModalTitle.textContent = card.dataset.title || '';
    chitModalNote.textContent = card.dataset.note || '';
    chitModal.classList.add('open');
    chitModal.setAttribute('aria-hidden', 'false');
    playSoftChime([659.25, 783.99]);
  }

  function closeChitModal() {
    if (!chitModal) return;
    chitModal.classList.remove('open');
    chitModal.setAttribute('aria-hidden', 'true');
  }

  chitCards.forEach((card, idx) => {
    card.addEventListener('click', () => openChitModal(idx));
  });

  if (chitModalBackdrop) chitModalBackdrop.addEventListener('click', closeChitModal);
  if (chitModalClose) chitModalClose.addEventListener('click', closeChitModal);
  if (chitPrev) chitPrev.addEventListener('click', () => openChitModal(activeChitIndex - 1));
  if (chitNext) chitNext.addEventListener('click', () => openChitModal(activeChitIndex + 1));

  window.addEventListener('keydown', (e) => {
    if (!chitModal || !chitModal.classList.contains('open')) return;
    if (e.key === 'Escape') closeChitModal();
    if (e.key === 'ArrowLeft') openChitModal(activeChitIndex - 1);
    if (e.key === 'ArrowRight') openChitModal(activeChitIndex + 1);
  });

  /* ========================================================================
     7. EPILOGUE — PHYSICAL PASS-THROUGH HEART PORTAL INTO THE UNIVERSE
        (Opens a real starry aperture INSIDE his chest & flies camera THROUGH it!)
     ======================================================================== */

  function computeHeartScreenPos() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const imgAspect = 16 / 9;
    const viewAspect = vw / Math.max(1, vh);
    let renderW, renderH, offsetX, offsetY;
    if (viewAspect > imgAspect) {
      renderW = vw;
      renderH = vw / imgAspect;
      offsetX = 0;
      offsetY = (vh - renderH) / 2;
    } else {
      renderH = vh;
      renderW = vh * imgAspect;
      offsetX = (vw - renderW) / 2;
      offsetY = 0;
    }
    const hx = offsetX + renderW * 0.455;
    const hy = offsetY + renderH * 0.85;
    if (heartDiveCutscene) {
      heartDiveCutscene.style.setProperty('--heart-x', `${hx.toFixed(1)}px`);
      heartDiveCutscene.style.setProperty('--heart-y', `${hy.toFixed(1)}px`);
    }
    // Distance from his heart to the farthest screen corner so the aperture clears 100% of the monitor
    const maxCornerDist = Math.max(
      Math.hypot(hx, hy),
      Math.hypot(vw - hx, hy),
      Math.hypot(hx, vh - hy),
      Math.hypot(vw - hx, vh - hy)
    );
    return { hx, hy, maxCornerDist };
  }

  function setHeartAperture(innerPx, featherPx) {
    if (!heartDiveCutscene) return;
    heartDiveCutscene.style.setProperty('--hole-inner', `${innerPx.toFixed(1)}px`);
    heartDiveCutscene.style.setProperty('--hole-outer', `${(innerPx + featherPx).toFixed(1)}px`);
    if (heartApertureRim) {
      if (innerPx > 1) {
        const fadeOut = innerPx > 650 ? Math.max(0, 1 - (innerPx - 650) / 380) : 1;
        heartApertureRim.style.opacity = (0.95 * fadeOut).toFixed(3);
      } else {
        heartApertureRim.style.opacity = '0';
      }
    }
  }

  function enterPortalWorld(originX, originY) {
    if (isWarping || secretUnlocked) return;
    isWarping = true;
    // Keep Watch Film seamlessly active across the heart-portal flight (or resume if it just reached the Epilogue)
    if (filmAutoPausedAtEpilogue && !watchFilmActive) {
      setWatchFilmState(true);
    }

    spawnPetalBurst(originX, originY, 32);
    playSoftChime([523.25, 659.25, 783.99]);

    if (!heartDiveCutscene) return;
    const { maxCornerDist } = computeHeartDiveAndReset();

    function computeHeartDiveAndReset() {
      const geom = computeHeartScreenPos();
      heartDiveCutscene.classList.remove('pulsing', 'caption-on');
      setHeartAperture(0, 0);
      if (heartBeatAura) heartBeatAura.style.opacity = '';
      if (heartDiveStage) {
        heartDiveStage.style.transform = 'scale(1)';
      }
      return geom;
    }

    // Step 1 (0ms -> 800ms): Smooth velvet dissolve onto the widescreen Awara Kale couple portrait
    body.classList.add('is-dissolving');
    heartDiveCutscene.classList.add('visible', 'caption-on');

    // Step 2 (820ms): Mount the live 3D Universe RIGHT BEHIND his chest + pulse two heartbeats!
    setTimeout(() => {
      secretUnlocked = true;
      isSmoothAnimating = false;
      body.classList.add('in-secret-world');
      body.classList.remove('is-dissolving');
      if (secretUniverse) secretUniverse.setAttribute('aria-hidden', 'false');
      if (fixedCosmos) {
        fixedCosmos.style.opacity = '1';
        fixedCosmos.style.transform = 'scale(0.84)';
      }

      window.scrollTo(0, 0);
      smoothScrollCurrent = 0;
      smoothScrollTarget = 0;

      if (secretUniverse) {
        secretUniverse.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
      }
      if (cosmicVoyage) sectionObserver.observe(cosmicVoyage);
      if (earthDescentTrack) sectionObserver.observe(earthDescentTrack);
      const sanctuary = document.getElementById('cosmicSanctuary');
      if (sanctuary) sectionObserver.observe(sanctuary);

      document.documentElement.style.setProperty('--bg-current', '#040711');
      document.documentElement.style.setProperty('--grade-color', 'rgba(88, 138, 245, 0.22)');
      updateScrollChoreography();

      heartDiveCutscene.classList.add('pulsing');
      playWarmHeartbeat();
    }, 820);

    // Step 3 (1680ms — on the 2nd heartbeat): His heart gently opens into a glowing starry window (you see the real moving galaxy shining INSIDE his chest!)
    setTimeout(() => {
      const peekStart = performance.now();
      const peekDur = 620;
      function animateHeartPeek(now) {
        const t = Math.min(1, (now - peekStart) / peekDur);
        const ease = 1 - Math.pow(1 - t, 3);
        setHeartAperture(ease * 34, 24 + ease * 32);
        if (t < 1) requestAnimationFrame(animateHeartPeek);
      }
      requestAnimationFrame(animateHeartPeek);
    }, 1680);

    // Step 4 (2360ms -> 4360ms): 60fps Physical Pass-Through Flight STRAIGHT THROUGH the open starry aperture in his chest into the live 3D Universe!
    setTimeout(() => {
      heartDiveCutscene.classList.remove('caption-on');
      if (heartBeatAura) heartBeatAura.style.opacity = '0';
      playSoftChime([659.25, 783.99, 987.77, 1318.51]);
      heartBreachWarpBoost = 28; // 3D stars rush out through his open heart past the camera!

      const diveStart = performance.now();
      const diveDur = 2000;

      function animatePassThrough(now) {
        const rawT = Math.min(1, (now - diveStart) / diveDur);
        // Smooth exponential cinema dolly acceleration (slow start -> exhilarating pass-through!)
        const easeInOut =
          rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
        const expT = Math.pow(rawT, 2.35);

        // Portrait zooms forward around his heart while the starry window in his chest expands past all 4 edges of the screen!
        const stageScale = 1 + expT * 12.5;
        const holeInner = 34 + expT * (maxCornerDist * 1.28);
        const holeFeather = 56 + expT * 220;

        if (heartDiveStage) {
          heartDiveStage.style.transform = `scale(${stageScale.toFixed(3)})`;
        }
        setHeartAperture(holeInner, holeFeather);

        // Universe behind his heart smoothly expands from 0.84 -> 1.0 in coupled 3D parallax!
        if (fixedCosmos) {
          const cosmosScale = 0.84 + easeInOut * 0.16;
          fixedCosmos.style.transform = cosmosScale >= 0.999 ? '' : `scale(${cosmosScale.toFixed(4)})`;
        }

        if (rawT < 1) {
          requestAnimationFrame(animatePassThrough);
        } else {
          // Camera is now 100% inside the universe — hide overlay instantly (already 100% masked clear) BEFORE resetting aperture so the portrait never pops back!
          heartDiveCutscene.style.transition = 'none';
          heartDiveCutscene.classList.remove('visible', 'pulsing');
          void heartDiveCutscene.offsetWidth;
          setHeartAperture(0, 0);
          if (heartDiveStage) heartDiveStage.style.transform = 'scale(1)';
          if (fixedCosmos) fixedCosmos.style.transform = '';
          requestAnimationFrame(() => {
            heartDiveCutscene.style.transition = '';
          });
          isWarping = false;
        }
      }
      requestAnimationFrame(animatePassThrough);
    }, 2360);
  }

  function exitPortalWorld(scrollToTopOfStory = false) {
    if (isWarping || !secretUnlocked) return;
    isWarping = true;
    if (watchFilmActive) setWatchFilmState(false);

    playSoftChime([783.99, 659.25, 523.25]);
    body.classList.add('is-dissolving');

    if (portalWarpOverlay) {
      portalWarpOverlay.classList.remove('fading-out');
      void portalWarpOverlay.offsetWidth;
      portalWarpOverlay.classList.add('fading-in');
    }

    setTimeout(() => {
      secretUnlocked = false;
      isSmoothAnimating = false;
      body.classList.remove('in-secret-world');
      body.classList.remove('is-dissolving');
      if (secretUniverse) secretUniverse.setAttribute('aria-hidden', 'true');
      if (fixedCosmos) fixedCosmos.style.opacity = '0';

      const epilogueEl = document.getElementById('epilogue');
      const targetY =
        scrollToTopOfStory || !epilogueEl
          ? 0
          : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

      window.scrollTo(0, targetY);
      smoothScrollCurrent = targetY;
      smoothScrollTarget = targetY;
      document.documentElement.style.setProperty('--bg-current', '#080a10');
      updateScrollChoreography();

      if (portalWarpOverlay) {
        portalWarpOverlay.classList.remove('fading-in');
        portalWarpOverlay.classList.add('fading-out');
      }
    }, 1020);

    setTimeout(() => {
      if (portalWarpOverlay) {
        portalWarpOverlay.classList.remove('fading-out');
      }
      isWarping = false;
    }, 2350);
  }

  promiseBtn.addEventListener('click', () => {
    const rect = promiseBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    promiseBtn.classList.add('bloomed');
    promiseBtnText.textContent = 'Enter Our Forever World ✦';
    enterPortalWorld(cx, cy);
  });

  function scrollBackToTop() {
    if (watchFilmActive) setWatchFilmState(false);
    smoothScrollTarget = 0;
    if (!hasFinePointer || prefersReducedMotion) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      isSmoothAnimating = true;
    }
  }

  replayTop.addEventListener('click', scrollBackToTop);
  if (portalBackPill) portalBackPill.addEventListener('click', () => exitPortalWorld(false));
  if (cosmicReplayTop) cosmicReplayTop.addEventListener('click', () => exitPortalWorld(true));
})();
