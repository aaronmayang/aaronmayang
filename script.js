const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('.site-nav');
const depthValue = document.querySelector('#depth-value');
const depthLine = document.querySelector('#depth-line');
const depthSections = [...document.querySelectorAll('.depth-section')];
const hero = document.querySelector('.hero');
const themeToggle = document.querySelector('.theme-toggle');
const themeLabel = document.querySelector('.theme-toggle__label');
const sun = document.querySelector('.sun');
const nameHeading = document.querySelector('.hero h1');
const nameLetters = [...document.querySelectorAll('.name-line i')];
const diveLink = document.querySelector('.dive-link');
const aboutSection = document.querySelector('#about');
const cursorOrb = document.querySelector('.cursor-orb');
const cursorLabel = cursorOrb?.querySelector('span');
const diveNavLinks = [...document.querySelectorAll('.dive-nav a')];
const projectCards = [...document.querySelectorAll('.project-card')];
const radarPoints = [...document.querySelectorAll('.radar-point')];
const marineActors = [...document.querySelectorAll('.marine-creature, .fish-school')];
const skillCloud = document.querySelector('.skill-cloud');
let themeAnimationTimer;
let sunAnimation;
let descentTimer;

nameLetters.forEach((letter, index) => {
  letter.style.setProperty('--wave-order', index);
});

diveLink.addEventListener('click', (event) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  event.preventDefault();
  const root = document.documentElement;
  if (root.classList.contains('is-descending')) return;

  window.clearTimeout(descentTimer);
  nameLetters.forEach((letter) => {
    letter.style.removeProperty('--hover-y');
    letter.style.removeProperty('--hover-rotate');
    letter.style.removeProperty('--hover-scale');
  });
  cursorOrb?.classList.remove('is-active');
  root.classList.add('is-descending');

  window.setTimeout(() => {
    history.pushState(null, '', '#about');
    aboutSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 820);

  descentTimer = window.setTimeout(() => {
    root.classList.remove('is-descending');
  }, 2100);
});

if (window.matchMedia('(pointer: fine)').matches && cursorOrb) {
  let cursorFrame = 0;
  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener('pointermove', (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (cursorFrame) return;

    cursorFrame = window.requestAnimationFrame(() => {
      cursorFrame = 0;
      cursorOrb.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
    });
  }, { passive: true });

  document.querySelectorAll('[data-cursor]').forEach((element) => {
    element.addEventListener('pointerenter', () => {
      cursorLabel.textContent = element.dataset.cursor;
      cursorOrb.classList.add('is-active');
    });
    element.addEventListener('pointerleave', () => cursorOrb.classList.remove('is-active'));
  });
}

projectCards.forEach((card) => {
  let cardFrame = 0;
  let spotX = 50;
  let spotY = 50;

  card.addEventListener('pointermove', (event) => {
    const bounds = card.getBoundingClientRect();
    spotX = ((event.clientX - bounds.left) / bounds.width) * 100;
    spotY = ((event.clientY - bounds.top) / bounds.height) * 100;
    if (cardFrame) return;

    cardFrame = window.requestAnimationFrame(() => {
      cardFrame = 0;
      card.style.setProperty('--spot-x', `${spotX}%`);
      card.style.setProperty('--spot-y', `${spotY}%`);
    });
  });
});

function closeRadarContacts(except = null) {
  radarPoints.forEach((point) => {
    if (point === except) return;
    point.classList.remove('is-active');
    point.setAttribute('aria-expanded', 'false');
  });
}

radarPoints.forEach((point) => {
  point.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = !point.classList.contains('is-active');
    closeRadarContacts(point);
    point.classList.toggle('is-active', willOpen);
    point.setAttribute('aria-expanded', String(willOpen));
  });
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.radar-point')) closeRadarContacts();
});

function animateSun(nextTheme) {
  if (sunAnimation) sunAnimation.cancel();

  const travel = Math.max(window.innerWidth * 0.8 - sun.getBoundingClientRect().width, 0);
  const arcHeight = Math.min(window.innerHeight * 0.19, 190);
  const submergedArcHeight = Math.min(window.innerHeight * 0.36, 340);
  const frames = Array.from({ length: 121 }, (_, index) => {
    const time = index / 120;
    const eased = time * time * (3 - 2 * time);
    const centerX = travel / 2;
    const radiusX = travel / 2;
    const angle = nextTheme === 'dark'
      ? Math.PI * (1 - eased)
      : -Math.PI * eased;
    const x = centerX + radiusX * Math.cos(angle);
    const y = -(nextTheme === 'dark' ? arcHeight : submergedArcHeight) * Math.sin(angle);

    return {
      offset: time,
      transform: `translate3d(${x}px, ${y}px, 0)`,
    };
  });

  sunAnimation = sun.animate(frames, {
    duration: 2800,
    easing: 'linear',
  });
}

function syncThemeToggle() {
  const isDark = document.documentElement.dataset.theme !== 'light';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
  themeLabel.textContent = isDark ? 'DUSK' : 'DAY';
}

themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
  const root = document.documentElement;

  window.clearTimeout(themeAnimationTimer);
  root.classList.remove('theme-to-light', 'theme-to-dark');
  void root.offsetWidth;
  root.classList.add('theme-transition', `theme-to-${nextTheme}`);
  root.dataset.theme = nextTheme;
  animateSun(nextTheme);
  syncThemeToggle();

  try {
    localStorage.setItem('aaron-portfolio-theme', nextTheme);
  } catch (error) {}

  themeAnimationTimer = window.setTimeout(() => {
    root.classList.remove('theme-transition', 'theme-to-light', 'theme-to-dark');
  }, 2900);
});

syncThemeToggle();

let nameFrame = 0;
let namePointerX = 0;
let nameLetterCenters = [];

nameHeading.addEventListener('pointerenter', () => {
  nameLetterCenters = nameLetters.map((letter) => {
    const bounds = letter.getBoundingClientRect();
    return bounds.left + bounds.width / 2;
  });
});

nameHeading.addEventListener('pointermove', (event) => {
  namePointerX = event.clientX;
  if (nameFrame) return;

  nameFrame = window.requestAnimationFrame(() => {
    nameFrame = 0;
    nameLetters.forEach((letter, index) => {
      const distance = namePointerX - nameLetterCenters[index];
      const influence = Math.max(0, 1 - Math.abs(distance) / 150);

      letter.style.setProperty('--hover-y', `${influence * -20}px`);
      letter.style.setProperty('--hover-rotate', `${distance / 150 * influence * -7}deg`);
      letter.style.setProperty('--hover-scale', `${1 + influence * .09}`);
    });
  });
});

nameHeading.addEventListener('pointerleave', () => {
  window.cancelAnimationFrame(nameFrame);
  nameFrame = 0;
  nameLetters.forEach((letter) => {
    letter.style.removeProperty('--hover-y');
    letter.style.removeProperty('--hover-rotate');
    letter.style.removeProperty('--hover-scale');
  });
});

let heroFrame = 0;
let heroPointerX = 0;
let heroPointerY = 0;

hero.addEventListener('pointermove', (event) => {
  heroPointerX = event.clientX;
  heroPointerY = event.clientY;
  if (heroFrame) return;

  heroFrame = window.requestAnimationFrame(() => {
    heroFrame = 0;
    const bounds = hero.getBoundingClientRect();
    const x = (heroPointerX - bounds.left) / bounds.width - 0.5;
    const y = (heroPointerY - bounds.top) / bounds.height - 0.5;
    hero.style.setProperty('--hero-x', `${x * -12}px`);
    hero.style.setProperty('--hero-y', `${y * -8}px`);
  });
});

hero.addEventListener('pointerleave', () => {
  window.cancelAnimationFrame(heroFrame);
  heroFrame = 0;
  hero.style.setProperty('--hero-x', '0px');
  hero.style.setProperty('--hero-y', '0px');
});

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  navigation.classList.toggle('is-open', !isOpen);
});

navigation.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  menuButton.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('is-open');
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  menuButton.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('is-open');
  closeRadarContacts();
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.14 },
);

document.querySelectorAll('.reveal').forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 80}ms`;
  revealObserver.observe(element);
});

const motionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('is-motion-active', entry.isIntersecting);
    });
  },
  { rootMargin: '35% 0px 35%', threshold: 0 },
);

marineActors.forEach((actor) => motionObserver.observe(actor));
if (skillCloud) motionObserver.observe(skillCloud);
motionObserver.observe(hero);

function updateDepth() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  let currentDepth = 0;
  let currentSection = depthSections[0];

  for (const section of depthSections) {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.55) {
      currentDepth = Number(section.dataset.depth);
      currentSection = section;
    }
  }

  depthValue.textContent = `${String(currentDepth).padStart(4, '0')}m`;
  depthLine.style.height = `${Math.min(progress * 100, 100)}%`;
  document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
  diveNavLinks.forEach((link) => {
    const isActive = link.hash === `#${currentSection.id}`;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

let depthFrame = 0;

function requestDepthUpdate() {
  if (depthFrame) return;
  depthFrame = window.requestAnimationFrame(() => {
    depthFrame = 0;
    updateDepth();
  });
}

window.addEventListener('scroll', requestDepthUpdate, { passive: true });
window.addEventListener('resize', requestDepthUpdate);
document.querySelector('#year').textContent = new Date().getFullYear();
updateDepth();
