const countdownContainer = document.getElementById("countdown-container");
const secretLock = document.getElementById("secret-lock");
const cdDays = document.getElementById("cd-days");
const cdHours = document.getElementById("cd-hours");
const cdMins = document.getElementById("cd-mins");
const cdSecs = document.getElementById("cd-secs");

const openNoteBtn = document.getElementById("open-note-btn");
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

const bgMusic = document.getElementById("bg-music");
const musicControls = document.getElementById("music-controls");
const musicToggle = document.getElementById("music-toggle");
const openJukeboxBtn = document.getElementById("open-jukebox-btn");
const openJukeboxTop = document.getElementById("open-jukebox-top");
const closeJukeboxBtn = document.getElementById("close-jukebox-btn");
const jukeboxModal = document.getElementById("jukebox-modal");
const songCards = document.querySelectorAll(".song-card");

let isReadingNote = false;
let hasSelectedSong = false;

// --- APERTURA / CHIUSURA LETTERA COMPLEANNO [ ??? ] ---
if (openNoteBtn && noteSection && closeNoteBtn) {
  openNoteBtn.addEventListener("click", () => {
    isReadingNote = true;
    countdownContainer.style.display = "none";
    noteSection.style.display = "flex";
  });

  closeNoteBtn.addEventListener("click", () => {
    isReadingNote = false;
    noteSection.style.display = "none";
    countdownContainer.style.display = "flex";
  });
}

// --- GESTIONE COUNTDOWN (1 Febbraio 2027 alle 22:00:00) ---
const unlockDate = new Date(2027, 1, 1, 22, 0, 0).getTime();
let timerInterval = null;

function unlockSite() {
  if (timerInterval) clearInterval(timerInterval);
  isReadingNote = false;
  if (countdownContainer) countdownContainer.style.display = "none";
  if (noteSection) noteSection.style.display = "none";
  envelopeContainer.style.display = "flex";
}

function updateCountdown() {
  const now = new Date().getTime();
  const distance = unlockDate - now;

  if (distance <= 0) {
    unlockSite();
    return;
  }

  if (!isReadingNote) {
    countdownContainer.style.display = "flex";
  }
  envelopeContainer.style.display = "none";

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((distance % (1000 * 60)) / 1000);

  cdDays.textContent = String(days).padStart(2, "0");
  cdHours.textContent = String(hours).padStart(2, "0");
  cdMins.textContent = String(mins).padStart(2, "0");
  cdSecs.textContent = String(secs).padStart(2, "0");
}

updateCountdown();
timerInterval = setInterval(updateCountdown, 1000);

// Trucco per TE: 5 clic veloci sul lucchetto sbloccano subito il sito
let lockClicks = 0;
let lockResetTimer = null;
if (secretLock) {
  secretLock.addEventListener("click", () => {
    lockClicks++;
    clearTimeout(lockResetTimer);
    lockResetTimer = setTimeout(() => { lockClicks = 0; }, 2000);

    if (lockClicks >= 5) {
      unlockSite();
    }
  });
}

// --- GESTIONE JUKEBOX 2x3 + CONTROLLI AUDIO ---
if (openJukeboxBtn && jukeboxModal) {
  openJukeboxBtn.addEventListener("click", () => {
    jukeboxModal.style.display = "flex";
  });
}

if (openJukeboxTop && jukeboxModal) {
  openJukeboxTop.addEventListener("click", () => {
    jukeboxModal.style.display = "flex";
  });
}

if (closeJukeboxBtn && jukeboxModal) {
  closeJukeboxBtn.addEventListener("click", () => {
    jukeboxModal.style.display = "none";
  });
}

const currentSongLabel = document.getElementById("current-song-label");
const eqBars = document.getElementById("eq-bars");
const topSongText = document.getElementById("top-song-text");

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
  if (topSongText) topSongText.textContent = `🎵 ${songName}`;
  if (eqBars) eqBars.classList.add("playing");
  if (musicControls) musicControls.style.display = "block";
  if (musicToggle) musicToggle.textContent = "⏸";
}

songCards.forEach((card, index) => {
  card.addEventListener("click", () => {
    playTrackByIndex(index);
  });
});

// Quando finisce una canzone, passa automaticamente alla successiva!
 // Quando finisce una canzone, ne sceglie una CASUALE diversa da quella appena finita!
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
    } else {
      bgMusic.pause();
      musicToggle.textContent = "▶";
      if (eqBars) eqBars.classList.remove("playing");
    }
  });
}

envelopeClickable.addEventListener("click", () => {
  envelopeContainer.style.display = "none";
  letter.style.display = "flex";
  if (musicControls) musicControls.style.display = "block";

  setTimeout(() => {
    letterWindow.classList.add("open");
  }, 50);

  if (!hasSelectedSong) {
    playTrackByIndex(0);
  }
});

// --- APERTURA BUSTA E PROPOSTA ---
const catNeutral = document.getElementById("cat-neutral");
const catSad = document.getElementById("cat-sad");
const catLove = document.getElementById("cat-love");

const preloadedMinionNo = document.getElementById("img-minion-no");
const preloadedMinionSi = document.getElementById("img-minion-si");

envelopeClickable.addEventListener("click", () => {
  envelopeContainer.style.display = "none";
  letter.style.display = "flex";
  if (musicControls) musicControls.style.display = "flex";

  setTimeout(() => {
    letterWindow.classList.add("open");
  }, 50);

  if (!hasSelectedSong) {
    songCards[0].classList.add("active");
    bgMusic.src = songCards[0].getAttribute("data-src");
    bgMusic.volume = 0.6;
    bgMusic.play().catch(() => {});
    hasSelectedSong = true;
    if (musicToggle) musicToggle.textContent = "⏸";
  }
});

function loadMinionPhoto(imgElement, fileName) {
  let step = 0;
  const htmlSrc = fileName === "minion"
    ? (preloadedMinionNo ? preloadedMinionNo.src : "immagini/minion.png")
    : (preloadedMinionSi ? preloadedMinionSi.src : "immagini/minions.png");

  const paths = [
    htmlSrc,
    `immagini/${fileName}.png`,
    `immagini/${fileName}.jpg`,
    `${fileName}.png`
  ];

  imgElement.onerror = function () {
    step++;
    if (step < paths.length) {
      this.src = paths[step];
    } else {
      this.onerror = null;
    }
  };

  imgElement.src = paths[0];
}
function spawnMinion(fileName) {
  const img = document.createElement("img");
  img.classList.add("popup-minion");
  loadMinionPhoto(img, fileName);

  const imgSize = window.innerWidth <= 600 ? 54 : 112;
  const margin = 14;
  const screenW = window.innerWidth;
  const screenH = window.innerHeight;

  const box = letterWindow.getBoundingClientRect();
  const safeLeft = box.left - imgSize - margin;
  const safeRight = box.right + margin;
  const safeTop = box.top - imgSize - margin;
  const safeBottom = box.bottom + margin;

  let x = margin;
  let y = margin;
  let foundValidSpot = false;

  for (let attempt = 0; attempt < 40; attempt++) {
    const candidateX = Math.floor(Math.random() * Math.max(10, screenW - imgSize - margin * 2)) + margin;
    const candidateY = Math.floor(Math.random() * Math.max(10, screenH - imgSize - margin * 2)) + margin;

    const outsideHorizontal = candidateX < safeLeft || candidateX > safeRight;
    const outsideVertical = candidateY < safeTop || candidateY > safeBottom;

    if (outsideHorizontal || outsideVertical) {
      x = candidateX;
      y = candidateY;
      foundValidSpot = true;
      break;
    }
  }

  if (!foundValidSpot) {
    x = Math.floor(Math.random() * Math.max(10, screenW - imgSize - margin * 2)) + margin;
    y = Math.random() < 0.5 ? margin : Math.max(margin, screenH - imgSize - margin);
  }

  img.style.left = `${x}px`;
  img.style.top = `${y}px`;
  document.body.appendChild(img);
}

const noPhrases = [
  "Sicura? 🥺",
  "Dai ripensaci...",
  "Error 404",
  "Sul serio?!",
  "Non ho parole"
];
let noClickCount = 0;
let yesScale = 1;

noBtn.addEventListener("click", () => {
  noClickCount++;

  catNeutral.style.display = "none";
  catSad.style.display = "inline-block";

  const phraseIndex = Math.min(noClickCount - 1, noPhrases.length - 1);
  noBtn.textContent = noPhrases[phraseIndex];

  if (noClickCount >= 5) {
    yesScale = 6.5;
  } else {
    yesScale += 0.45;
  }
  yesBtn.style.transform = `scale(${yesScale})`;

  for (let i = 0; i < noClickCount; i++) {
    setTimeout(() => {
      spawnMinion("minion");
    }, i * 90);
  }
});

function launchCelebration() {
  const shapes = ["🩶", "🩶", "🩵", "■", "✦"];
  const colors = ["#64748b", "#94a3b8", "#5cc4ff", "#7dd3fc", "#475569"];

  for (let i = 0; i < 65; i++) {
    setTimeout(() => {
      const piece = document.createElement("div");
      piece.classList.add("confetti-piece");
      piece.textContent = shapes[Math.floor(Math.random() * shapes.length)];
      piece.style.color = colors[Math.floor(Math.random() * colors.length)];
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.fontSize = (Math.random() * 14 + 14) + "px";

      const duration = Math.random() * 2 + 2.2;
      piece.style.animationDuration = duration + "s";
      document.body.appendChild(piece);

      setTimeout(() => piece.remove(), duration * 1000);
    }, i * 35);
  }
}

yesBtn.addEventListener("click", () => {
  title.textContent = "LESSSSGOOOOO! 🩶";

  catNeutral.style.display = "none";
  catSad.style.display = "none";
  catLove.style.display = "inline-block";
  document.getElementById("cat-stage").classList.add("final-cat");

  buttons.style.display = "none";
  finalText.style.display = "block";
  if (vipPass) vipPass.style.display = "block";
    const wishForm = document.getElementById("wish-form");
  if (wishForm) wishForm.style.display = "flex";

  setTimeout(() => {
    const allMinions = Array.from(document.querySelectorAll(".popup-minion"));
    const box = letterWindow.getBoundingClientRect();
    const isMobile = window.innerWidth <= 600;
    const imgSize = isMobile ? 54 : 112;
    const margin = 8;

    if (allMinions.length > 0) {
      if (isMobile && allMinions.length > 10) {
        allMinions.slice(10).forEach((extra) => extra.remove());
      }

      const activeMinions = isMobile ? allMinions.slice(0, 10) : allMinions;
      const placedCoords = [];

      activeMinions.forEach((img, index) => {
        loadMinionPhoto(img, "minions");
        if (isMobile) {
          let bestX = margin;
          let bestY = margin;
          let foundSpot = false;

          const spaceTop = box.top - imgSize - margin;
          const spaceBottom = window.innerHeight - box.bottom - imgSize - margin;

          for (let attempt = 0; attempt < 50; attempt++) {
            const useTop = (index % 2 === 0 && spaceTop > margin) || spaceBottom <= margin;
            const maxX = Math.max(margin, window.innerWidth - imgSize - margin * 2);
            const candX = Math.floor(Math.random() * maxX) + margin;
            let candY = margin;

            if (useTop && spaceTop > margin) {
              candY = Math.floor(Math.random() * (spaceTop - margin + 1)) + margin;
            } else if (spaceBottom > 0) {
              candY = Math.floor(box.bottom + 6 + Math.random() * spaceBottom);
            }

            const tooClose = placedCoords.some(
              (p) => Math.abs(p.x - candX) < imgSize * 0.72 && Math.abs(p.y - candY) < imgSize * 0.72
            );

            if (!tooClose) {
              bestX = candX;
              bestY = candY;
              foundSpot = true;
              break;
            }
          }

          if (!foundSpot) {
            bestX = ((index * (imgSize + 10)) % Math.max(imgSize, window.innerWidth - imgSize - margin)) + margin;
            bestY = index % 2 === 0 ? margin : Math.min(window.innerHeight - imgSize - margin, box.bottom + 8);
          }

          placedCoords.push({ x: bestX, y: bestY });
          img.style.left = `${bestX}px`;
          img.style.top = `${bestY}px`;
        }
      });
    } else {
      for (let i = 0; i < 6; i++) {
        setTimeout(() => spawnMinion("minions"), i * 100);
      }
    }
  }, 60);

  launchCelebration();
});
 // --- INVIO RICHIESTE SPECIALI VIA EMAIL (WEB3FORMS) ---
const wishFormEl = document.getElementById("wish-form");
const wishSubmitBtn = document.getElementById("wish-submit-btn");
const wishStatus = document.getElementById("wish-status");

if (wishFormEl) {
  wishFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    wishSubmitBtn.disabled = true;
    wishSubmitBtn.textContent = "Invio in corso...";

    const formData = new FormData(wishFormEl);

    try {
      const response = await fetch("https://web3forms.com", {
        method: "POST",
        body: formData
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
      wishStatus.textContent = "Connessione assente, riprova!";
      wishSubmitBtn.disabled = false;
      wishSubmitBtn.textContent = "Invia richiesta 💌";
    }
  });
}

// --- STELLE LUMINOSE UNIFORMI + COMETE ---
function createBackgroundStars() {
  const starColors = ["#ffffff", "#5cc4ff", "#bae6fd", "#94a3b8"];
  const cols = 8;
  const rows = 6;
  const cellW = 100 / cols;
  const cellH = 100 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const star = document.createElement("div");
      star.classList.add("bg-star");

      const size = Math.floor(Math.random() * 12 + 10);
      const color = starColors[Math.floor(Math.random() * starColors.length)];

      star.innerHTML = `
        <svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none">
          <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="${color}"/>
        </svg>
      `;

      const leftPos = c * cellW + (Math.random() * 0.7 + 0.15) * cellW;
      const topPos = r * cellH + (Math.random() * 0.7 + 0.15) * cellH;

      star.style.left = leftPos + "vw";
      star.style.top = topPos + "vh";
      star.style.animationDuration = (Math.random() * 2.5 + 2.2) + "s";
      star.style.animationDelay = (Math.random() * 3) + "s";
      document.body.appendChild(star);
    }
  }
}

function spawnShootingStar() {
  const comet = document.createElement("div");
  comet.classList.add("comet-wrapper");

  const w = window.innerWidth;
  const h = window.innerHeight;
  const fromRight = Math.random() < 0.5;

  const startX = fromRight ? w + 180 : -180;
  const endX = fromRight ? -180 : w + 180;
  const startY = Math.random() * (h * 0.45) - 40;
  const endY = startY + (Math.random() * (h * 0.35) + h * 0.2);

  const deltaX = endX - startX;
  const deltaY = endY - startY;
  const angleDeg = Math.atan2(deltaY, deltaX) * (180 / Math.PI);

  const uid = Math.floor(Math.random() * 100000);
  comet.innerHTML = `
    <svg class="comet-svg" width="160" height="24" viewBox="0 0 160 24">
      <defs>
        <linearGradient id="tailGrad-${uid}" x1="100%" y1="50%" x2="0%" y2="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
          <stop offset="22%" stop-color="#bae6fd" stop-opacity="0.85" />
          <stop offset="60%" stop-color="#5cc4ff" stop-opacity="0.35" />
          <stop offset="100%" stop-color="#5cc4ff" stop-opacity="0" />
        </linearGradient>
      </defs>
      <polygon points="0,12 148,7.5 152,12 148,16.5" fill="url(#tailGrad-${uid})" />
      <circle cx="95" cy="6" r="1.4" fill="#e0f2fe" opacity="0.8" />
      <circle cx="68" cy="17" r="1.2" fill="#bae6fd" opacity="0.6" />
      <circle cx="118" cy="16" r="1.5" fill="#ffffff" opacity="0.85" />
      <circle cx="148" cy="12" r="5" fill="#5cc4ff" opacity="0.45" />
      <circle cx="148" cy="12" r="3" fill="#ffffff" />
      <path d="M148 4 L149.3 10.7 L156 12 L149.3 13.3 L148 20 L146.7 13.3 L140 12 L146.7 10.7 Z" fill="#ffffff" />
    </svg>
  `;

  document.body.appendChild(comet);

  const duration = 2900;
  const anim = comet.animate(
    [
      { transform: `translate(${startX}px, ${startY}px) rotate(${angleDeg}deg)`, opacity: 0 },
      { transform: `translate(${startX + deltaX * 0.12}px, ${startY + deltaY * 0.12}px) rotate(${angleDeg}deg)`, opacity: 1, offset: 0.12 },
      { transform: `translate(${startX + deltaX * 0.88}px, ${startY + deltaY * 0.88}px) rotate(${angleDeg}deg)`, opacity: 1, offset: 0.88 },
      { transform: `translate(${endX}px, ${endY}px) rotate(${angleDeg}deg)`, opacity: 0 }
    ],
    {
      duration: duration,
      easing: "linear",
      fill: "forwards"
    }
  );

  anim.onfinish = () => comet.remove();
}

createBackgroundStars();
setInterval(spawnShootingStar, 4200);
