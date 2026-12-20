(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     Gallery Data (100% local relative assets)
     ========================================================================== */
  const GALLERY_ITEMS = [
    {
      type: 'video',
      src: './assets/video1.mp4#t=0.1',
      playbackSrc: './assets/video1.mp4',
      caption: 'You deserve a kind world',
    },
    {
      type: 'image',
      src: './assets/little-ireneo.jpg',
      playbackSrc: './assets/little-ireneo.jpg',
      caption:
        "To little Ireneo, look how far you've come! Amping always!. The world still has so many beautiful things waiting for you.",
    },
    {
      type: 'video',
      src: './assets/video2.mp4#t=0.1',
      playbackSrc: './assets/video2.mp4',
      caption: "don't hide your pain, Ren.",
    },
    {
      type: 'video',
      src: './assets/video3.mp4#t=0.1',
      playbackSrc: './assets/video3.mp4',
      caption: 'you\u2019ll be okay, just pray and pray',
    },
    {
      type: 'video',
      src: './assets/video4.mp4#t=0.1',
      playbackSrc: './assets/video4.mp4',
      caption: 'Sending virtual hugs to you!',
    },
  ];

  /* ==========================================================================
     1. Full-Viewport HTML5 Canvas Night Sky
        Stars, constellations, falling snow, shooting stars, fireworks, sparkles
     ========================================================================== */
  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let stars = [];
  let snowflakes = [];
  let constellations = [];
  let shootingStars = [];
  let rockets = [];
  let particles = [];
  let lastFrameTime = performance.now();
  let shootingTimer = 0;

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedSky();
  }

  function seedSky() {
    const starCount = Math.min(180, Math.max(75, Math.floor((viewW * viewH) / 10500)));
    stars = [];
    for (let i = 0; i < starCount; i++) {
      const warm = Math.random() < 0.35;
      stars.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH * 0.92,
        r: Math.random() * 1.45 + 0.35,
        alpha: Math.random() * 0.65 + 0.25,
        twinkleSpeed: Math.random() * 1.8 + 0.6,
        phase: Math.random() * Math.PI * 2,
        color: warm ? '#f7dfa5' : '#eef2ff',
      });
    }

    // Two subtle winter constellations
    constellations = [
      [
        { x: 0.11, y: 0.16 },
        { x: 0.16, y: 0.12 },
        { x: 0.21, y: 0.18 },
        { x: 0.27, y: 0.14 },
        { x: 0.24, y: 0.25 },
      ],
      [
        { x: 0.72, y: 0.19 },
        { x: 0.78, y: 0.14 },
        { x: 0.85, y: 0.17 },
        { x: 0.82, y: 0.26 },
        { x: 0.75, y: 0.27 },
      ],
    ];

    const snowCount = prefersReducedMotion
      ? 24
      : Math.min(82, Math.max(36, Math.floor(viewW / 18)));
    snowflakes = [];
    for (let i = 0; i < snowCount; i++) {
      snowflakes.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        r: Math.random() * 2.1 + 0.8,
        vy: Math.random() * 24 + 14,
        drift: Math.random() * 16 + 8,
        phase: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.5 + 0.22,
      });
    }
  }

  function spawnShootingStar(customX, customY) {
    if (!ctx) return;
    const startX = typeof customX === 'number' ? customX : Math.random() * viewW * 0.65;
    const startY = typeof customY === 'number' ? customY : Math.random() * viewH * 0.28 + 20;
    const angle = (Math.random() * 0.2 + 0.28) * Math.PI * 0.45 + 0.24;
    const speed = 560 + Math.random() * 220;
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 0.9 + Math.random() * 0.45,
      len: 120 + Math.random() * 70,
    });
  }

  const FIREWORK_PALETTES = [
    ['#fff8e1', '#f4dca5', '#e2c07d', '#c9933b'],
    ['#fff2f4', '#f3a1ad', '#e2c07d', '#b82c46'],
    ['#fffdf5', '#f6e4bc', '#d4e2ff', '#e2c07d'],
  ];

  function explodeFirework(x, y, palette) {
    const colors =
      palette || FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const count = 48 + Math.floor(Math.random() * 24);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 55 + Math.random() * 165;
      particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 2.1 + 1.2,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.75,
        color: colors[i % colors.length],
        gravity: 88,
        drag: 0.965,
        crackle: i % 6 === 0,
      });
    }
    // Inner glowing ring
    for (let i = 0; i < 16; i++) {
      const angle = (Math.PI * 2 * i) / 16;
      const speed = 35 + Math.random() * 45;
      particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.8,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.3,
        color: '#fffdf5',
        gravity: 40,
        drag: 0.95,
        crackle: false,
      });
    }
  }

  function launchFirework(targetX, targetY) {
    const x = typeof targetX === 'number' ? targetX : viewW * (0.18 + Math.random() * 0.64);
    const y = typeof targetY === 'number' ? targetY : viewH * (0.14 + Math.random() * 0.32);
    const startX = x + (Math.random() - 0.5) * 90;
    const startY = viewH + 10;
    const duration = 0.68 + Math.random() * 0.25;
    rockets.push({
      x: startX,
      y: startY,
      startX,
      startY,
      targetX: x,
      targetY: y,
      t: 0,
      duration,
      palette: FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)],
      trail: [],
    });
  }

  function launchFireworksSalvo() {
    const bursts = 6;
    for (let i = 0; i < bursts; i++) {
      window.setTimeout(() => {
        const x = viewW * (0.15 + (i % 3) * 0.34 + (Math.random() - 0.5) * 0.14);
        const y = viewH * (0.15 + Math.random() * 0.3);
        launchFirework(x, y);
      }, i * 260);
    }
  }

  function spawnSparkleHeartBurst(x, y, includeHearts = true) {
    const colors = ['#fff8e6', '#f4dca5', '#e2c07d', '#e07a8f'];
    const count = 20;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 42 + Math.random() * 98;
      const isHeart = includeHearts && i % 5 === 0;
      particles.push({
        kind: isHeart ? 'heart' : 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 22,
        size: isHeart ? 6.5 : Math.random() * 2 + 1.3,
        life: 0,
        maxLife: 0.72 + Math.random() * 0.48,
        color: isHeart ? '#f29aaa' : colors[i % colors.length],
        gravity: isHeart ? 32 : 58,
        drag: 0.96,
        crackle: false,
      });
    }
  }

  function drawHeart(x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.55;
    ctx.moveTo(0, s * 0.8);
    ctx.bezierCurveTo(-s * 1.6, -s * 0.4, -s * 0.9, -s * 1.8, 0, -s * 0.7);
    ctx.bezierCurveTo(s * 0.9, -s * 1.8, s * 1.6, -s * 0.4, 0, s * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderSky(now) {
    if (!ctx) return;
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    const tSec = now * 0.001;

    ctx.clearRect(0, 0, viewW, viewH);

    // Constellations
    ctx.save();
    ctx.lineWidth = 0.75;
    for (const group of constellations) {
      ctx.beginPath();
      group.forEach((pt, idx) => {
        const px = pt.x * viewW;
        const py = pt.y * viewH;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = 'rgba(226, 192, 125, 0.16)';
      ctx.stroke();

      group.forEach((pt) => {
        const px = pt.x * viewW;
        const py = pt.y * viewH;
        ctx.fillStyle = 'rgba(244, 220, 165, 0.75)';
        ctx.beginPath();
        ctx.arc(px, py, 1.9, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();

    // Twinkling stars
    for (const s of stars) {
      const twinkle = prefersReducedMotion
        ? 1
        : 0.55 + 0.45 * Math.sin(tSec * s.twinkleSpeed + s.phase);
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Gentle falling snow
    for (const f of snowflakes) {
      if (!prefersReducedMotion) {
        f.y += f.vy * dt;
        f.x += Math.sin(tSec * 0.8 + f.phase) * f.drift * dt;
        if (f.y > viewH + 10) {
          f.y = -10;
          f.x = Math.random() * viewW;
        }
        if (f.x < -10) f.x = viewW + 10;
        if (f.x > viewW + 10) f.x = -10;
      }
      ctx.globalAlpha = f.opacity;
      ctx.fillStyle = '#fbf6ec';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Periodic gentle shooting star
    if (!prefersReducedMotion) {
      shootingTimer += dt;
      if (shootingTimer > 9.5) {
        shootingTimer = 0;
        spawnShootingStar();
      }
    }

    // Update & draw shooting stars
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.life += dt;
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      const p = st.life / st.maxLife;
      if (p >= 1) {
        shootingStars.splice(i, 1);
        continue;
      }
      const alpha = Math.sin(p * Math.PI);
      const norm = Math.hypot(st.vx, st.vy) || 1;
      const tailX = st.x - (st.vx / norm) * st.len;
      const tailY = st.y - (st.vy / norm) * st.len;

      const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 249, 232, ${alpha})`);
      grad.addColorStop(0.35, `rgba(244, 220, 165, ${alpha * 0.65})`);
      grad.addColorStop(1, 'rgba(226, 192, 125, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 253, 245, ${alpha})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Update & draw firework rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt;
      const progress = Math.min(1, r.t / r.duration);
      const eased = 1 - Math.pow(1 - progress, 2.3);
      r.x = r.startX + (r.targetX - r.startX) * eased;
      r.y = r.startY + (r.targetY - r.startY) * eased;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();

      ctx.save();
      ctx.beginPath();
      r.trail.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.strokeStyle = 'rgba(244, 220, 165, 0.72)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      if (progress >= 1) {
        explodeFirework(r.targetX, r.targetY, r.palette);
        rockets.splice(i, 1);
      }
    }

    // Update & draw sparks and heart particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      const ratio = p.life / p.maxLife;
      if (ratio >= 1) {
        particles.splice(i, 1);
        continue;
      }
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const alpha = Math.max(0, 1 - ratio * ratio);
      if (p.kind === 'heart') {
        drawHeart(p.x, p.y, p.size, p.color, alpha);
      } else {
        const flicker = p.crackle && ratio > 0.65 ? (Math.random() > 0.45 ? 1 : 0.25) : 1;
        ctx.globalAlpha = alpha * flicker;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - ratio * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(renderSky);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  requestAnimationFrame(renderSky);

  /* Click anywhere in the midnight sky (non-interactive areas) to launch firework */
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (
      target.closest(
        'button, a, input, video, label, .parchment-card, .lightbox-dialog, .note-dialog, .music-player, .polaroid-card, .gift-panel, .site-header'
      )
    ) {
      return;
    }
    launchFirework(event.clientX, event.clientY);
    spawnSparkleHeartBurst(event.clientX, event.clientY, true);
  });

  /* ==========================================================================
     2. Background Music Controller (Look After You – The Fray)
     ========================================================================== */
  const audio = document.getElementById('bg-music');
  const musicPlayerEl = document.getElementById('music-player');
  const playerToggleBtn = document.getElementById('player-toggle');
  const playerVolumeInput = document.getElementById('player-volume');
  const heroMusicBtn = document.getElementById('hero-music-btn');
  const heroMusicLabel = document.getElementById('hero-music-label');

  let userPausedMusic = false;
  let resumeAfterLightbox = false;

  if (audio) {
    audio.loop = true;
    audio.volume = 1;
  }

  function syncMusicUI(isPlaying) {
    if (musicPlayerEl) {
      musicPlayerEl.classList.toggle('is-playing', isPlaying);
    }
    if (playerToggleBtn) {
      playerToggleBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
      playerToggleBtn.setAttribute(
        'aria-label',
        isPlaying ? 'Pause Look After You' : 'Play Look After You'
      );
    }
    if (heroMusicLabel) {
      heroMusicLabel.textContent = isPlaying ? 'Pause Look After You' : 'Play Look After You';
    }
  }

  async function tryPlayMusic(fromUserGesture = false) {
    if (!audio) return false;
    if (fromUserGesture) userPausedMusic = false;
    if (userPausedMusic && !fromUserGesture) return false;
    try {
      await audio.play();
      syncMusicUI(!audio.paused);
      return !audio.paused;
    } catch {
      syncMusicUI(false);
      return false;
    }
  }

  function pauseMusic(byUser = true) {
    if (!audio) return;
    if (byUser) userPausedMusic = true;
    audio.pause();
    syncMusicUI(false);
  }

  function toggleMusic() {
    if (!audio) return;
    if (audio.paused) {
      tryPlayMusic(true);
    } else {
      pauseMusic(true);
    }
  }

  if (audio) {
    audio.addEventListener('play', () => syncMusicUI(true));
    audio.addEventListener('pause', () => syncMusicUI(false));
    audio.addEventListener('ended', () => syncMusicUI(false));
    // Attempt autoplay honestly on load
    tryPlayMusic(false);
  }

  // First user interaction unlocks audio cleanly if browser blocked autoplay
  function handleFirstGesture(event) {
    if (event.target instanceof Element && event.target.closest('#player-toggle, #hero-music-btn')) {
      return;
    }
    if (audio && audio.paused && !userPausedMusic) {
      tryPlayMusic(false);
    }
    document.removeEventListener('pointerdown', handleFirstGesture);
    document.removeEventListener('keydown', handleFirstGesture);
  }
  document.addEventListener('pointerdown', handleFirstGesture, { passive: true });
  document.addEventListener('keydown', handleFirstGesture);

  if (playerToggleBtn) {
    playerToggleBtn.addEventListener('click', toggleMusic);
  }
  if (heroMusicBtn) {
    heroMusicBtn.addEventListener('click', toggleMusic);
  }
  if (playerVolumeInput && audio) {
    playerVolumeInput.addEventListener('input', () => {
      audio.volume = Number(playerVolumeInput.value);
    });
  }

  /* ==========================================================================
     3. Header Scroll State, Active Section Link & Mobile Menu
     ========================================================================== */
  const siteHeader = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  function updateHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 36);
  }
  updateHeaderScroll();
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      mobileNav.hidden = expanded;
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // Reveal animations on scroll
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    // Active nav highlight
    const sectionIds = ['ireneo', 'gallery', 'surprises', 'new-year-2027'];
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { threshold: 0.35 }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ==========================================================================
     4. Typewriter Engine (Christmas Letter & New Year 2027 Letter)
        Full letter remains immediately accessible; Show Full Letter reveals all
     ========================================================================== */
  function createTypewriter(containerId, showFullBtnId, replayBtnId) {
    const container = document.getElementById(containerId);
    const showFullBtn = document.getElementById(showFullBtnId);
    const replayBtn = document.getElementById(replayBtnId);
    if (!container) return { start() {}, finish() {} };

    const originalParagraphs = Array.from(container.querySelectorAll('p')).map((p) => p.textContent);
    let timerId = null;
    let running = false;

    function clearTimer() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    function finish() {
      clearTimer();
      running = false;
      container.classList.remove('is-typing');
      container.innerHTML = '';
      originalParagraphs.forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        container.appendChild(p);
      });
    }

    function start() {
      if (prefersReducedMotion) {
        finish();
        return;
      }
      clearTimer();
      running = true;
      container.classList.add('is-typing');
      container.innerHTML = '';

      const cursor = document.createElement('span');
      cursor.className = 'letter-cursor';
      cursor.setAttribute('aria-hidden', 'true');

      const pEls = originalParagraphs.map(() => {
        const p = document.createElement('p');
        container.appendChild(p);
        return p;
      });

      let pIndex = 0;
      let charIndex = 0;
      const charsPerTick = 3;

      pEls[0].appendChild(cursor);

      timerId = window.setInterval(() => {
        if (!running) {
          clearTimer();
          return;
        }
        const currentText = originalParagraphs[pIndex];
        charIndex = Math.min(currentText.length, charIndex + charsPerTick);
        pEls[pIndex].textContent = currentText.slice(0, charIndex);
        pEls[pIndex].appendChild(cursor);

        if (charIndex >= currentText.length) {
          pIndex += 1;
          charIndex = 0;
          if (pIndex >= originalParagraphs.length) {
            finish();
          }
        }
      }, 22);
    }

    if (showFullBtn) {
      showFullBtn.addEventListener('click', finish);
    }
    if (replayBtn) {
      replayBtn.addEventListener('click', start);
    }

    return { start, finish };
  }

  const christmasTypewriter = createTypewriter(
    'christmas-letter-body',
    'christmas-show-full',
    'christmas-replay'
  );
  const newYearTypewriter = createTypewriter(
    'newyear-letter-body',
    'newyear-show-full',
    'newyear-replay'
  );

  // Trigger New Year typewriter gently once when scrolled into view
  let newYearStarted = false;
  const newYearSection = document.getElementById('new-year-2027');
  if (newYearSection && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const nyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !newYearStarted) {
            newYearStarted = true;
            newYearTypewriter.start();
            nyObserver.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    nyObserver.observe(newYearSection);
  }

  /* ==========================================================================
     5. Hero Primary Button & 3D Christmas Envelope Interaction
     ========================================================================== */
  const heroReadBtn = document.getElementById('hero-read-btn');
  const envelopeSection = document.getElementById('ireneo');
  const envelopeWrapper = document.getElementById('envelope-wrapper');
  const waxSealBtn = document.getElementById('wax-seal-btn');
  const envelopeHint = document.getElementById('envelope-hint');
  const envelopeReplayBtn = document.getElementById('envelope-replay-btn');
  const christmasLetterSection = document.getElementById('christmas-letter');

  let envelopeScrollTimer = null;

  if (heroReadBtn && envelopeSection) {
    heroReadBtn.addEventListener('click', () => {
      tryPlayMusic(true);
      envelopeSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  if (waxSealBtn && envelopeWrapper) {
    waxSealBtn.addEventListener('click', () => {
      if (envelopeWrapper.getAttribute('data-state') === 'open') return;
      const rect = waxSealBtn.getBoundingClientRect();
      spawnSparkleHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, true);
      envelopeWrapper.setAttribute('data-state', 'open');
      if (envelopeHint) {
        envelopeHint.textContent = 'Opening your Christmas letter...';
      }
      tryPlayMusic(true);

      if (envelopeScrollTimer !== null) window.clearTimeout(envelopeScrollTimer);
      envelopeScrollTimer = window.setTimeout(() => {
        if (christmasLetterSection) {
          christmasLetterSection.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
        christmasTypewriter.start();
      }, 1150);
    });
  }

  if (envelopeReplayBtn && envelopeWrapper) {
    envelopeReplayBtn.addEventListener('click', () => {
      if (envelopeScrollTimer !== null) window.clearTimeout(envelopeScrollTimer);
      envelopeWrapper.setAttribute('data-state', 'closed');
      if (envelopeHint) {
        envelopeHint.textContent = 'Click the wax seal to open your letter';
      }
      if (envelopeSection) {
        envelopeSection.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    });
  }

  /* ==========================================================================
     6. Polaroid Scrapbook Gallery & Lightbox Viewer
     ========================================================================== */
  const galleryCards = Array.from(document.querySelectorAll('.polaroid-card'));
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxVideo = document.getElementById('lightbox-video');
  const lightboxImage = document.getElementById('lightbox-image');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxStage = document.getElementById('lightbox-stage');

  let activeGalleryIndex = 0;
  let lastTriggerEl = null;

  function renderLightboxItem(index) {
    const normalized = (index + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    activeGalleryIndex = normalized;
    const item = GALLERY_ITEMS[normalized];
    if (!item || !lightboxVideo || !lightboxImage || !lightboxCaption) return;

    lightboxCaption.textContent = item.caption;

    if (item.type === 'video') {
      lightboxImage.hidden = true;
      lightboxImage.removeAttribute('src');
      lightboxVideo.hidden = false;
      lightboxVideo.src = item.playbackSrc;
      lightboxVideo.currentTime = 0;
      lightboxVideo.play().catch(() => {});
    } else {
      lightboxVideo.pause();
      lightboxVideo.hidden = true;
      lightboxVideo.removeAttribute('src');
      lightboxImage.hidden = false;
      lightboxImage.src = item.playbackSrc;
      lightboxImage.alt = item.caption;
    }
  }

  function openLightbox(index, triggerEl) {
    if (!lightboxModal) return;
    lastTriggerEl = triggerEl || null;
    if (audio && !audio.paused) {
      resumeAfterLightbox = true;
      pauseMusic(false);
    } else {
      resumeAfterLightbox = false;
    }
    lightboxModal.hidden = false;
    document.body.style.overflow = 'hidden';
    renderLightboxItem(index);
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightboxModal || lightboxModal.hidden) return;
    if (lightboxVideo) {
      lightboxVideo.pause();
      lightboxVideo.removeAttribute('src');
      lightboxVideo.load();
    }
    lightboxModal.hidden = true;
    document.body.style.overflow = '';
    if (resumeAfterLightbox && !userPausedMusic) {
      resumeAfterLightbox = false;
      tryPlayMusic(false);
    }
    if (lastTriggerEl) lastTriggerEl.focus();
  }

  galleryCards.forEach((card) => {
    card.addEventListener('click', () => {
      const idx = Number(card.getAttribute('data-gallery-index') || 0);
      openLightbox(idx, card);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => renderLightboxItem(activeGalleryIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => renderLightboxItem(activeGalleryIndex + 1));
  }
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (event) => {
      if (event.target === lightboxModal) closeLightbox();
    });
  }

  // Mobile swipe navigation inside lightbox
  if (lightboxStage) {
    let touchStartX = 0;
    lightboxStage.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    lightboxStage.addEventListener(
      'touchend',
      (e) => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 48) {
          renderLightboxItem(diff < 0 ? activeGalleryIndex + 1 : activeGalleryIndex - 1);
        }
      },
      { passive: true }
    );
  }

  /* ==========================================================================
     7. Little Christmas Surprises (6 Ornaments + Velvet Gift Box + 3 Stars)
     ========================================================================== */
  const discovered = new Set();
  const surpriseCountEl = document.getElementById('surprise-count');
  const noteModal = document.getElementById('note-modal');
  const noteModalClose = document.getElementById('note-modal-close');
  const noteModalOk = document.getElementById('note-modal-ok');
  const noteModalHeading = document.getElementById('note-modal-heading');
  const noteModalMessage = document.getElementById('note-modal-message');
  const giftBoxBtn = document.getElementById('gift-box-btn');
  const giftClosedHint = document.getElementById('gift-closed-hint');
  const giftMessageEl = document.getElementById('gift-message');

  let lastNoteTrigger = null;

  function markDiscovered(id, el) {
    if (!id) return;
    discovered.add(id);
    if (el) el.classList.add('is-discovered');
    if (surpriseCountEl) {
      surpriseCountEl.textContent = String(discovered.size);
    }
  }

  function openNoteModal(label, message, triggerEl) {
    if (!noteModal || !noteModalHeading || !noteModalMessage) return;
    lastNoteTrigger = triggerEl || null;
    const cleanLabel = (label || '').trim();
    if (cleanLabel.length > 0) {
      noteModalHeading.textContent = cleanLabel;
      noteModalHeading.hidden = false;
    } else {
      noteModalHeading.textContent = '';
      noteModalHeading.hidden = true;
    }
    noteModalMessage.textContent = message;
    noteModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (noteModalOk) noteModalOk.focus();
  }

  function closeNoteModal() {
    if (!noteModal || noteModal.hidden) return;
    noteModal.hidden = true;
    document.body.style.overflow = '';
    if (lastNoteTrigger) lastNoteTrigger.focus();
  }

  document.querySelectorAll('.ornament, .star-note-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-surprise-id') || '';
      const label = btn.getAttribute('data-label') || '';
      const message = btn.getAttribute('data-message') || '';
      const rect = btn.getBoundingClientRect();
      spawnSparkleHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, true);
      markDiscovered(id, btn);
      openNoteModal(label, message, btn);
    });
  });

  if (noteModalClose) noteModalClose.addEventListener('click', closeNoteModal);
  if (noteModalOk) noteModalOk.addEventListener('click', closeNoteModal);
  if (noteModal) {
    noteModal.addEventListener('click', (event) => {
      if (event.target === noteModal) closeNoteModal();
    });
  }

  if (giftBoxBtn && giftMessageEl) {
    giftBoxBtn.addEventListener('click', () => {
      const isOpen = giftBoxBtn.classList.contains('is-open');
      if (!isOpen) {
        giftBoxBtn.classList.add('is-open');
        giftBoxBtn.setAttribute('aria-expanded', 'true');
        giftMessageEl.hidden = false;
        if (giftClosedHint) giftClosedHint.hidden = true;
        const rect = giftBoxBtn.getBoundingClientRect();
        spawnSparkleHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 3, true);
        markDiscovered('gift-box', giftBoxBtn);
      } else {
        giftBoxBtn.classList.remove('is-open');
        giftBoxBtn.setAttribute('aria-expanded', 'false');
        giftMessageEl.hidden = true;
        if (giftClosedHint) giftClosedHint.hidden = false;
      }
    });
  }

  // Global keyboard shortcuts for open modals / mobile drawer
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightboxModal && !lightboxModal.hidden) closeLightbox();
      else if (noteModal && !noteModal.hidden) closeNoteModal();
      else if (menuToggle && mobileNav && !mobileNav.hidden) {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      }
    } else if (lightboxModal && !lightboxModal.hidden) {
      if (event.key === 'ArrowLeft') renderLightboxItem(activeGalleryIndex - 1);
      if (event.key === 'ArrowRight') renderLightboxItem(activeGalleryIndex + 1);
    }
  });

  /* ==========================================================================
     8. Grand Finale Parallax, Fireworks, Shooting Star & Export Keepsake
     ========================================================================== */
  const finaleCelestial = document.getElementById('finale-celestial');
  const finaleSection = document.getElementById('finale');
  const launchFireworksBtn = document.getElementById('launch-fireworks-btn');
  const shootingStarBtn = document.getElementById('shooting-star-btn');
  const exportKeepsakeBtn = document.getElementById('export-keepsake-btn');

  if (finaleSection && finaleCelestial && !prefersReducedMotion) {
    finaleSection.addEventListener('pointermove', (e) => {
      const rect = finaleSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      finaleCelestial.style.transform = `translate(${nx * 18}px, ${ny * 14}px)`;
    });
    finaleSection.addEventListener('pointerleave', () => {
      finaleCelestial.style.transform = 'translate(0px, 0px)';
    });
  }

  if (launchFireworksBtn) {
    launchFireworksBtn.addEventListener('click', () => {
      launchFireworksSalvo();
    });
  }

  if (shootingStarBtn) {
    shootingStarBtn.addEventListener('click', () => {
      spawnShootingStar(viewW * 0.12, viewH * 0.16);
      window.setTimeout(() => spawnShootingStar(viewW * 0.28, viewH * 0.08), 320);
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  if (exportKeepsakeBtn) {
    exportKeepsakeBtn.addEventListener('click', () => {
      const christmasText = christmasTypewriter
        .getParagraphs()
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('\n  ');
      const giftText = document.getElementById('gift-message')?.innerHTML || '';
      const newYearText = newYearTypewriter
        .getParagraphs()
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('\n  ');
      const keepsakeHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Christmas & New Year 2027 Keepsake — For Ireneo Troyo</title>
<style>
  body { margin: 0; padding: 48px 20px; background: #050a15; color: #2b211a; font-family: Georgia, serif; line-height: 1.75; }
  main { max-width: 740px; margin: 0 auto; background: #f8f1e3; padding: 48px 42px; border-radius: 12px; border: 2px solid #e2c07d; }
  h1, h2 { color: #7e1c2e; }
  .date { text-transform: uppercase; letter-spacing: 0.14em; font-size: 0.8rem; color: #6c5a4a; }
  hr { border: none; border-top: 1px solid #d7be8f; margin: 36px 0; }
  .sig { font-style: italic; font-size: 1.3rem; color: #7e1c2e; }
  li { margin-bottom: 8px; }
</style>
</head>
<body>
<main>
  <p class="date">December 20, 2026</p>
  <h1>Basaha Ni Kay Libre Ra Ni</h1>
  <p><strong>Dear Ireneo,</strong></p>
  ${christmasText}
  <p><em>I hate you, but not hating you!</em></p>
  <p class="sig">— Emelyn</p>
  <hr />
  <h2>To My Dearest, Ireneo mah friend</h2>
  ${giftText}
  <hr />
  <h2>Notes from the Tree &amp; Stars</h2>
  <ul>
    <li>Thank you for bringing warmth into my life.</li>
    <li>I will never ever forget you!</li>
    <li><strong>Little Truth:</strong> You make ordinary days feel soft just by making life dili bug-at.</li>
    <li>May your December smell like pine, cinnamon, and peace that stays long after the holidays.</li>
    <li>Never forget how deeply appreciated you are, even on the days you feel tired.</li>
    <li>Wherever next year carries us, I am grateful our paths crossed here.</li>
    <li>May you always feel guided toward places and people that feel like home.</li>
    <li>I hope 2027 surprises you with gentler mornings and bigger joys than you dared to ask for.</li>
    <li>Keep your soft heart and your curious spirit — they are the rarest gifts you carry.</li>
  </ul>
  <hr />
  <p class="date">New Year 2027</p>
  <h2>One More Thing I Want to Tell You</h2>
  <p><strong>Dear Ireneo,</strong></p>
  ${newYearText}
  <p><em>Here's to a wonderful year ahead!</em></p>
  <p class="sig">— Emelyn</p>
</main>
</body>
</html>`;
      const blob = new Blob([keepsakeHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'For-Ireneo-Christmas-and-New-Year-2027.html';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
})();
