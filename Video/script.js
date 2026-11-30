(function () {
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false }),
    TOTAL_FRAMES = 240,
    images = [];
  let targetFrame = 0, currentFrame = 0, lastDrawnFrame = -1, needsRedraw = true;

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    needsRedraw = true;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function renderImage(img) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
    const scale = Math.max(cw / iw, ch / ih), nw = iw * scale, nh = ih * scale;
    ctx.drawImage(img, (cw - nw) * 0.5, (ch - nh) * 0.5, nw, nh);
  }

  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    const img = new Image();
    img.src = `ezgif-frame-${String(i).padStart(3, '0')}.jpg`;
    img.onload = () => {
      if (lastDrawnFrame === -1 || Math.round(currentFrame) === i - 1) needsRedraw = true;
    };
    images.push(img);
  }

  function updateTargetFrame() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    targetFrame = maxScroll > 0 ? (Math.max(0, Math.min(1, window.scrollY / maxScroll)) * (TOTAL_FRAMES - 1)) : 0;
  }
  window.addEventListener('scroll', updateTargetFrame, { passive: true });
  updateTargetFrame();

  function animate() {
    const diff = targetFrame - currentFrame;
    currentFrame = Math.abs(diff) > 0.001 ? currentFrame + diff * 0.085 : targetFrame;
    const frameIndex = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(currentFrame)));

    if (frameIndex !== lastDrawnFrame || needsRedraw) {
      const img = images[frameIndex];
      if (img && img.complete && img.naturalWidth) {
        renderImage(img);
        lastDrawnFrame = frameIndex;
        needsRedraw = false;
      }
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();

// Gmail & Email submission handler
function handleContactSubmit(event) {
  event.preventDefault();
  const fn = document.getElementById('firstName').value.trim(),
    ln = document.getElementById('lastName').value.trim(),
    service = document.getElementById('serviceSelect').value,
    email = document.getElementById('userEmail').value.trim(),
    updates = document.getElementById('newsUpdates').checked ? 'Yes' : 'No',
    desc = document.getElementById('projectDesc').value.trim();

  const subject = `Project Inquiry: ${service} from ${fn} ${ln}`,
    body = `Hello Amit,\n\nI would like to inquire about a project:\n\n• Name: ${fn} ${ln}\n• Email: ${email}\n• Service Requested: ${service}\n• Updates Subscription: ${updates}\n\nProject Description:\n${desc}\n\nBest regards,\n${fn} ${ln}`,
    recipient = 'amitkumar009t@gmail.com',
    gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const feedback = document.getElementById('submitFeedback');
  if (feedback) {
    feedback.textContent = 'Opening Gmail...';
    setTimeout(() => { feedback.textContent = ''; }, 4000);
  }

  const win = window.open(gmailUrl, '_blank');
  if (!win || win.closed) {
    window.location.href = mailtoUrl;
  }
}

// Scroll Animation Observer
(function () {
  const revealElements = document.querySelectorAll('.scroll-reveal, .kinetic-title, .section-reveal');

  // Immediately reveal hero on initial load
  document.querySelectorAll('#hero .scroll-reveal, #hero.section-reveal, #hero .kinetic-title')
    .forEach(el => el.classList.add('is-visible'));

  // Intersection Observer for smooth scroll entrance
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-visible'));
  }
})();

// =========================================================
// Projects Page Filter & Navigation Synchronization
// (Clicking GAMES DEV, VIDEO EDITING, etc. shows ONLY their section;
//  clicking PROJECTS shows ALL sections; keeps navbar pills and
//  filter tabs 100% in sync)
// =========================================================
function initProjectFiltering() {
  const sections = document.querySelectorAll('.project-showcase-section');
  const filterPills = document.querySelectorAll('.filter-pill');
  if (sections.length === 0) return;

  function applyProjectFilter(target, shouldScroll = true) {
    let normalized = target ? target.replace('#', '').trim().toLowerCase() : 'all';
    if (!normalized || normalized === 'all' || normalized === 'projects') {
      normalized = 'all';
    }

    // Stop any playing video when switching sections
    stopAllCardVideos();

    // 1. Synchronize filter pills (category buttons)
    filterPills.forEach(pill => {
      const pFilter = (pill.getAttribute('data-filter') || '').toLowerCase();
      if (pFilter === normalized) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });

    // 2. Synchronize navigation pills in top navbar & footer
    const navPills = document.querySelectorAll('.navbar .nav-pill, .footer-nav-items .nav-pill');
    navPills.forEach(np => {
      const navTarget = (np.getAttribute('data-nav-filter') || '').toLowerCase();
      const href = (np.getAttribute('href') || '').toLowerCase();

      let matches = false;
      if (navTarget) {
        matches = (navTarget === normalized);
      } else if (normalized === 'all' && (href === 'projects.html' || href === '#all' || href === '#projects')) {
        matches = true;
      } else if (href === '#' + normalized) {
        matches = true;
      }

      if (matches) {
        np.classList.add('highlight');
      } else if (href !== 'index.html' && !href.includes('contact')) {
        np.classList.remove('highlight');
      }
    });

    // 3. Filter sections: Show only the selected section, or all sections if 'all'
    sections.forEach(sec => {
      const shouldShow = (normalized === 'all' || sec.id.toLowerCase() === normalized);
      if (shouldShow) {
        sec.style.display = 'block';
        sec.classList.remove('filter-fade-out');
        void sec.offsetWidth; // force reflow for smooth animation
        sec.classList.add('filter-fade-in');
      } else {
        sec.classList.remove('filter-fade-in');
        sec.classList.add('filter-fade-out');
        setTimeout(() => {
          if (sec.classList.contains('filter-fade-out')) {
            sec.style.display = 'none';
          }
        }, 300);
      }
    });

    // 4. Smooth scrolling to the relevant section or top of projects
    if (shouldScroll) {
      if (normalized === 'all') {
        const topAnchor = document.querySelector('.projects-hero') || document.querySelector('.navbar');
        if (topAnchor) {
          topAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        const targetEl = document.getElementById(normalized);
        if (targetEl) {
          setTimeout(() => {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }
      }
    }

    // 5. Update browser URL hash cleanly without reloading
    if (normalized === 'all') {
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } else {
      if (window.location.hash !== '#' + normalized) {
        history.replaceState(null, '', '#' + normalized);
      }
    }
  }

  // Bind clicks on filter buttons (All Projects, Games Dev, Video Editing, etc.)
  filterPills.forEach(pill => {
    pill.addEventListener('click', function (e) {
      e.preventDefault();
      const target = this.getAttribute('data-filter');
      applyProjectFilter(target, true);
    });
  });

  // Bind clicks on navigation bar & footer links on projects.html
  const navLinks = document.querySelectorAll('.navbar .nav-pill, .footer-nav-items .nav-pill');
  navLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    const navFilter = link.getAttribute('data-nav-filter');

    if (navFilter || href.startsWith('#') || href === 'projects.html') {
      link.addEventListener('click', function (e) {
        let target = navFilter;
        if (!target) {
          if (href === 'projects.html' || href === '#all' || href === '#projects') {
            target = 'all';
          } else if (href.startsWith('#')) {
            target = href.replace('#', '');
          }
        }

        if (target && (target === 'all' || document.getElementById(target))) {
          e.preventDefault();
          applyProjectFilter(target, true);
        }
      });
    }
  });

  // On page load, check if URL has hash (e.g. #gamedev, #videoediting, #motiongraphics)
  const initialHash = window.location.hash.replace('#', '').trim();
  if (initialHash && document.getElementById(initialHash)) {
    applyProjectFilter(initialHash, false);
    setTimeout(() => {
      const sec = document.getElementById(initialHash);
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  } else {
    applyProjectFilter('all', false);
  }

  // Handle browser back / forward navigation
  window.addEventListener('hashchange', function () {
    const h = window.location.hash.replace('#', '').trim();
    applyProjectFilter(h || 'all', true);
  });
}

// =========================================================
// Game Dev Projects Data & Modal Controller
// =========================================================
const gameProjectsData = {
  flappybird: {
    title: "2D Bird Game",
    category: "2D Game Development",
    technology: "Unity, C#",
    engineBadge: "UNITY • C#",
    categoryBadge: "2D BIRD GAME",
    shortDesc: "An endless 2D bird-flying arcade game made in Unity and C#, featuring bird movement and animations, random pipe spawning, score & high score system, sound effects, pause & resume, and game over logic.",
    fullDesc: "My 2D Bird Game made in Unity! An endless 2D bird-flying arcade game developed using Unity and C#. Built to practice core game loop architecture, dynamic obstacle spawning, physics collisions, audio integration, and responsive UI menus.",
    tags: ["Unity", "C#", "2D Gameplay", "Score System", "Sound FX", "Game Logic"],
    features: [
      "Bird movement and flying & hit animations",
      "Random pipe obstacle spawning",
      "Score and High Score tracking system",
      "Integrated sound effects (flaps, score, crash)",
      "Pause and Resume game controls",
      "Retry system with instant gameplay restart",
      "Collision detection and Game Over logic",
      "Clean C# scripts and responsive Canvas UI"
    ],
    // Original thumbnail image from project
    thumbnail: "thumb-flappybird.png",
    // Gameplay video
    videoUrl: "lv_0_20261005084433.mp4",
    // Paste your playable build link here (e.g., WebGL itch.io URL)
    playableUrl: "https://amit9816.itch.io/endless-bird",
    // Paste your GitHub repository link here
    githubUrl: "https://github.com/amit9816/2D-Bird-Game/tree/main/Assets/Script"
  },
  actionrpg: {
    title: "Action RPG Game",
    category: "2D Action Game",
    technology: "Unity, C#",
    engineBadge: "UNITY • C#",
    categoryBadge: "2D ACTION RPG",
    shortDesc: "A 2D action RPG game developed in Unity, featuring player movement, enemy combat, coin collection, health management, and interactive game menus.",
    fullDesc: "A 2D action RPG game developed in Unity using C#. Features responsive player movement and controls, an active enemy combat and attack system, coin collection, player health management with dynamic heart UI, multiple levels with game progression, full interactive menus (main menu, pause menu, and game-over screen), and custom sound effects with volume settings.",
    tags: ["Unity", "C#", "Player Controls", "Combat System", "Coin Collection", "Player Health", "Multiple Levels", "Game Menus", "Sound Effects"],
    features: [
      "Player movement and controls",
      "Enemy combat and attack system",
      "Coin collection system",
      "Player health system",
      "Multiple levels and progression",
      "Main menu, pause menu, and game-over screen",
      "Sound effects and volume settings"
    ],
    // Project thumbnail
    thumbnail: "thumb-actionrpg.png",
    // Gameplay video
    videoUrl: "Timeline 1.mp4",
    // Playable game build URL
    playableUrl: "https://amit9816.itch.io/action-rpg-game",
    // GitHub repository URL
    githubUrl: "https://github.com/amit9816/Action-RPG-Game/tree/main/Assets/scripts"
  }
};

function initProjectDetailsModal() {
  const modal = document.getElementById('projectModal');
  if (!modal) return;

  const closeBtn = document.getElementById('modalCloseBtn'),
    modalTitle = document.getElementById('modalTitle'),
    modalCategoryText = document.getElementById('modalCategoryText'),
    modalEngineBadge = document.getElementById('modalEngineBadge'),
    modalCategoryBadge = document.getElementById('modalCategoryBadge'),
    modalDescription = document.getElementById('modalDescription'),
    modalFeaturesList = document.getElementById('modalFeaturesList'),
    modalTechStack = document.getElementById('modalTechStack'),
    modalThumbnail = document.getElementById('modalThumbnail'),
    modalPlayBtn = document.getElementById('modalPlayBtn'),
    modalSourceBtn = document.getElementById('modalSourceBtn');

  function openModal(projectId) {
    const data = gameProjectsData[projectId];
    if (!data) return;

    modalTitle.textContent = data.title;
    modalCategoryText.textContent = data.category;
    modalEngineBadge.textContent = data.engineBadge;
    modalCategoryBadge.textContent = data.categoryBadge;
    modalDescription.textContent = data.fullDesc || data.shortDesc;

    // Populate Features
    modalFeaturesList.innerHTML = '';
    (data.features || []).forEach(feat => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="check-dot">✓</span> <span>${feat}</span>`;
      modalFeaturesList.appendChild(li);
    });

    // Populate Tech Stack Tags
    modalTechStack.innerHTML = '';
    (data.tags || []).forEach(tag => {
      const span = document.createElement('span');
      span.className = 'tech-chip';
      span.textContent = tag;
      modalTechStack.appendChild(span);
    });

    // Stop any playing video before opening modal
    stopAllCardVideos();

    modalThumbnail.src = data.thumbnail;
    modalThumbnail.alt = `${data.title} Screenshot`;

    // Play Game Link: Display only if valid build URL is provided
    if (data.playableUrl && data.playableUrl.trim() !== '') {
      modalPlayBtn.href = data.playableUrl.trim();
      modalPlayBtn.style.display = 'inline-flex';
    } else {
      modalPlayBtn.style.display = 'none';
      modalPlayBtn.removeAttribute('href');
    }

    // Source Code Link: Display only if valid GitHub URL is provided
    if (data.githubUrl && data.githubUrl.trim() !== '') {
      modalSourceBtn.href = data.githubUrl.trim();
      modalSourceBtn.style.display = 'inline-flex';
    } else {
      modalSourceBtn.style.display = 'none';
      modalSourceBtn.removeAttribute('href');
    }

    // Show modal & prevent background scroll
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  // Game Dev Card Action Buttons ("Play Game" and "Source Code")
  document.querySelectorAll('.gamedev-btn-play').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const projectId = this.getAttribute('data-project');
      const data = gameProjectsData[projectId];
      if (data && data.playableUrl && data.playableUrl.trim() !== '') {
        e.preventDefault();
        window.open(data.playableUrl.trim(), '_blank', 'noopener,noreferrer');
        return;
      }
      e.preventDefault();
      // If no external playable build link is set, trigger inline gameplay video preview
      const card = this.closest('.gamedev-card');
      const thumb = card ? card.querySelector('.has-video-preview') : null;
      if (thumb) {
        thumb.click();
      } else if (projectId) {
        stopAllCardVideos();
        openModal(projectId);
      }
    });
  });

  document.querySelectorAll('.gamedev-btn-code').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const projectId = this.getAttribute('data-project');
      const data = gameProjectsData[projectId];
      if (data && data.githubUrl && data.githubUrl.trim() !== '') {
        e.preventDefault();
        window.open(data.githubUrl.trim(), '_blank', 'noopener,noreferrer');
        return;
      }
      e.preventDefault();
      // If no GitHub link is set, open modal with full technical specs & architecture
      stopAllCardVideos();
      if (projectId) openModal(projectId);
    });
  });

  // Clicking game dev title/header opens project modal
  document.querySelectorAll('.gamedev-card-header').forEach(header => {
    header.style.cursor = 'pointer';
    header.addEventListener('click', function () {
      const card = this.closest('.gamedev-card');
      const playBtn = card ? card.querySelector('.gamedev-btn-play') : null;
      const projectId = playBtn ? playBtn.getAttribute('data-project') : null;
      if (projectId) {
        stopAllCardVideos();
        openModal(projectId);
      }
    });
  });

  // Close triggers
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', function (e) {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

// =========================================================
// Video Playback Control & Reset Helpers
// =========================================================
function stopCardVideo(thumb) {
  if (!thumb) return;
  const video = thumb.querySelector('video.card-inline-video');
  if (video) {
    video.pause();
    video.currentTime = 0;
    video.src = '';
    video.load();
    video.remove();
  }
  const overlay = thumb.querySelector('.thumb-play-overlay');
  const badge = thumb.querySelector('.gamedev-card-badge, .showcase-image-overlay-badge');
  const engine = thumb.querySelector('.gamedev-card-engine');
  const img = thumb.querySelector('img');

  if (overlay) overlay.style.display = '';
  if (badge) badge.style.display = '';
  if (engine) engine.style.display = '';
  if (img) img.style.opacity = '';
}

function stopAllCardVideos(exceptThumb = null) {
  document.querySelectorAll('.has-video-preview').forEach(thumb => {
    if (thumb !== exceptThumb) {
      stopCardVideo(thumb);
    }
  });
}

// =========================================================
// Inline Thumbnail Video Player
// (Clicking thumbnail directly plays gameplay / promo video;
//  clicking another project automatically pauses and stops video)
// =========================================================
function initThumbnailVideoPlayer() {
  const thumbCards = document.querySelectorAll('.has-video-preview');

  thumbCards.forEach(thumb => {
    function playInlineVideo() {
      const rawSrc = thumb.getAttribute('data-video');
      if (!rawSrc) return;
      const videoSrc = encodeURI(rawSrc.trim());

      let video = thumb.querySelector('video.card-inline-video');
      if (video) {
        if (video.paused) {
          const p = video.play();
          if (p !== undefined) {
            p.catch(() => {
              video.muted = true;
              video.play().catch(() => {});
            });
          }
        } else {
          video.pause();
        }
        return;
      }

      // Automatically pause & stop any other playing video on the page
      stopAllCardVideos(thumb);

      video = document.createElement('video');
      video.className = 'card-inline-video';
      video.src = videoSrc;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = 'auto';

      const img = thumb.querySelector('img');
      if (img && img.src) video.poster = img.src;

      const overlay = thumb.querySelector('.thumb-play-overlay');
      const badge = thumb.querySelector('.gamedev-card-badge, .showcase-image-overlay-badge');
      const engine = thumb.querySelector('.gamedev-card-engine');

      if (overlay) overlay.style.display = 'none';
      if (badge) badge.style.display = 'none';
      if (engine) engine.style.display = 'none';
      if (img) img.style.opacity = '0';

      video.addEventListener('ended', () => {
        stopCardVideo(thumb);
      });

      thumb.appendChild(video);

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          // If unmuted autoplay blocked by browser policy, fallback to muted autoplay
          video.muted = true;
          video.play().catch(e => console.error('Video autoplay error:', e));
        });
      }
    }

    thumb.addEventListener('click', function (e) {
      if (e.target.tagName && e.target.tagName.toLowerCase() === 'video') return;
      playInlineVideo();
    });

    thumb.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        playInlineVideo();
      }
    });
  });

  // Clicking anywhere outside the playing thumbnail automatically pauses & stops video
  document.addEventListener('click', function (e) {
    const playingVideos = document.querySelectorAll('video.card-inline-video');
    if (playingVideos.length === 0) return;

    let clickedInsidePlayingThumb = false;
    playingVideos.forEach(v => {
      const parentThumb = v.closest('.has-video-preview');
      if (parentThumb && parentThumb.contains(e.target)) {
        clickedInsidePlayingThumb = true;
      }
    });

    if (!clickedInsidePlayingThumb) {
      stopAllCardVideos();
    }
  });
}

// =========================================================
// Moving Cosmic Stars & Meteors Background Animation
// (Active on Projects Page)
// =========================================================
function initStarsAnimation() {
  const canvas = document.getElementById('starsCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = 0, height = 0;

  // Star parameters
  const STAR_COUNT = window.innerWidth < 768 ? 75 : 150;
  const stars = [];

  // Meteor / Shooting Star parameters
  const meteors = [];
  let lastMeteorTime = performance.now();

  // Parallax inertia
  let mouseX = 0, mouseY = 0;
  let targetMouseX = 0, targetMouseY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize);
  resize();

  // Subtle mouse tracking for gentle 3D parallax
  window.addEventListener('mousemove', function (e) {
    targetMouseX = (e.clientX - width / 2) * 0.04;
    targetMouseY = (e.clientY - height / 2) * 0.04;
  }, { passive: true });

  // Color palettes tailored to dark cyberpunk/cosmic theme
  const colorPalette = [
    { r: 255, g: 255, b: 255 }, // Crisp Starlight White
    { r: 255, g: 255, b: 255 },
    { r: 255, g: 255, b: 255 },
    { r: 255, g: 255, b: 255 },
    { r: 56, g: 189, b: 248 },   // Cyber Cyan / Ice Blue
    { r: 224, g: 90, b: 71 },    // Warm Coral Glow
    { r: 168, g: 85, b: 247 },   // Soft Cosmic Violet
  ];

  class Star {
    constructor(initial = false) {
      this.reset(initial);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 10;
      this.z = 0.2 + Math.random() * 0.8; // Depth factor
      this.radius = (0.55 + Math.random() * 1.3) * this.z;
      this.baseAlpha = 0.2 + Math.random() * 0.65;
      // Ultra-gentle, slow ambient twinkle
      this.twinkleSpeed = 0.005 + Math.random() * 0.01;
      this.phase = Math.random() * Math.PI * 2;
      // Reduced drift speed (~4x slower, floating calm cosmic dust)
      this.vx = (Math.random() - 0.45) * 0.05 * this.z;
      this.vy = -(0.04 + Math.random() * 0.09 * this.z);
      this.color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    }

    update(time) {
      this.x += this.vx;
      this.y += this.vy;

      // Wrap around screen bounds
      if (this.y < -10) this.y = height + 10;
      if (this.x < -10) this.x = width + 10;
      if (this.x > width + 10) this.x = -10;

      // Smooth twinkle calculation
      const pulse = Math.sin(time * this.twinkleSpeed + this.phase);
      this.alpha = Math.max(0.1, Math.min(1, this.baseAlpha + pulse * 0.35));
    }

    draw(offsetX, offsetY) {
      const renderX = this.x + offsetX * this.z;
      const renderY = this.y + offsetY * this.z;

      ctx.beginPath();
      ctx.arc(renderX, renderY, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha})`;
      ctx.fill();

      // Subtle glow for closer, brighter stars
      if (this.z > 0.75 && this.alpha > 0.6) {
        ctx.beginPath();
        ctx.arc(renderX, renderY, this.radius * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha * 0.22})`;
        ctx.fill();
      }
    }
  }

  class Meteor {
    constructor() {
      this.reset();
    }

    reset() {
      this.active = true;
      this.x = width * (0.35 + Math.random() * 0.65);
      this.y = -20;
      // Graceful, calm shooting star glide
      this.speed = 4.2 + Math.random() * 2.8;
      this.length = 100 + Math.random() * 60;
      this.angle = (Math.PI / 4) + (Math.random() - 0.5) * 0.12; // ~45 degrees diagonal
      this.dx = -Math.cos(this.angle) * this.speed;
      this.dy = Math.sin(this.angle) * this.speed;
      this.alpha = 0.95;
      this.color = Math.random() > 0.4 ? { r: 56, g: 189, b: 248 } : { r: 255, g: 255, b: 255 };
    }

    update() {
      if (!this.active) return;
      this.x += this.dx;
      this.y += this.dy;
      this.alpha -= 0.007; // Soft, gradual fade out

      if (this.y > height + 100 || this.x < -100 || this.alpha <= 0) {
        this.active = false;
      }
    }

    draw() {
      if (!this.active || this.alpha <= 0) return;

      const tailX = this.x - this.dx * (this.length / this.speed);
      const tailY = this.y - this.dy * (this.length / this.speed);

      const grad = ctx.createLinearGradient(this.x, this.y, tailX, tailY);
      grad.addColorStop(0, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha * 0.95})`);
      grad.addColorStop(0.3, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha * 0.35})`);
      grad.addColorStop(1, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, 0)`);

      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(tailX, tailY);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Meteor head spark
      ctx.beginPath();
      ctx.arc(this.x, this.y, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
      ctx.fill();
    }
  }

  // Populate stars
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push(new Star(true));
  }

  function animate(now) {
    // Smooth mouse parallax interpolation
    mouseX += (targetMouseX - mouseX) * 0.03;
    mouseY += (targetMouseY - mouseY) * 0.03;

    ctx.clearRect(0, 0, width, height);

    // Update and draw stars
    for (let i = 0; i < stars.length; i++) {
      stars[i].update(now);
      stars[i].draw(mouseX, mouseY);
    }

    // Spawn shooting meteors gracefully (every 7 to 13 seconds)
    if (now - lastMeteorTime > 7000 + Math.random() * 6000) {
      meteors.push(new Meteor());
      lastMeteorTime = now;
    }

    // Update and draw meteors
    for (let i = meteors.length - 1; i >= 0; i--) {
      meteors[i].update();
      meteors[i].draw();
      if (!meteors[i].active) {
        meteors.splice(i, 1);
      }
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

document.addEventListener('DOMContentLoaded', () => {
  initProjectFiltering();
  initProjectDetailsModal();
  initThumbnailVideoPlayer();
  initStarsAnimation();
});

