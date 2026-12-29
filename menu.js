// --- MOTORE CANVAS 120FPS PER FUOCHI D'ARTIFICIO E CORIANDOLI ---
const fxCanvas = document.getElementById("fx-canvas");
const fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
let fxParticles = [];
let fxAnimating = false;

function resizeFxCanvas() {
  if (!fxCanvas) return;
  const dpr = window.devicePixelRatio || 1;
  fxCanvas.width = window.innerWidth * dpr;
  fxCanvas.height = window.innerHeight * dpr;
  if (fxCtx) fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeFxCanvas();
window.addEventListener("resize", resizeFxCanvas);

function startFxLoop() {
  if (fxAnimating || !fxCtx) return;
  fxAnimating = true;

  function tick() {
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const p = fxParticles[i];
      p.age++;
      if (p.age >= p.maxAge) {
        fxParticles.splice(i, 1);
        continue;
      }

      const lifeRatio = 1 - p.age / p.maxAge;

      if (p.type === "spark") {
        p.history.push({ x: p.x, y: p.y });
        if (p.history.length > p.trailLen) p.history.shift();

        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;

        fxCtx.save();
        fxCtx.globalCompositeOperation = "lighter";
        for (let h = 1; h < p.history.length; h++) {
          const segRatio = h / p.history.length;
          fxCtx.beginPath();
          fxCtx.moveTo(p.history[h - 1].x, p.history[h - 1].y);
          fxCtx.lineTo(p.history[h].x, p.history[h].y);
          fxCtx.strokeStyle = p.color;
          fxCtx.globalAlpha = lifeRatio * segRatio * 0.9;
          fxCtx.lineWidth = p.size * segRatio;
          fxCtx.lineCap = "round";
          fxCtx.stroke();
        }

        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
        fxCtx.fillStyle = "#ffffff";
        fxCtx.globalAlpha = lifeRatio;
        fxCtx.fill();
        fxCtx.restore();
      } else if (p.type === "flash") {
        const radius = p.maxRadius * (1 - lifeRatio * 0.7);
        fxCtx.save();
        fxCtx.globalCompositeOperation = "lighter";
        const grad = fxCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        grad.addColorStop(0.45, "rgba(125, 211, 252, 0.55)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0)");
        fxCtx.fillStyle = grad;
        fxCtx.globalAlpha = lifeRatio;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      } else if (p.type === "confetti") {
        p.x += p.vx + Math.sin(p.age * 0.08 + p.phase) * 0.9;
        p.y += p.vy;
        p.rot += p.vRot;

        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.globalAlpha = Math.min(1, lifeRatio * 1.4);
        fxCtx.font = `${p.size}px "Pixelify Sans", sans-serif`;
        fxCtx.fillStyle = p.color;
        fxCtx.textAlign = "center";
        fxCtx.textBaseline = "middle";
        fxCtx.fillText(p.char, 0, 0);
        fxCtx.restore();
      }
    }

    if (fxParticles.length > 0) {
      requestAnimationFrame(tick);
    } else {
      fxAnimating = false;
      fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  requestAnimationFrame(tick);
}

function launchFireworks() {
  const outerPalette = ["#38bdf8", "#0284c7", "#0ea5e9", "#5cc4ff", "#7dd3fc"];
  const innerPalette = ["#ffffff", "#e0f2fe", "#cbd5e1", "#94a3b8"];
  const bursts = [
    { x: 20, y: 24, delay: 100 }, { x: 80, y: 22, delay: 500 },
    { x: 50, y: 16, delay: 920 }, { x: 18, y: 55, delay: 1350 },
    { x: 82, y: 52, delay: 1780 }, { x: 34, y: 26, delay: 2200 },
    { x: 66, y: 25, delay: 2650 }, { x: 24, y: 64, delay: 3100 },
    { x: 76, y: 60, delay: 3550 }, { x: 50, y: 20, delay: 4000 }
  ];

  bursts.forEach((b) => {
    setTimeout(() => {
      const ox = (b.x / 100) * window.innerWidth;
      const oy = (b.y / 100) * window.innerHeight;
      const scale = window.innerWidth <= 600 ? 0.65 : 1;

      fxParticles.push({ type: "flash", x: ox, y: oy, maxRadius: 58 * scale, age: 0, maxAge: 24 });

      for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42 + (Math.random() * 0.14 - 0.07);
        const speed = (4.2 + Math.random() * 2.4) * scale;
        fxParticles.push({
          type: "spark", x: ox, y: oy,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          drag: 0.965, gravity: 0.055,
          color: outerPalette[Math.floor(Math.random() * outerPalette.length)],
          size: 3.4, trailLen: 14, history: [{ x: ox, y: oy }],
          age: 0, maxAge: 115 + Math.floor(Math.random() * 25)
        });
      }

      for (let j = 0; j < 22; j++) {
        const angle = (Math.PI * 2 * j) / 22 + 0.15;
        const speed = (2.1 + Math.random() * 1.4) * scale;
        fxParticles.push({
          type: "spark", x: ox, y: oy,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          drag: 0.96, gravity: 0.04,
          color: innerPalette[Math.floor(Math.random() * innerPalette.length)],
          size: 2.4, trailLen: 9, history: [{ x: ox, y: oy }],
          age: 0, maxAge: 90 + Math.floor(Math.random() * 20)
        });
      }
      startFxLoop();
    }, b.delay);
  });
}
const countdownContainer = document.getElementById("countdown-container");
const countdownWindow = document.querySelector(".countdown-window");
const countdownTitleEl = document.querySelector(".countdown-title");
const countdownSubEl = document.querySelector(".countdown-sub");
const secretLock = document.getElementById("secret-lock");
const cdDays = document.getElementById("cd-days");
const cdHours = document.getElementById("cd-hours");
const cdMins = document.getElementById("cd-mins");
const cdSecs = document.getElementById("cd-secs");

const openNoteBtn = document.getElementById("open-note-btn");
const reopenNoteBtn = document.getElementById("reopen-note-btn");
const closeNoteBtn = document.getElementById("close-note-btn");
const noteSection = document.getElementById("note-section");
const vipPass = document.getElementById("vip-pass");

const envelopeContainer = document.getElementById("envelope-container");
const envelopeClickable = document.getElementById("envelope-wrapper");
const letter = document.getElementById("letter-container");
const letterWindow = document.querySelector(".letter-window");
const title = document.getElementById("letter-title");
const yesBtn = document.getElementById("btn-yes");
const noBtn = document.getElementById("btn-no");
const buttons = document.getElementById("letter-buttons");
const finalText = document.getElementById("final-text");

let isReadingNote = false;
let previousScreenBeforeNote = "countdown";

if (openNoteBtn && noteSection && closeNoteBtn) {
  openNoteBtn.addEventListener("click", () => {
    isReadingNote = true;
    previousScreenBeforeNote = "countdown";
    closeNoteBtn.textContent = "← Torna al countdown";
    countdownContainer.style.display = "none";
    if (reopenNoteBtn) reopenNoteBtn.style.display = "none";
    noteSection.style.display = "flex";
  });

  if (reopenNoteBtn) {
    reopenNoteBtn.addEventListener("click", () => {
      isReadingNote = true;
      previousScreenBeforeNote = "envelope";
      reopenNoteBtn.style.display = "none";
      reopenNoteBtn.classList.remove("reveal-btn");
      closeNoteBtn.textContent = "← Torna alla busta";
      envelopeContainer.style.display = "none";
      noteSection.style.display = "flex";
    });
  }

  closeNoteBtn.addEventListener("click", () => {
    isReadingNote = false;
    noteSection.style.display = "none";
    if (previousScreenBeforeNote === "countdown") {
      countdownContainer.style.display = "flex";
    } else {
      envelopeContainer.style.display = "flex";
      if (reopenNoteBtn) {
        reopenNoteBtn.classList.remove("reveal-btn");
        reopenNoteBtn.style.display = "inline-flex";
      }
    }
  });
}

const unlockDate = new Date(2027, 1, 1, 22, 0, 0).getTime();
let timerInterval = null;
let isUnlockAnimating = false;

function showEnvelopeDirectly(withEntranceDelay = false) {
  if (timerInterval) clearInterval(timerInterval);
  isReadingNote = false;
  if (countdownContainer) countdownContainer.style.display = "none";
  if (noteSection) noteSection.style.display = "none";

  if (withEntranceDelay) {
    envelopeContainer.classList.remove("show-items");
    envelopeContainer.classList.add("envelope-reveal");
    envelopeContainer.style.display = "flex";
    setTimeout(() => envelopeContainer.classList.add("show-items"), 120);

    if (reopenNoteBtn) {
      reopenNoteBtn.classList.add("reveal-btn");
      reopenNoteBtn.style.display = "inline-flex";
    }
  } else {
    envelopeContainer.classList.remove("envelope-reveal", "show-items");
    envelopeContainer.style.display = "flex";

    if (reopenNoteBtn) {
      reopenNoteBtn.classList.remove("reveal-btn");
      reopenNoteBtn.style.display = "inline-flex";
    }
  }
}

let isMainAnimationRunning = false;

function playUnlockSequence(saveToDevice = true) {
  if (isUnlockAnimating) return;
  isUnlockAnimating = true;
  isMainAnimationRunning = true;
  if (timerInterval) clearInterval(timerInterval);

  isReadingNote = false;
  if (noteSection) noteSection.style.display = "none";
  if (reopenNoteBtn) reopenNoteBtn.style.display = "none";
  if (countdownContainer) countdownContainer.style.display = "flex";
  if (envelopeContainer) envelopeContainer.style.display = "none";

  cdDays.textContent = "00";
  cdHours.textContent = "00";
  cdMins.textContent = "00";
  cdSecs.textContent = "00";

  setTimeout(() => {
    if (countdownWindow) countdownWindow.classList.add("unlocking");
    if (countdownTitleEl) countdownTitleEl.textContent = "Sorpresa Sbloccata! 🔓🩵";
    if (countdownSubEl) countdownSubEl.textContent = "È finalmente arrivato il momento...";
    launchFireworks();
  }, 400);

  setTimeout(() => {
    if (countdownWindow) countdownWindow.classList.add("fade-out-window");
  }, 4800);

  setTimeout(() => {
    if (saveToDevice) localStorage.setItem("alessia_surprise_unlocked", "true");
    showEnvelopeDirectly(true);
    isMainAnimationRunning = false;
  }, 5650);
}

function updateCountdown() {
  const now = new Date().getTime();
  const distance = unlockDate - now;

  if (distance <= 0) {
    if (localStorage.getItem("alessia_surprise_unlocked") === "true") {
      showEnvelopeDirectly(false);
    } else {
      playUnlockSequence(true);
    }
    return;
  }

  if (!isReadingNote) countdownContainer.style.display = "flex";
  envelopeContainer.style.display = "none";

  cdDays.textContent = String(Math.floor(distance / (1000 * 60 * 60 * 24))).padStart(2, "0");
  cdHours.textContent = String(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, "0");
  cdMins.textContent = String(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, "0");
  cdSecs.textContent = String(Math.floor((distance % (1000 * 60)) / 1000)).padStart(2, "0");
}

updateCountdown();
timerInterval = setInterval(updateCountdown, 1000);

let lockClicks = 0;
let lockResetTimer = null;
if (secretLock) {
  secretLock.addEventListener("click", () => {
    lockClicks++;
    clearTimeout(lockResetTimer);
    lockResetTimer = setTimeout(() => { lockClicks = 0; }, 2000);
    if (lockClicks >= 5) playUnlockSequence(false);
  });
}
// --- GESTIONE JUKEBOX 2x3 + TICKER + PLAYLIST CASUALE ---
const bgMusic = document.getElementById("bg-music");
const musicControls = document.getElementById("music-controls");
const musicToggle = document.getElementById("music-toggle");
const openJukeboxBtn = document.getElementById("open-jukebox-btn");
const openJukeboxTop = document.getElementById("open-jukebox-top");
const closeJukeboxBtn = document.getElementById("close-jukebox-btn");
const jukeboxModal = document.getElementById("jukebox-modal");
const songCards = document.querySelectorAll(".song-card");

const currentSongLabel = document.getElementById("current-song-label");
const eqBars = document.getElementById("eq-bars");
const topEqBars = document.getElementById("top-eq-bars");
const topSongText = document.getElementById("top-song-text");

let hasSelectedSong = false;
let currentTrackIndex = 0;

function playTrackByIndex(index) {
  if (!songCards.length) return;
  currentTrackIndex = index % songCards.length;
  const activeCard = songCards[currentTrackIndex];
  const src = activeCard.getAttribute("data-src");
  const songName = activeCard.getAttribute("data-title");

  songCards.forEach((c) => c.classList.remove("active"));
  activeCard.classList.add("active");

  bgMusic.src = src;
  bgMusic.volume = 0.65;
  bgMusic.play().catch(() => {});

  hasSelectedSong = true;
  if (currentSongLabel) currentSongLabel.textContent = `In riproduzione: ${songName}`;
  if (topSongText) topSongText.textContent = songName;
  if (eqBars) eqBars.classList.add("playing");
  if (topEqBars) topEqBars.classList.add("playing");
  if (musicControls) musicControls.style.display = "block";
  if (musicToggle) musicToggle.textContent = "⏸";
}

if (openJukeboxBtn && jukeboxModal) {
  openJukeboxBtn.addEventListener("click", () => { jukeboxModal.style.display = "flex"; });
}
if (openJukeboxTop && jukeboxModal) {
  openJukeboxTop.addEventListener("click", () => { jukeboxModal.style.display = "flex"; });
}
if (closeJukeboxBtn && jukeboxModal) {
  closeJukeboxBtn.addEventListener("click", () => { jukeboxModal.style.display = "none"; });
}

songCards.forEach((card, index) => {
  card.addEventListener("click", () => playTrackByIndex(index));
});

if (bgMusic) {
  bgMusic.addEventListener("ended", () => {
    if (songCards.length <= 1) {
      playTrackByIndex(0);
      return;
    }
    let nextIndex;
    do {
      nextIndex = Math.floor(Math.random() * songCards.length);
    } while (nextIndex === currentTrackIndex);
    playTrackByIndex(nextIndex);
  });
}

if (musicToggle) {
  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
      musicToggle.textContent = "⏸";
      if (eqBars) eqBars.classList.add("playing");
      if (topEqBars) topEqBars.classList.add("playing");
    } else {
      bgMusic.pause();
      musicToggle.textContent = "▶";
      if (eqBars) eqBars.classList.remove("playing");
      if (topEqBars) topEqBars.classList.remove("playing");
    }
  });
}

// --- APERTURA BUSTA E PROPOSTA ---
const catNeutral = document.getElementById("cat-neutral");
const catSad = document.getElementById("cat-sad");
const catLove = document.getElementById("cat-love");
const preloadedMinionNo = document.getElementById("img-minion-no");
const preloadedMinionSi = document.getElementById("img-minion-si");

envelopeClickable.addEventListener("click", () => {
  envelopeContainer.style.display = "none";
  if (reopenNoteBtn) reopenNoteBtn.style.display = "none";
  letter.style.display = "flex";
  if (musicControls) musicControls.style.display = "block";

  setTimeout(() => letterWindow.classList.add("open"), 50);

  if (!hasSelectedSong) {
    playTrackByIndex(Math.floor(Math.random() * songCards.length));
  }
});

function loadMinionPhoto(imgElement, fileName) {
  let step = 0;
  const htmlSrc = fileName === "minion"
    ? (preloadedMinionNo ? preloadedMinionNo.src : "immagini/minion.png")
    : (preloadedMinionSi ? preloadedMinionSi.src : "immagini/minions.png");

  const paths = [htmlSrc, `immagini/${fileName}.png`, `immagini/${fileName}.jpg`, `${fileName}.png`];
  imgElement.onerror = function () {
    step++;
    if (step < paths.length) this.src = paths[step];
    else this.onerror = null;
  };
  imgElement.src = paths[0];
}

let cachedMinionSlots = null;
let usedSlotCount = 0;

function buildOrganicSlots() {
  const isMobile = window.innerWidth <= 600;
  const imgSize = isMobile ? 54 : 110;
  const gap = isMobile ? 8 : 16;
  const step = imgSize + gap;
  const marginX = isMobile ? 10 : 18;
  const marginTop = isMobile ? 62 : 74;
  const marginBottom = isMobile ? 54 : 64;

  // Calcola l'ingombro centrale massimo della finestra così non la copre mai
  const winW = Math.min(480, window.innerWidth * 0.92);
  const winH = isMobile ? 420 : 470;
  const boxLeft = (window.innerWidth - winW) / 2;
  const boxRight = boxLeft + winW;
  const boxTop = (window.innerHeight - winH) / 2;
  const boxBottom = boxTop + winH;

  const slots = [];

  for (let y = marginTop; y + imgSize <= window.innerHeight - marginBottom; y += step) {
    for (let x = marginX; x + imgSize <= window.innerWidth - marginX; x += step) {
      const jitterX = Math.floor((Math.random() - 0.5) * (isMobile ? 8 : 18));
      const jitterY = Math.floor((Math.random() - 0.5) * (isMobile ? 8 : 18));
      const finalX = Math.max(marginX, Math.min(window.innerWidth - imgSize - marginX, x + jitterX));
      const finalY = Math.max(marginTop, Math.min(window.innerHeight - imgSize - marginBottom, y + jitterY));

      const overlapsBox =
        finalX + imgSize > boxLeft - 6 &&
        finalX < boxRight + 6 &&
        finalY + imgSize > boxTop - 6 &&
        finalY < boxBottom + 6;

      if (!overlapsBox) {
        slots.push({ x: finalX, y: finalY });
      }
    }
  }

  // Mescola una sola volta in ordine sparso
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return slots;
}

function spawnMinion(fileName) {
  if (!cachedMinionSlots || cachedMinionSlots.length === 0) {
    cachedMinionSlots = buildOrganicSlots();
  }
  if (!cachedMinionSlots.length || usedSlotCount >= cachedMinionSlots.length) return;

  const slot = cachedMinionSlots[usedSlotCount];
  usedSlotCount++;

  const img = document.createElement("img");
  img.classList.add("popup-minion");
  loadMinionPhoto(img, fileName);
  img.style.left = `${slot.x}px`;
  img.style.top = `${slot.y}px`;
  document.body.appendChild(img);
}

const noPhrases = ["Sicura? 🥺", "Dai ripensaci...", "Error 404", "Sul serio?!", "Non ho parole"];
let noClickCount = 0;
let yesScale = 1;

noBtn.addEventListener("click", () => {
  noClickCount++;
  catNeutral.style.display = "none";
  catSad.style.display = "inline-block";

  const phraseIndex = Math.min(noClickCount - 1, noPhrases.length - 1);
  noBtn.textContent = noPhrases[phraseIndex];

  yesScale = noClickCount >= 5 ? 6.5 : yesScale + 0.45;
  yesBtn.style.transform = `scale(${yesScale})`;

  for (let i = 0; i < noClickCount; i++) {
    setTimeout(() => spawnMinion("minion"), i * 80);
  }
});

function launchCelebration() {
  const isMobile = window.innerWidth <= 600;
  // Su telefono aggiungiamo 550ms extra all'intera celebrazione
  const extraTime = isMobile ? 550 : 0;

  // 1. Onde d'urto più ampie e morbide (3 onde leggermente sfalsate)
  for (let w = 0; w < 3; w++) {
    setTimeout(() => {
      const ring = document.createElement("div");
      ring.classList.add("shockwave-ring");
      ring.style.animationDuration = `${(isMobile ? 1.65 : 1.25) + w * 0.15}s`;
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 2200);
    }, w * (isMobile ? 280 : 210));
  }

  const box = letterWindow.getBoundingClientRect();
  const icons = ["🩶", "🩵", "🩶", "🩵", "✦", "✨"];

  // 2. Fontana di cuori e scintille con parabola più lenta, ampia e fluttuante
  for (let i = 0; i < 46; i++) {
    setTimeout(() => {
      const heart = document.createElement("div");
      heart.classList.add("fountain-heart");
      heart.textContent = icons[Math.floor(Math.random() * icons.length)];
      heart.style.fontSize = `${Math.floor(Math.random() * 13 + 15)}px`;

      const startX = box.left + box.width * (0.1 + Math.random() * 0.8);
      const startY = box.top + 8;
      heart.style.left = `${startX}px`;
      heart.style.top = `${startY}px`;
      document.body.appendChild(heart);

      const spreadX = (Math.random() - 0.5) * (isMobile ? window.innerWidth * 0.88 : 440);
      const peakY = -(isMobile ? 90 + Math.random() * 105 : 120 + Math.random() * 145);
      const endY = peakY + (65 + Math.random() * 85);
      const spin = (Math.random() - 0.5) * 360;

      heart.animate(
        [
          { transform: "translate(0, 0) scale(0.25) rotate(0deg)", opacity: 0 },
          { transform: `translate(${spreadX * 0.25}px, ${peakY * 0.55}px) scale(1.15) rotate(${spin * 0.25}deg)`, opacity: 1, offset: 0.2 },
          { transform: `translate(${spreadX * 0.62}px, ${peakY}px) scale(1.25) rotate(${spin * 0.55}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${spreadX}px, ${endY}px) scale(0.75) rotate(${spin}deg)`, opacity: 0 }
        ],
        {
          duration: 2100 + extraTime + Math.random() * 550,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "forwards"
        }
      ).onfinish = () => heart.remove();
    }, i * (isMobile ? 38 : 30));
  }

  // 3. Coriandoli con caduta più lunga e fluttuante
  const shapes = ["🩶", "🩵", "■", "✦", "●"];
  const colors = ["#64748b", "#94a3b8", "#5cc4ff", "#7dd3fc", "#38bdf8"];

  for (let k = 0; k < 70; k++) {
    setTimeout(() => {
      fxParticles.push({
        type: "confetti",
        x: Math.random() * window.innerWidth,
        y: -25,
        vx: (Math.random() - 0.5) * 1.4,
        vy: (isMobile ? 2.0 : 2.3) + Math.random() * 2.0,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.08,
        phase: Math.random() * 6.28,
        char: shapes[Math.floor(Math.random() * shapes.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.floor(Math.random() * 10 + 14),
        age: 0,
        maxAge: isMobile ? 285 : 240
      });
      startFxLoop();
    }, k * (isMobile ? 42 : 35));
  }
}

yesBtn.addEventListener("click", () => {
  const isMobile = window.innerWidth <= 600;
  isMainAnimationRunning = true;
  title.textContent = "AURA FOLLE! 🩵🩶";

  catNeutral.style.display = "none";
  catSad.style.display = "none";
  catLove.style.display = "inline-block";
  const catStage = document.getElementById("cat-stage");
  catStage.classList.add("final-cat", "happy-bounce");
  letterWindow.classList.add("celebrate-glow", "is-accepted");

  buttons.style.display = "none";
  finalText.style.display = "block";
  if (vipPass) vipPass.style.display = "block";

  const wishForm = document.getElementById("wish-form");
  if (wishForm) wishForm.style.display = "flex";

  setTimeout(() => {
    const allMinions = Array.from(document.querySelectorAll(".popup-minion"));
    if (allMinions.length > 0) {
      allMinions.forEach((img) => loadMinionPhoto(img, "minions"));
    } else {
      for (let i = 0; i < 6; i++) {
        setTimeout(() => spawnMinion("minions"), i * 95);
      }
    }
  }, 60);

  launchCelebration();
  setTimeout(() => { isMainAnimationRunning = false; }, isMobile ? 4100 : 3450);
});

const wishFormEl = document.getElementById("wish-form");
const wishSubmitBtn = document.getElementById("wish-submit-btn");
const wishStatus = document.getElementById("wish-status");

if (wishFormEl) {
  wishFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    wishSubmitBtn.disabled = true;
    wishSubmitBtn.textContent = "Invio in corso...";

    const payload = {
      access_key: "17630a6c-f6b3-4134-902c-b81c5dcca9ef",
      subject: "Nuova richiesta da Alessia! 🩶",
      richiesta: document.getElementById("wish-input").value
    };

    try {
      const apiEndpoint = atob("aHR0cHM6Ly9hcGkud2ViM2Zvcm1zLmNvbS9zdWJtaXQ=");
      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      if (result.success) {
        wishStatus.style.display = "block";
        wishStatus.textContent = "Richiesta inviata! Ci penso io 🩵";
        wishSubmitBtn.style.display = "none";
        document.getElementById("wish-input").disabled = true;
      } else {
        wishStatus.style.display = "block";
        wishStatus.textContent = "Errore nell'invio, riprova!";
        wishSubmitBtn.disabled = false;
        wishSubmitBtn.textContent = "Invia richiesta 💌";
      }
    } catch (err) {
      wishStatus.style.display = "block";
      wishStatus.textContent = "Errore di rete, riprova!";
      wishSubmitBtn.disabled = false;
      wishSubmitBtn.textContent = "Invia richiesta 💌";
    }
  });
}
function triggerHeartBurstAt(centerX, centerY) {
   if (isMainAnimationRunning) return;
  const numStars = 18;
  const scale = window.innerWidth <= 600 ? 3.8 : 5.2;
  const points = [];

  for (let i = 0; i < numStars; i++) {
    const t = (Math.PI * 2 * i) / numStars;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 4.5 * Math.cos(2 * t) - 1.8 * Math.cos(3 * t) - 0.7 * Math.cos(4 * t));
    points.push({ x: centerX + hx * scale, y: centerY + (hy - 1.5) * scale });
  }

  const svgNS = atob("aHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmc=");
  const svg = document.createElementNS(svgNS, "svg");
  svg.classList.add("constellation-svg");
  svg.style.left = "0px";
  svg.style.top = "0px";
  svg.style.width = "100vw";
  svg.style.height = "100vh";

  const polygon = document.createElementNS(svgNS, "polygon");
  polygon.classList.add("constellation-line");
  polygon.setAttribute("points", points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "));
  svg.appendChild(polygon);
  document.body.appendChild(svg);

  const starNodes = points.map((pt, idx) => {
    const star = document.createElement("div");
    star.classList.add("tap-heart-burst");
    const size = idx % 3 === 0 ? 22 : 16;
    const mainColor = idx % 2 === 0 ? "#ffffff" : "#7dd3fc";

    star.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="#5cc4ff" opacity="0.32"/><path d="M12 1 L14.2 9.8 L23 12 L14.2 14.2 L12 23 L9.8 14.2 L1 12 L9.8 9.8 Z" fill="${mainColor}"/><circle cx="12" cy="12" r="2.2" fill="#ffffff"/></svg>`;
    star.style.left = `${pt.x}px`;
    star.style.top = `${pt.y}px`;
    star.style.transform = "translate(-50%, -50%) scale(0)";
    document.body.appendChild(star);

    star.animate(
      [
        { transform: "translate(-50%, -50%) scale(0) rotate(-25deg)", opacity: 0 },
        { transform: "translate(-50%, -50%) scale(1.3) rotate(0deg)", opacity: 1, offset: 0.7 },
        { transform: "translate(-50%, -50%) scale(1.05) rotate(0deg)", opacity: 1 }
      ],
      { duration: 450, delay: idx * 20, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "forwards" }
    );

    return { el: star, x: pt.x, y: pt.y };
  });

  setTimeout(() => {
    svg.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 400, fill: "forwards" }).onfinish = () => svg.remove();

    starNodes.forEach((node) => {
      const angle = Math.atan2(node.y - centerY, node.x - centerX);
      const dist = 42 + Math.random() * 48;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist + 18;

      node.el.animate(
        [
          { transform: "translate(-50%, -50%) scale(1.05) rotate(0deg)", opacity: 1 },
          { transform: `translate(calc(-50% + ${dx * 0.6}px), calc(-50% + ${dy * 0.6}px)) scale(1.4) rotate(90deg)`, opacity: 0.9, offset: 0.45 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 25}px)) scale(0.1) rotate(180deg)`, opacity: 0 }
        ],
        { duration: 1100 + Math.random() * 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
      ).onfinish = () => node.el.remove();

      for (let s = 0; s < 3; s++) {
        const micro = document.createElement("div");
        micro.classList.add("tap-heart-burst");
        const mSize = Math.floor(Math.random() * 5 + 7);
        const mColor = s === 0 ? "#ffffff" : (s === 1 ? "#7dd3fc" : "#cbd5e1");
        micro.innerHTML = `<svg width="${mSize}" height="${mSize}" viewBox="0 0 16 16"><path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="${mColor}"/></svg>`;
        micro.style.left = `${node.x}px`;
        micro.style.top = `${node.y}px`;
        document.body.appendChild(micro);

        const subAngle = angle + (s - 1) * 0.65 + (Math.random() * 0.3 - 0.15);
        const subDist = 30 + Math.random() * 55;
        const sdx = Math.cos(subAngle) * subDist;
        const sdy = Math.sin(subAngle) * subDist + 35;

        micro.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.2)", opacity: 1 },
            { transform: `translate(calc(-50% + ${sdx * 0.6}px), calc(-50% + ${sdy * 0.6}px)) scale(1.1)`, opacity: 0.95, offset: 0.45 },
            { transform: `translate(calc(-50% + ${sdx}px), calc(-50% + ${sdy}px)) scale(0)`, opacity: 0 }
          ],
          { duration: 1150 + Math.random() * 350, easing: "ease-out", fill: "forwards" }
        ).onfinish = () => micro.remove();
      }
    });
  }, 850);
}

// Doppio clic su PC (ignorato se appena attivato dal touch)
let lastTouchBurstTime = 0;

document.addEventListener("dblclick", (e) => {
  if (Date.now() - lastTouchBurstTime < 600) return;
  if (e.target.closest("button, input, textarea, .song-card, .countdown-window, .letter-window, .paper-sheet, .jukebox-window, #envelope-wrapper, #secret-lock")) {
    return;
  }
  triggerHeartBurstAt(e.clientX, e.clientY);
});

// Doppio tap su iPhone / Touch
let lastTapTime = 0;
let lastTapX = 0;
let lastTapY = 0;

document.addEventListener("touchend", (e) => {
  if (e.target.closest("button, input, textarea, .song-card, .countdown-window, .letter-window, .paper-sheet, .jukebox-window, #envelope-wrapper, #secret-lock")) {
    return;
  }
  const now = Date.now();
  const touch = e.changedTouches[0];
  if (!touch) return;

  const dist = Math.hypot(touch.clientX - lastTapX, touch.clientY - lastTapY);
  if (now - lastTapTime < 340 && dist < 45) {
    lastTouchBurstTime = now;
    triggerHeartBurstAt(touch.clientX, touch.clientY);
    lastTapTime = 0;
  } else {
    lastTapTime = now;
    lastTapX = touch.clientX;
    lastTapY = touch.clientY;
  }
});

let glitchChance = 0.01;

function spawnSubliminalGlitch(isRare = false) {
  const el = document.createElement("div");
  el.classList.add("glitch-whisper");

  if (isRare) {
    el.classList.add("rare-princess");
    el.textContent = "sei la mia principessa 🩶";
  } else {
    const phrases = ["ti amo 🩶", "love you 🩶"];
    el.textContent = phrases[Math.floor(Math.random() * phrases.length)];
  }

  const isMobile = window.innerWidth <= 600;
  const marginX = isRare ? (isMobile ? 16 : 90) : (isMobile ? 45 : 110);
  const marginY = isMobile ? 70 : 100;
  const safeWidth = isRare ? (isMobile ? 270 : 420) : (isMobile ? 130 : 180);

  el.style.left = `${marginX + Math.random() * Math.max(10, window.innerWidth - marginX * 2 - safeWidth)}px`;
  el.style.top = `${marginY + Math.random() * Math.max(40, window.innerHeight - marginY * 2)}px`;
  document.body.appendChild(el);

  setTimeout(() => el.remove(), isRare ? 4550 : 1080);
}

// Tentativo glitch standard (ogni 3.5s)
setInterval(() => {
  if (isMainAnimationRunning) return;
  if (Math.random() < glitchChance) {
    spawnSubliminalGlitch(false);
    glitchChance = 0.01;
  } else {
    glitchChance = Math.min(0.45, glitchChance + 0.02);
  }
}, 3500);

// Tentativo glitch raro "sei la mia principessa" (ogni 3s, probabilità fissa 0.5%)
setInterval(() => {
  if (isMainAnimationRunning) return;
  if (Math.random() < 0.005) {
    spawnSubliminalGlitch(true);
  }
}, 3000);

function createBackgroundStars() {
  const starColors = ["#ffffff", "#5cc4ff", "#bae6fd", "#94a3b8"];
  const cols = 8, rows = 6;
  const cellW = 100 / cols, cellH = 100 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const star = document.createElement("div");
      star.classList.add("bg-star");
      const size = Math.floor(Math.random() * 12 + 10);
      const color = starColors[Math.floor(Math.random() * starColors.length)];
      star.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none"><path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="${color}"/></svg>`;
      star.style.left = (c * cellW + (Math.random() * 0.7 + 0.15) * cellW) + "vw";
      star.style.top = (r * cellH + (Math.random() * 0.7 + 0.15) * cellH) + "vh";
      star.style.animationDuration = (Math.random() * 2.5 + 2.2) + "s";
      star.style.animationDelay = (Math.random() * 3) + "s";
      document.body.appendChild(star);
    }
  }
}

function spawnShootingStar() {
  const comet = document.createElement("div");
  comet.classList.add("comet-wrapper");

  const w = window.innerWidth, h = window.innerHeight;
  const fromRight = Math.random() < 0.5;
  const startX = fromRight ? w + 180 : -180;
  const endX = fromRight ? -180 : w + 180;
  const startY = Math.random() * (h * 0.45) - 40;
  const endY = startY + (Math.random() * (h * 0.35) + h * 0.2);

  const deltaX = endX - startX, deltaY = endY - startY;
  const angleDeg = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
  const uid = Math.floor(Math.random() * 100000);

  comet.innerHTML = `<svg class="comet-svg" width="160" height="24" viewBox="0 0 160 24"><defs><linearGradient id="tailGrad-${uid}" x1="100%" y1="50%" x2="0%" y2="50%"><stop offset="0%" stop-color="#ffffff" stop-opacity="1"/><stop offset="22%" stop-color="#bae6fd" stop-opacity="0.85"/><stop offset="60%" stop-color="#5cc4ff" stop-opacity="0.35"/><stop offset="100%" stop-color="#5cc4ff" stop-opacity="0"/></linearGradient></defs><polygon points="0,12 148,7.5 152,12 148,16.5" fill="url(#tailGrad-${uid})"/><circle cx="95" cy="6" r="1.4" fill="#e0f2fe" opacity="0.8"/><circle cx="68" cy="17" r="1.2" fill="#bae6fd" opacity="0.6"/><circle cx="118" cy="16" r="1.5" fill="#ffffff" opacity="0.85"/><circle cx="148" cy="12" r="5" fill="#5cc4ff" opacity="0.45"/><circle cx="148" cy="12" r="3" fill="#ffffff"/><path d="M148 4 L149.3 10.7 L156 12 L149.3 13.3 L148 20 L146.7 13.3 L140 12 L146.7 10.7 Z" fill="#ffffff"/></svg>`;
  document.body.appendChild(comet);

  comet.animate(
    [
      { transform: `translate(${startX}px, ${startY}px) rotate(${angleDeg}deg)`, opacity: 0 },
      { transform: `translate(${startX + deltaX * 0.12}px, ${startY + deltaY * 0.12}px) rotate(${angleDeg}deg)`, opacity: 1, offset: 0.12 },
      { transform: `translate(${startX + deltaX * 0.88}px, ${startY + deltaY * 0.88}px) rotate(${angleDeg}deg)`, opacity: 1, offset: 0.88 },
      { transform: `translate(${endX}px, ${endY}px) rotate(${angleDeg}deg)`, opacity: 0 }
    ],
    { duration: 2900, easing: "linear", fill: "forwards" }
  ).onfinish = () => comet.remove();
}

createBackgroundStars();
setInterval(spawnShootingStar, 4200);
