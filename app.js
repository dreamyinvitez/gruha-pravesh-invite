// Add host names here when they are ready. Leave as an empty string to omit the host line.
const HOST_NAMES = "";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hostLine = document.getElementById("hostLine");
if (HOST_NAMES.trim()) {
  document.getElementById("hostNames").textContent = HOST_NAMES.trim();
  hostLine.hidden = false;
}

const typewriterLines = [...document.querySelectorAll("[data-typewriter]")];
let typingEnd = 0.42;
if (!reducedMotion) {
  document.body.classList.add("typing");
  typewriterLines.forEach((line) => {
    const characters = Array.from(line.textContent);
    line.textContent = "";
    characters.forEach((character, index) => {
      const span = document.createElement("span");
      span.className = "type-character";
      span.textContent = character === " " ? "\u00a0" : character;
      span.style.animationDelay = `${typingEnd + index * 0.045}s`;
      line.append(span);
    });
    typingEnd += characters.length * 0.045 + 0.12;
  });
  [".cover-subtitle", "#openInvitation", ".cover-date"].forEach((selector, index) => {
    window.setTimeout(() => document.querySelector(selector)?.classList.add("copy-visible"), (typingEnd + index * 0.28) * 1000);
  });
  window.setTimeout(() => document.body.classList.remove("typing"), (typingEnd + 1) * 1000);
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.16 });
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

const petalField = document.querySelector(".petal-field");
function makePetal() {
  if (reducedMotion || document.hidden || petalField.childElementCount > 18) return;
  const petal = document.createElement("span");
  petal.className = "petal";
  petal.style.left = `${Math.random() * 100}%`;
  petal.style.setProperty("--drift", `${Math.round(Math.random() * 120 - 60)}px`);
  petal.style.animationDuration = `${7 + Math.random() * 6}s`;
  petal.style.opacity = `${0.35 + Math.random() * 0.45}`;
  petalField.appendChild(petal);
  window.setTimeout(() => petal.remove(), 13500);
}
function makePetals(count) {
  for (let i = 0; i < count; i++) window.setTimeout(makePetal, i * 45);
}
if (!reducedMotion) {
  makePetals(8);
  window.setInterval(makePetal, 1050);
}

document.getElementById("openInvitation").addEventListener("click", () => {
  if (document.body.classList.contains("opening")) return;
  document.body.classList.add("opening");
  if (!reducedMotion) makePetals(26);
  window.setTimeout(() => {
    document.getElementById("invitation").scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" });
  }, reducedMotion ? 0 : 430);
  window.setTimeout(() => document.body.classList.remove("opening"), reducedMotion ? 20 : 1250);
});

const soundToggle = document.getElementById("soundToggle");
const audio = document.getElementById("ceremonySong");
audio.autoplay = true;
audio.preload = "auto";
audio.loop = true;
audio.volume = 0.45;
let musicEnabled = false;
function setMusicState(enabled, blocked = false) {
  musicEnabled = enabled;
  soundToggle.classList.toggle("playing", enabled);
  soundToggle.querySelector(".sound-label").textContent = enabled ? "Music on" : (blocked ? "Tap for music" : "Music off");
  soundToggle.title = enabled ? "Turn ceremony music off" : "Turn ceremony music on";
  soundToggle.setAttribute("aria-label", soundToggle.title);
}
soundToggle.addEventListener("click", async () => {
  if (musicEnabled) {
    audio.pause();
    setMusicState(false);
    return;
  }
  try {
    await audio.play();
    setMusicState(true);
  } catch {
    setMusicState(false, true);
  }
});
audio.play().then(() => setMusicState(true)).catch(() => setMusicState(false, true));
function startMusicOnFirstInteraction(event) {
  if (musicEnabled || event.target.closest?.("#soundToggle")) return;
  audio.play().then(() => setMusicState(true)).catch(() => setMusicState(false, true));
}
document.addEventListener("pointerdown", startMusicOnFirstInteraction, { once: true, passive: true });
document.addEventListener("keydown", startMusicOnFirstInteraction, { once: true });
