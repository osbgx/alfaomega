// ALFAOMEGA — animaciones (GSAP + ScrollTrigger + SplitText, Lenis en escritorio)
// Solo corre si <html> tiene .anim (JS activo y sin "reducir movimiento").
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

const root = document.documentElement;

type Kind = 'up' | 'left' | 'right' | 'zoom' | 'flip';
const FROM: Record<Kind, gsap.TweenVars> = {
  up: { y: 90 },
  left: { x: -140, rotate: -4 },
  right: { x: 140, rotate: 4 },
  zoom: { scale: 0.75 },
  flip: { rotateX: -80, y: 60, transformPerspective: 1000, transformOrigin: '50% 0%' },
};
const EASE: Record<Kind, string> = {
  up: 'power3.out', left: 'power3.out', right: 'power3.out', zoom: 'back.out(1.5)', flip: 'power3.out',
};

function init() {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const fine = matchMedia('(pointer: fine)').matches;

  // ── Scroll suave (solo mouse/trackpad; en táctil se deja el scroll nativo) ──
  if (fine) {
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -110 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  hero();
  titles();
  entrances();
  sections();
  progressBar();

  // los estados iniciales ya están fijados inline: se quita el ocultado por CSS
  (window as unknown as { __animReady: boolean }).__animReady = true;
  root.classList.replace('anim', 'anim-ready');
}

// ── HERO: secuencia de entrada + parallax al salir ──
function hero() {
  const el = document.querySelector<HTMLElement>('.hero');
  if (!el) return;
  const q = gsap.utils.selector(el);

  const btns = q('.hero-ctas .btn');
  gsap.set(btns, { transition: 'none' });
  const tl = gsap.timeline({
    defaults: { ease: 'power4.out' },
    onComplete: () => { gsap.set(btns, { clearProps: 'transition' }); if (matchMedia('(pointer: fine)').matches) magnetic(); },
  });
  tl.from(q('.hero-grid'), { autoAlpha: 0, scale: 1.2, duration: 2, ease: 'power2.out' }, 0)
    .from(q('.hero-omega-1'), { autoAlpha: 0, scale: 0.4, rotate: -70, duration: 2 }, 0)
    .from(q('.hero-omega-2'), { autoAlpha: 0, scale: 0.4, rotate: 50, duration: 2 }, 0.15)
    .from(q('.eyebrow'), { autoAlpha: 0, y: 24, letterSpacing: '0.7em', duration: 1.3 }, 0.2)
    .from(q('.l1'), { autoAlpha: 0, yPercent: 70, clipPath: 'inset(0% 0% 100% 0%)', duration: 1.2 }, 0.35)
    .from(q('.l2'), { autoAlpha: 0, yPercent: 70, clipPath: 'inset(0% 0% 100% 0%)', duration: 1.2 }, 0.55)
    .from(q('.hero-lead'), { autoAlpha: 0, y: 34, filter: 'blur(12px)', duration: 1.1 }, 0.8)
    .from(q('.hero-ctas .btn'), { autoAlpha: 0, y: 34, scale: 0.8, duration: 1, ease: 'back.out(1.8)', stagger: 0.14 }, 0.95)
    .from(q('.hero-scroll'), { autoAlpha: 0, y: -14, duration: 0.8 }, 1.4);
  // contenedores sin animación propia: visibles (sus hijos ya quedaron en estado inicial)
  gsap.set([q('h1'), q('.hero-ctas')], { autoAlpha: 1 });

  gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
    .to(q('.hero-inner'), { y: 180, autoAlpha: 0, ease: 'none' }, 0)
    .to(q('.hero-omega-1'), { yPercent: -45, ease: 'none' }, 0)
    .to(q('.hero-omega-2'), { yPercent: 40, ease: 'none' }, 0)
    .to(q('.hero-grid'), { y: 90, ease: 'none' }, 0);
}

// ── TÍTULOS: letra por letra con giro 3D, y luego se dibuja la línea ──
function titles() {
  const heads = gsap.utils.toArray<HTMLElement>('[data-split]');
  gsap.set(heads, { autoAlpha: 0 });
  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  fontsReady.then(() => heads.forEach((h) => {
    gsap.set(h, { autoAlpha: 1, perspective: 700 });
    const split = SplitText.create(h, { type: 'words,chars', tag: 'span' });
    gsap.set(split.chars, { autoAlpha: 0, yPercent: 120, rotateX: -90, transformOrigin: '50% 100%' });
    ScrollTrigger.create({
      trigger: h, start: 'top 88%', once: true,
      onEnter: () => {
        gsap.to(split.chars, {
          autoAlpha: 1, yPercent: 0, rotateX: 0, duration: 1, ease: 'power4.out', stagger: 0.028,
        });
        gsap.delayedCall(0.5, () => h.classList.add('line-in'));
      },
    });
  })).then(() => ScrollTrigger.refresh());
}

// ── ENTRADAS: [data-anim] y los hijos de [data-stagger], en tandas escalonadas ──
function entrances() {
  const items = gsap.utils
    .toArray<HTMLElement>('[data-anim]:not([data-stagger]), [data-stagger] > *')
    .filter((el) => !el.matches('[data-split]') && !el.closest('.hero'));

  items.forEach((el) => {
    const kind = (el.dataset.anim || el.parentElement?.dataset.anim || 'up') as Kind;
    el.dataset.kind = kind in FROM ? kind : 'up';
    // transition:none mientras anima: las transiciones CSS de transform pelearían con GSAP
    gsap.set(el, { ...FROM[el.dataset.kind as Kind], autoAlpha: 0, transition: 'none' });
  });

  ScrollTrigger.batch(items, {
    start: 'top 90%', once: true, interval: 0.12,
    onEnter: (batch) => {
      const els = batch as HTMLElement[];
      (Object.keys(FROM) as Kind[]).forEach((kind) => {
        const group = els.filter((e) => e.dataset.kind === kind);
        if (!group.length) return;
        gsap.to(group, {
          x: 0, y: 0, rotate: 0, rotateX: 0, scale: 1, autoAlpha: 1,
          duration: 1.15, ease: EASE[kind], stagger: 0.13, overwrite: true,
          // al terminar se limpian los estilos inline para que los hovers CSS funcionen
          clearProps: 'transform,opacity,visibility,transition',
        });
      });
      // detalles internos que entran después de su tarjeta
      const icons = els.map((e) => e.querySelector('.service-icon, .tool-card-icon')).filter(Boolean);
      if (icons.length) gsap.from(icons, { scale: 0, rotate: -180, duration: 1, ease: 'back.out(2)', stagger: 0.13, delay: 0.35, clearProps: 'transform' });
      const nums = els.map((e) => e.querySelector('.step-num')).filter(Boolean);
      if (nums.length) gsap.from(nums, { autoAlpha: 0, x: -40, duration: 0.9, ease: 'power3.out', stagger: 0.13, delay: 0.4, clearProps: 'all' });
      const marks = els.map((e) => e.querySelector('.pillar-mark')).filter(Boolean);
      if (marks.length) gsap.from(marks, { rotate: -315, scale: 0, duration: 1.1, ease: 'back.out(2)', stagger: 0.13, delay: 0.25, clearProps: 'transform' });
    },
  });
}

// ── SECCIONES OSCURAS: se despliegan desde una tarjeta redondeada al hacer scroll ──
function sections() {
  gsap.utils.toArray<HTMLElement>('.method, .contact').forEach((sec) => {
    gsap.fromTo(sec,
      { clipPath: 'inset(8% 5% 0% 5% round 32px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 20%', scrub: true } });
  });
}

// ── BOTONES MAGNÉTICOS: siguen levemente al cursor ──
function magnetic() {
  document.querySelectorAll<HTMLElement>('.hero-ctas .btn, .section-cta .btn, .contact-side .btn, .nav-desktop .btn, .footer-actions .btn')
    .forEach((btn) => {
      if (btn.dataset.magnetic) return;
      btn.dataset.magnetic = '1';
      btn.style.transitionProperty = 'background, color, border-color';
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.45);
      });
      btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
}

// ── BARRA DE PROGRESO de lectura ──
function progressBar() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
}

// ── arranque (al final: las constantes de arriba ya están definidas) ──
if (root.classList.contains('anim')) {
  try { init(); }
  catch (err) {
    // ante cualquier fallo, se muestra todo sin animación
    root.classList.remove('anim', 'anim-ready');
    gsap.set('[data-anim], [data-stagger] > *, [data-split], .hero-inner > *, .hero-omega, .hero-grid, .hero-scroll', { clearProps: 'all' });
    console.error(err);
  }
}
