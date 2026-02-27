/* ============================================================
   ITZFIZZ — Hero Scroll Animation
   script.js
   ============================================================
   Sections:
     1. GSAP Setup
     2. Progress Bar
     3. Build Headline Characters
     4. Intro (Load) Animations
     5. Scroll-Driven Animation
     6. Below-Hero Reveal
   ============================================================ */


/* ── 1. GSAP SETUP ─────────────────────────────────────────── */
gsap.registerPlugin(ScrollTrigger);


/* ── 2. PROGRESS BAR ───────────────────────────────────────── */
/* Updates the thin top bar width based on how far user has scrolled */

const progressBar = document.getElementById('progress');

window.addEventListener('scroll', () => {
  const scrolled    = window.scrollY;
  const totalHeight = document.body.scrollHeight - window.innerHeight;
  const percentage  = (scrolled / totalHeight) * 100;

  progressBar.style.width = percentage + '%';
}, { passive: true });


/* ── 3. BUILD HEADLINE CHARACTERS ──────────────────────────── */
/*
  The headline "WELCOME ITZFIZZ" is split into individual characters.
  Each character is wrapped in:
    <span class="ch">
      <span class="ch-inner">W</span>
    </span>
  This lets GSAP stagger-animate each letter independently.
*/

const headlineEl = document.getElementById('headline');

const WORD_1 = 'WELCOME';
const WORD_2 = 'ITZFIZZ';

/**
 * Converts a string into stagger-ready character spans.
 * @param {string}  text       - The word to split
 * @param {string}  extraClass - Optional extra CSS class on outer span
 * @returns {string}           - HTML string of character spans
 */
function buildCharSpans(text, extraClass = '') {
  return [...text].map(char => `
    <span class="ch ${extraClass}" aria-hidden="true">
      <span class="ch-inner">${char}</span>
    </span>
  `).join('');
}

// Inject both words + a visual gap between them
headlineEl.innerHTML =
  buildCharSpans(WORD_1) +
  // Non-breaking space as gap (letter-spacing handles visual separation)
  '<span class="ch" style="width:0.55em; display:inline-block;"></span>' +
  buildCharSpans(WORD_2, 'hl-accent');


/* ── 4. INTRO (LOAD) ANIMATIONS ────────────────────────────── */
/*
  Runs once when the page loads.
  Order: nav → headline chars → rule → car → stats → scroll hint
  All animations use transform & opacity — no layout reflow.
*/

const introTimeline = gsap.timeline({
  defaults: { ease: 'power3.out' },
  delay: 0.1,
});

// 4a. Top navigation fades in
introTimeline.to('#topbar', {
  opacity:  1,
  duration: 0.7,
}, 0);

// 4b. Headline letters slide up one by one (staggered)
introTimeline.to('.ch-inner', {
  y:        0,
  opacity:  1,
  duration: 0.75,
  stagger:  { each: 0.042, from: 'start' },
  ease:     'power4.out',
}, 0.25);

// 4c. Accent rule expands under the headline
introTimeline.to('#hlRule', {
  width:    '180px',
  duration: 0.8,
  ease:     'power2.out',
}, 0.6);

// 4d. Car fades in and scales up from slightly below
introTimeline.fromTo('#carWrap',
  { opacity: 0, scale: 0.82, y: 30 },
  { opacity: 1, scale: 1,    y: 0,  duration: 1.1, ease: 'back.out(1.2)' },
  0.4
);

// 4e. Stats appear one by one (staggered)
introTimeline.to('.stat', {
  opacity:  1,
  y:        0,
  duration: 0.6,
  stagger:  0.14,
  ease:     'power2.out',
}, 1.0);

// 4f. Scroll hint appears last
introTimeline.to('#scrollHint', {
  opacity:  1,
  duration: 0.5,
}, 1.6);


/* ── 5. SCROLL-DRIVEN ANIMATION ─────────────────────────────── */
/*
  Core feature: car responds to scroll PROGRESS (0 → 1), not time.
  ScrollTrigger's "scrub" option ties animation to scroll position
  and adds natural inertia (higher value = more lag/smoothness).

  All transforms applied via gsap.set() using transform properties
  only — no width, height, top, left, etc. — zero layout reflow.
*/

const carWrap = document.getElementById('carWrap');

ScrollTrigger.create({
  trigger: '#pin-spacer',     // the tall scroll spacer
  start:   'top top',         // animation starts when spacer hits top of viewport
  end:     'bottom bottom',   // ends when spacer bottom hits bottom of viewport
  scrub:   1.8,               // scroll-linked inertia (higher = smoother lag)

  onUpdate(self) {
    const p = self.progress;  // scroll progress: 0 (top) → 1 (bottom)

    /* ── Car Movement ──────────────────────────────────────────
       Y:     car "drives forward" — moves up through the frame
       Scale: bell-curve via sine — grows mid-journey then shrinks
       Rotation: sinusoidal drift — simulates taking a curve
       X:     subtle lateral sway
    ──────────────────────────────────────────────────────────── */

    const carY     = gsap.utils.interpolate(80, -360, p);
    const bellCurve = Math.sin(p * Math.PI);             // 0 → 1 → 0 arc
    const carScale = 1 + bellCurve * 0.28;
    const carRot   = 15 * Math.sin(p * Math.PI * 1.8);
    const carX     = 30 * Math.sin(p * Math.PI * 2.2);

    gsap.set(carWrap, {
      y:        carY,
      scale:    carScale,
      rotation: carRot,
      x:        carX,
    });

    /* ── Parallax Layers ───────────────────────────────────────
       Headline drifts upward + fades as you scroll
       Stats drift downward + fade (opposite direction)
    ──────────────────────────────────────────────────────────── */

    const fadeOut = Math.min(1, p * 2.5);   // fades to 0 by ~40% scroll

    gsap.set('#headlineWrap', {
      y:       gsap.utils.interpolate(0, -80, p),
      opacity: gsap.utils.interpolate(1, 0, fadeOut),
    });

    gsap.set('#statsWrap', {
      y:       gsap.utils.interpolate(0, 50, p),
      opacity: gsap.utils.interpolate(1, 0, fadeOut),
    });

    /* ── Wheel Spin Speed ──────────────────────────────────────
       Spins faster as scroll progress increases
    ──────────────────────────────────────────────────────────── */

    const spinDuration = Math.max(0.3, 3.5 - p * 5);
    document.querySelectorAll('.wheel-spokes').forEach(spoke => {
      spoke.style.animationDuration = spinDuration + 's';
    });

    /* ── Glow Pulse ────────────────────────────────────────────
       Glow behind car expands at midpoint of scroll
    ──────────────────────────────────────────────────────────── */

    gsap.set('.car-glow', {
      opacity: 0.1 + bellCurve * 0.18,
      scale:   1   + bellCurve * 0.5,
    });

    /* ── Hide scroll hint ──────────────────────────────────────
       Once user has started scrolling, hide the hint
    ──────────────────────────────────────────────────────────── */

    if (p > 0.04) {
      gsap.set('#scrollHint', { opacity: 0 });
    }
  },
});


/* ── 6. BELOW-HERO REVEAL ──────────────────────────────────── */
/*
  The section below the hero fades in + slides up when it
  enters the viewport for the first time.
*/

ScrollTrigger.create({
  trigger: '#below-hero',
  start:   'top 80%',
  once:    true,               // only fires once

  onEnter() {
    gsap.to('#belowInner', {
      opacity:  1,
      y:        0,
      duration: 1.1,
      ease:     'power3.out',
    });
  },
});