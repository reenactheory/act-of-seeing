/* ============================================
   THE ACT OF SEEING — interactions
   ============================================ */

// ---------- CUSTOM CURSOR ----------
const cursor = document.querySelector(".cursor-target");
const coordsEl = document.getElementById("cursor-coords");
let mx = window.innerWidth / 2;
let my = window.innerHeight / 2;
let cx = mx, cy = my;

window.addEventListener("mousemove", (e) => {
  mx = e.clientX;
  my = e.clientY;
  if (coordsEl) {
    coordsEl.textContent =
      String(Math.round(mx)).padStart(4, "0") +
      " · " +
      String(Math.round(my)).padStart(4, "0");
  }
});

function tickCursor() {
  // smooth easing
  cx += (mx - cx) * 0.22;
  cy += (my - cy) * 0.22;
  if (cursor) cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
  requestAnimationFrame(tickCursor);
}
tickCursor();

document.addEventListener("mouseleave", () => {
  if (cursor) cursor.style.opacity = "0";
});
document.addEventListener("mouseenter", () => {
  if (cursor) cursor.style.opacity = "1";
});

// hide native cursor on touch
if (matchMedia("(pointer: coarse)").matches) {
  document.body.style.cursor = "auto";
  if (cursor) cursor.style.display = "none";
}

// ---------- SECTION OBSERVER ----------
const themes = document.querySelectorAll(".theme");
const navLinks = document.querySelectorAll(".masthead-nav a");
const sideLinks = document.querySelectorAll(".side-index a");
const body = document.body;

const sectionState = {
  awareness: false,
  blindness: false,
  surveillance: false,
  focus: false,
  imagination: false,
};

const themeClassMap = {
  awareness: "is-awareness",
  blindness: "is-blindness",
  surveillance: "is-surveillance",
  focus: "is-focus",
  imagination: "is-imagination",
};

function setActiveNav(id) {
  navLinks.forEach((a) => {
    a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
  });
  sideLinks.forEach((a) => {
    a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const el = entry.target;
      const id = el.id;
      if (entry.isIntersecting && entry.intersectionRatio > 0.35) {
        el.classList.add("is-active");
        // set body mood class
        Object.values(themeClassMap).forEach((c) => body.classList.remove(c));
        if (themeClassMap[id]) body.classList.add(themeClassMap[id]);
        setActiveNav(id);
      }
    });
  },
  { threshold: [0, 0.35, 0.6, 0.85] }
);

themes.forEach((t) => observer.observe(t));

// when nothing is active (hero / colophon), strip mood class
const hero = document.querySelector(".hero");
if (hero) {
  const heroObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio > 0.4) {
          Object.values(themeClassMap).forEach((c) => body.classList.remove(c));
          setActiveNav("");
        }
      });
    },
    { threshold: [0.4] }
  );
  heroObs.observe(hero);
}

// ---------- SURVEILLANCE: cursor tracking → CSS vars ----------
const surveillance = document.getElementById("surveillance");
const focusSection = document.getElementById("focus");

function updateCursorVars(e) {
  const x = e.clientX;
  const y = e.clientY;

  // Surveillance: mask follows cursor
  if (surveillance && surveillance.classList.contains("is-active")) {
    const rect = surveillance.getBoundingClientRect();
    const px = ((x - rect.left) / rect.width) * 100;
    const py = ((y - rect.top) / rect.height) * 100;
    surveillance.style.setProperty("--mx", px + "%");
    surveillance.style.setProperty("--my", py + "%");
  }

  // Focus: spotlight follows cursor
  if (focusSection && focusSection.classList.contains("is-active")) {
    const rect = focusSection.getBoundingClientRect();
    const px = ((x - rect.left) / rect.width) * 100;
    const py = ((y - rect.top) / rect.height) * 100;
    const vignette = focusSection.querySelector(".focus-vignette");
    if (vignette) {
      vignette.style.setProperty("--mx", px + "%");
      vignette.style.setProperty("--my", py + "%");
    }
  }
}
window.addEventListener("mousemove", updateCursorVars);

// ---------- IMAGINATION PARTICLES ----------
const particlesContainer = document.querySelector(".particles");
if (particlesContainer) {
  const shapes = ["", "shape-line", "shape-ring"];
  const count = 60;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.classList.add("particle");
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    if (shape) p.classList.add(shape);
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const size = 1 + Math.random() * 3;
    p.style.left = x + "%";
    p.style.top = y + "%";
    if (!shape) {
      p.style.width = size + "px";
      p.style.height = size + "px";
    }
    const dur = 8 + Math.random() * 10;
    const delay = Math.random() * 6;
    p.style.animation = `float ${dur}s ease-in-out ${delay}s infinite alternate, fade ${dur * 1.2}s ease-in-out ${delay}s infinite`;
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    particlesContainer.appendChild(p);
  }
}

// inject particle keyframes once
const styleEl = document.createElement("style");
styleEl.textContent = `
@keyframes float {
  0%   { transform: translate(0,0) rotate(0deg); }
  50%  { transform: translate(${rand(-30, 30)}px, ${rand(-40, 40)}px) rotate(${rand(-30, 30)}deg); }
  100% { transform: translate(${rand(-60, 60)}px, ${rand(-80, 80)}px) rotate(${rand(-60, 60)}deg); }
}
@keyframes fade {
  0%, 100% { opacity: 0; }
  30%, 70% { opacity: 0.7; }
}
`;
document.head.appendChild(styleEl);
function rand(a, b) { return a + Math.random() * (b - a); }

// ---------- TYPE-HOVER NUDGE FOR HERO TITLE ----------
const heroEye = document.querySelector(".hero-eye-svg");
if (heroEye) {
  window.addEventListener("mousemove", (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    const pupil = heroEye.querySelector("svg .eye-pupil");
    // svg use does not expose internals; do nothing if not found
    if (!pupil) {
      heroEye.style.transform = `translate(${dx * 6}px, ${dy * 4}px) scale(1)`;
    }
  });
}

// ---------- RETURN TO TOP ----------
const returnBtn = document.querySelector(".colo-bottom span:last-child");
if (returnBtn) {
  returnBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ---------- SECTION FLASH TRANSITION (anchor clicks) ----------
const flash = document.createElement("div");
flash.className = "flash";
document.body.appendChild(flash);

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const href = a.getAttribute("href");
    if (!href || href === "#") return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    flash.classList.add("show");
    setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => flash.classList.remove("show"), 320);
    }, 240);
  });
});

// ---------- SCROLL-DRIVEN AWARENESS EYE OPEN ----------
const awarenessEye = document.querySelector(".awareness-eye");
if (awarenessEye) {
  const lidTop = awarenessEye.querySelector(".aw-lid-top");
  const lidBot = awarenessEye.querySelector(".aw-lid-bot");
  // we use both class-based reveal AND scroll-tied easing for the iris scale
  window.addEventListener("scroll", () => {
    const sec = document.getElementById("awareness");
    if (!sec) return;
    const rect = sec.getBoundingClientRect();
    const h = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (h - rect.top) / (h + rect.height)));
    awarenessEye.style.setProperty("--p", progress.toFixed(3));
  }, { passive: true });
}
