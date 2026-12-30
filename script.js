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
  window.addEventListener('pointermove', (event) => {
    document.documentElement.style.setProperty('--pointer-x', `${event.clientX}px`);
    document.documentElement.style.setProperty('--pointer-y', `${event.clientY}px`);
    cursorOrb.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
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
  card.addEventListener('pointermove', (event) => {
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty('--spot-x', `${x * 100}%`);
    card.style.setProperty('--spot-y', `${y * 100}%`);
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

nameHeading.addEventListener('pointermove', (event) => {
  nameLetters.forEach((letter) => {
    const bounds = letter.getBoundingClientRect();
    const centerX = bounds.left + bounds.width / 2;
    const distance = event.clientX - centerX;
    const influence = Math.max(0, 1 - Math.abs(distance) / 150);

    letter.style.setProperty('--hover-y', `${influence * -20}px`);
    letter.style.setProperty('--hover-rotate', `${distance / 150 * influence * -7}deg`);
    letter.style.setProperty('--hover-scale', `${1 + influence * .09}`);
  });
});

nameHeading.addEventListener('pointerleave', () => {
  nameLetters.forEach((letter) => {
    letter.style.removeProperty('--hover-y');
    letter.style.removeProperty('--hover-rotate');
    letter.style.removeProperty('--hover-scale');
  });
});

hero.addEventListener('pointermove', (event) => {
  const bounds = hero.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  hero.style.setProperty('--hero-x', `${x * -12}px`);
  hero.style.setProperty('--hero-y', `${y * -8}px`);
});

hero.addEventListener('pointerleave', () => {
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

window.addEventListener('scroll', updateDepth, { passive: true });
window.addEventListener('resize', updateDepth);
document.querySelector('#year').textContent = new Date().getFullYear();
updateDepth();
