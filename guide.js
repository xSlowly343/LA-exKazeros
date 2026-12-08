const filters = document.querySelector('.filters');
const filterButtons = [...document.querySelectorAll('[data-type-filter]')];
const phaseLinks = [...document.querySelectorAll('[data-phase]')];
const cards = [...document.querySelectorAll('.card[data-kind]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const carousels = [...document.querySelectorAll('.phase')].map(setUpCarousel);
const animatedSlots = [...document.querySelectorAll('[data-gif]')].map(setUpGifSlot);

function setUpCarousel(phase) {
  const rail = phase.querySelector('.card-list');
  const controls = phase.querySelector('.carousel-controls');
  const count = controls.querySelector('.carousel-count');
  const previous = controls.querySelector('.carousel-prev');
  const next = controls.querySelector('.carousel-next');
  const items = [...rail.querySelectorAll('.card')];
  const tolerance = 2;
  let visibleItems = items;

  function update() {
    const start = rail.scrollLeft;
    const end = start + rail.clientWidth;
    const fullyVisible = visibleItems
      .map((card, index) => ({ index, left: card.offsetLeft, width: card.offsetWidth }))
      .filter(({ left, width }) => left >= start - tolerance && left + width <= end + tolerance);
    if (fullyVisible.length) {
      const first = fullyVisible[0].index + 1;
      const last = fullyVisible.at(-1).index + 1;
      const range = first === last ? String(first) : `${first}–${last}`;
      const position = `${range} / ${visibleItems.length}`;
      if (count.textContent !== position) count.textContent = position;
    }

    previous.setAttribute('aria-disabled', String(start <= tolerance));
    next.setAttribute('aria-disabled', String(end >= rail.scrollWidth - tolerance));
  }

  function move(direction) {
    const start = rail.scrollLeft;
    const stops = visibleItems.map((card) => card.offsetLeft);
    const target = direction < 0
      ? stops.findLast((left) => left < start - tolerance) ?? 0
      : stops.find((left) => left > start + tolerance) ?? rail.scrollWidth;
    rail.scrollTo({ left: target, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  function refresh() {
    visibleItems = items.filter((card) => !card.hidden);
    rail.dataset.singleCard = String(visibleItems.length === 1);
    controls.hidden = visibleItems.length <= 1;
    rail.scrollLeft = 0;
    update();
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  rail.addEventListener('scroll', update, { passive: true });
  rail.addEventListener('keydown', (event) => {
    if (event.target !== rail || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  new ResizeObserver(update).observe(rail);
  refresh();
  return refresh;
}

function setUpGifSlot(container) {
  const img = container.querySelector('img');
  const toggle = container.querySelector('.gif-toggle');
  const card = container.closest('.card');
  const gifSrc = container.dataset.gif;
  const posterSrc = container.dataset.poster;
  const label = container.dataset.label || 'анимация';

  const slot = {
    container,
    img,
    toggle,
    card,
    gifSrc,
    posterSrc,
    inView: false,
    userPaused: reducedMotion.matches,
    playing: false,
    sync() {
      const hidden = Boolean(slot.card?.hidden);
      const shouldPlay = slot.inView && !slot.userPaused && !hidden;
      const targetSrc = shouldPlay ? slot.gifSrc : slot.posterSrc;
      if (slot.img.getAttribute('src') !== targetSrc) {
        slot.img.setAttribute('src', targetSrc);
      }
      slot.playing = shouldPlay;
      if (slot.toggle) {
        slot.toggle.hidden = false;
        slot.toggle.setAttribute('aria-pressed', String(slot.userPaused));
        slot.toggle.textContent = slot.userPaused ? 'GIF' : 'Пауза';
        slot.toggle.setAttribute(
          'aria-label',
          slot.userPaused ? `Запустить гифку «${label}»` : `Остановить гифку «${label}»`
        );
      }
    }
  };

  if (toggle) {
    toggle.addEventListener('click', () => {
      slot.userPaused = !slot.userPaused;
      if (!slot.userPaused) slot.inView = true;
      slot.sync();
    });
  }

  slot.sync();
  return slot;
}

const slotByElement = new Map(animatedSlots.map((slot) => [slot.container, slot]));

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const slot = slotByElement.get(entry.target);
        if (!slot) continue;
        slot.inView = entry.isIntersecting;
        slot.sync();
      }
    },
    { rootMargin: '240px 140px', threshold: 0.01 }
  );
  for (const slot of animatedSlots) {
    observer.observe(slot.container);
  }
} else {
  for (const slot of animatedSlots) {
    slot.inView = true;
    slot.sync();
  }
}

reducedMotion.addEventListener('change', (event) => {
  for (const slot of animatedSlots) {
    slot.userPaused = event.matches;
    slot.sync();
  }
});

function applyFilter(type) {
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.typeFilter === type));
  }
  for (const card of cards) {
    card.hidden = type !== 'all' && card.dataset.kind !== type;
  }
  for (const refresh of carousels) refresh();
  for (const slot of animatedSlots) slot.sync();
}

function updatePhaseLinks() {
  const phaseId = location.hash.slice(1);
  const target = document.getElementById(phaseId);
  const phase = target?.closest('.phase')?.id;
  if (target?.classList.contains('card') && !target.hidden) {
    target.closest('.card-list').scrollLeft = target.offsetLeft;
  }
  for (const link of phaseLinks) {
    if (link.dataset.phase === phase) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

filters.hidden = false;
filters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-type-filter]');
  if (button) applyFilter(button.dataset.typeFilter);
});
document.querySelectorAll('[data-nav-type]').forEach((link) => {
  link.addEventListener('click', () => applyFilter(link.dataset.navType));
});
window.addEventListener('hashchange', updatePhaseLinks);
updatePhaseLinks();
