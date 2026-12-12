const filters = document.querySelector('.filters');
const filterButtons = [...document.querySelectorAll('[data-type-filter]')];
const phaseLinks = [...document.querySelectorAll('[data-phase]')];
const cards = [...document.querySelectorAll('.card[data-kind]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const carousels = [...document.querySelectorAll('.phase')].map(setUpCarousel);

const modal = document.getElementById('clip-modal');
const modalVideo = modal?.querySelector('.clip-modal-video');
const modalTitle = modal?.querySelector('.clip-modal-title');
const modalMeta = modal?.querySelector('.clip-modal-meta');
const modalSource = modal?.querySelector('.clip-modal-source');
const modalClose = modal?.querySelector('.clip-modal-close');
const modalSpeedButtons = modal ? [...modal.querySelectorAll('[data-speed]')] : [];

let modalOpen = false;
let activeModalTrigger = null;

const videoSlots = [...document.querySelectorAll('[data-video]')].map(setUpVideoSlot);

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

function setUpVideoSlot(container) {
  const video = container.querySelector('video');
  const toggle = container.querySelector('.gif-toggle');
  const expand = container.querySelector('.clip-expand');
  const card = container.closest('.card');
  const videoSrc = container.dataset.video;
  const label = container.dataset.label || 'фрагмент боя';

  const slot = {
    container,
    video,
    toggle,
    card,
    videoSrc,
    label,
    loaded: false,
    inView: false,
    userPaused: reducedMotion.matches,
    ensureSource() {
      if (slot.loaded || !slot.videoSrc) return;
      slot.video.src = slot.videoSrc;
      slot.loaded = true;
    },
    sync() {
      const hidden = Boolean(slot.card?.hidden);
      const shouldPlay = slot.inView && !slot.userPaused && !hidden && !modalOpen;

      if (shouldPlay) {
        slot.ensureSource();
        const p = slot.video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else if (!slot.video.paused) {
        slot.video.pause();
      }

      if (slot.toggle) {
        slot.toggle.hidden = false;
        slot.toggle.setAttribute('aria-pressed', String(slot.userPaused));
        slot.toggle.textContent = slot.userPaused ? 'Старт' : 'Пауза';
        slot.toggle.setAttribute(
          'aria-label',
          slot.userPaused ? `Запустить «${label}»` : `Поставить на паузу «${label}»`
        );
      }
    }
  };

  if (toggle) {
    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      slot.userPaused = !slot.userPaused;
      if (!slot.userPaused) slot.inView = true;
      slot.sync();
    });
  }

  if (expand && modal) {
    expand.addEventListener('click', () => openClipModal(slot, expand));
  }

  slot.sync();
  return slot;
}

function setModalSpeed(rate) {
  if (!modalVideo) return;
  modalVideo.playbackRate = rate;
  for (const button of modalSpeedButtons) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.speed) === rate));
  }
}

function openClipModal(slot, trigger) {
  if (!modal || !modalVideo) return;
  modalOpen = true;
  activeModalTrigger = trigger;
  for (const s of videoSlots) s.sync();

  const startTime = Number.isFinite(slot.video.currentTime) ? slot.video.currentTime : 0;
  modalMeta.textContent = slot.container.dataset.meta || '';
  modalTitle.textContent = slot.label;
  if (modalSource) {
    modalSource.href = slot.container.dataset.source || '#';
    modalSource.textContent = slot.container.dataset.sourceLabel || 'Открыть на YouTube ↗';
  }

  modalVideo.poster = slot.container.dataset.poster || '';
  if (modalVideo.getAttribute('src') !== slot.videoSrc) {
    modalVideo.setAttribute('src', slot.videoSrc);
  }
  setModalSpeed(1);

  const seekAndPlay = () => {
    if (startTime > 0 && modalVideo.duration && startTime < modalVideo.duration) {
      modalVideo.currentTime = startTime;
    }
    const p = modalVideo.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  };

  if (modalVideo.readyState >= 1) {
    seekAndPlay();
  } else {
    modalVideo.addEventListener('loadedmetadata', seekAndPlay, { once: true });
  }

  modal.showModal();
  modalClose?.focus({ preventScroll: true });
}

function closeClipModal() {
  if (!modal || !modal.open) return;
  modal.close();
}

if (modal) {
  modal.addEventListener('close', () => {
    modalOpen = false;
    if (modalVideo) {
      modalVideo.pause();
      modalVideo.removeAttribute('src');
      modalVideo.load();
    }
    for (const s of videoSlots) s.sync();
    activeModalTrigger?.focus({ preventScroll: true });
    activeModalTrigger = null;
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeClipModal();
  });

  modalClose?.addEventListener('click', closeClipModal);

  for (const button of modalSpeedButtons) {
    button.addEventListener('click', () => {
      setModalSpeed(Number(button.dataset.speed));
    });
  }
}

const slotByElement = new Map(videoSlots.map((slot) => [slot.container, slot]));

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
    { rootMargin: '260px 160px', threshold: 0.01 }
  );
  for (const slot of videoSlots) {
    observer.observe(slot.container);
  }
} else {
  for (const slot of videoSlots) {
    slot.inView = true;
    slot.sync();
  }
}

reducedMotion.addEventListener('change', (event) => {
  for (const slot of videoSlots) {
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
  for (const slot of videoSlots) slot.sync();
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
setUpRewardShowcase();

function setUpRewardShowcase() {
  const showcase = document.getElementById('reward-showcase');
  if (!showcase) return;

  const slides = [...showcase.querySelectorAll('[data-reward-slide]')];
  const jumpButtons = [...document.querySelectorAll('[data-reward-jump]')];
  const prevBtn = showcase.querySelector('.reward-prev');
  const nextBtn = showcase.querySelector('.reward-next');
  const countEl = showcase.querySelector('.reward-count');
  const labelEl = showcase.querySelector('.reward-slide-label');

  const rModal = document.getElementById('reward-modal');
  const rModalImg = rModal?.querySelector('.reward-modal-img');
  const rModalTitle = rModal?.querySelector('.clip-modal-title');
  const rModalCount = rModal?.querySelector('.reward-modal-count');
  const rModalPrev = rModal?.querySelector('.reward-modal-prev');
  const rModalNext = rModal?.querySelector('.reward-modal-next');
  const rModalClose = rModal?.querySelector('.reward-modal-close');

  const animClasses = ['is-entering-next', 'is-entering-prev', 'is-leaving-next', 'is-leaving-prev'];
  let activeIndex = 0;
  let lastTrigger = null;

  function clearAnim(el) {
    el.classList.remove(...animClasses);
  }

  function syncModal() {
    if (!rModal?.open || !rModalImg) return;
    const current = slides[activeIndex];
    const img = current.querySelector('img');
    rModalImg.src = img.getAttribute('src');
    rModalImg.alt = img.getAttribute('alt') || '';
    if (rModalTitle) rModalTitle.textContent = current.dataset.title || '';
    if (rModalCount) rModalCount.textContent = `Слайд ${activeIndex + 1} из ${slides.length}`;
  }

  function goTo(nextIndex, direction) {
    const target = ((nextIndex % slides.length) + slides.length) % slides.length;
    if (target === activeIndex) return;

    const prevSlide = slides[activeIndex];
    const nextSlide = slides[target];
    const dir = direction || (target > activeIndex ? 'next' : 'prev');

    activeIndex = target;

    for (const s of slides) {
      if (s !== prevSlide && s !== nextSlide) {
        clearAnim(s);
        s.classList.remove('is-active');
        s.tabIndex = -1;
        s.setAttribute('aria-hidden', 'true');
      }
    }

    clearAnim(prevSlide);
    clearAnim(nextSlide);

    if (reducedMotion.matches) {
      prevSlide.classList.remove('is-active');
      prevSlide.tabIndex = -1;
      prevSlide.setAttribute('aria-hidden', 'true');
      nextSlide.classList.add('is-active');
      nextSlide.tabIndex = 0;
      nextSlide.removeAttribute('aria-hidden');
    } else {
      prevSlide.classList.remove('is-active');
      prevSlide.tabIndex = -1;
      prevSlide.setAttribute('aria-hidden', 'true');
      prevSlide.classList.add(dir === 'next' ? 'is-leaving-next' : 'is-leaving-prev');
      prevSlide.addEventListener('animationend', () => clearAnim(prevSlide), { once: true });

      nextSlide.classList.add('is-active', dir === 'next' ? 'is-entering-next' : 'is-entering-prev');
      nextSlide.tabIndex = 0;
      nextSlide.removeAttribute('aria-hidden');
      nextSlide.addEventListener('animationend', () => clearAnim(nextSlide), { once: true });
    }

    for (const jb of jumpButtons) {
      jb.setAttribute('aria-pressed', String(Number(jb.dataset.rewardJump) === activeIndex));
    }
    if (countEl) countEl.textContent = `${activeIndex + 1} / ${slides.length}`;
    if (labelEl) labelEl.textContent = slides[activeIndex].dataset.title || '';
    syncModal();
  }

  for (const jb of jumpButtons) {
    jb.addEventListener('click', () => goTo(Number(jb.dataset.rewardJump)));
  }
  prevBtn?.addEventListener('click', () => goTo(activeIndex - 1, 'prev'));
  nextBtn?.addEventListener('click', () => goTo(activeIndex + 1, 'next'));

  for (const slide of slides) {
    slide.addEventListener('click', () => {
      if (!rModal || !slide.classList.contains('is-active')) return;
      lastTrigger = slide;
      rModal.showModal();
      syncModal();
      rModalClose?.focus({ preventScroll: true });
    });
  }

  if (rModal) {
    rModalPrev?.addEventListener('click', () => goTo(activeIndex - 1, 'prev'));
    rModalNext?.addEventListener('click', () => goTo(activeIndex + 1, 'next'));
    rModalClose?.addEventListener('click', () => rModal.close());
    rModal.addEventListener('click', (event) => {
      if (event.target === rModal) rModal.close();
    });
    rModal.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(activeIndex - 1, 'prev');
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(activeIndex + 1, 'next');
      }
    });
    rModal.addEventListener('close', () => {
      lastTrigger?.focus({ preventScroll: true });
      lastTrigger = null;
    });
  }
}
