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
  const postscript = document.getElementById('postscript');
  const replayTop = document.getElementById('replayTop');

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

  // Background color & dynamic film color-grading wash shifting by section theme
  const themeColors = {
    midnight: { bg: '#080a10', grade: 'rgba(62, 88, 160, 0.16)' },
    dusk: { bg: '#130e10', grade: 'rgba(218, 134, 62, 0.2)' },
    warm: { bg: '#120f0c', grade: 'rgba(214, 152, 92, 0.17)' },
    awarakale: { bg: '#090d17', grade: 'rgba(232, 184, 96, 0.2)' },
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

  // Pinned "Movie Subtitle" Stages & GPU Parallax & Top Film Progress Bar
  const parallaxEls = document.querySelectorAll('[data-parallax]');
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
  }

  // Weightless Inertial Smooth-Scroll Camera + "Watch Film" Auto-Play Engine
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  let smoothScrollTarget = window.scrollY;
  let smoothScrollCurrent = window.scrollY;
  let isSmoothAnimating = false;
  let watchFilmActive = false;

  function setWatchFilmState(active) {
    watchFilmActive = active;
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

  // Pause Watch Film mode if user touches screen or presses navigation keys
  window.addEventListener(
    'touchstart',
    () => {
      if (watchFilmActive) setWatchFilmState(false);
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
    // 1. Update cursor lantern glow
    if (cursorAura) {
      auraX += (targetAuraX - auraX) * 0.1;
      auraY += (targetAuraY - auraY) * 0.1;
      cursorAura.style.transform = `translate3d(${auraX.toFixed(1)}px, ${auraY.toFixed(1)}px, 0)`;
    }

    // 2. Watch Film auto-glide
    if (watchFilmActive && storyStarted && (!chitModal || !chitModal.classList.contains('open'))) {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      smoothScrollCurrent += 0.95; // calm ~57px/sec film reading pace
      smoothScrollTarget = smoothScrollCurrent;

      if (smoothScrollCurrent >= maxScroll - 2) {
        window.scrollTo(0, maxScroll);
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
     7. EPILOGUE — FOREVER & A DAY INTERACTIVE PROMISE
     ======================================================================== */
  promiseBtn.addEventListener('click', (e) => {
    const rect = promiseBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    promiseBtn.classList.add('bloomed');
    promiseBtnText.textContent = 'Forever & a day, Chukus';
    postscript.classList.add('open');

    playSoftChime([523.25, 659.25, 783.99, 987.77, 1046.5]);
    spawnPetalBurst(cx, cy, 48);
    setTimeout(() => spawnPetalBurst(W * 0.3, H * 0.45, 22), 260);
    setTimeout(() => spawnPetalBurst(W * 0.7, H * 0.45, 22), 460);
  });

  replayTop.addEventListener('click', () => {
    if (watchFilmActive) setWatchFilmState(false);
    smoothScrollTarget = 0;
    if (!hasFinePointer || prefersReducedMotion) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      isSmoothAnimating = true;
    }
  });
})();
