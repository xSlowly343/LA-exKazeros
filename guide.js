const filters = document.querySelector('.filters');
const filterButtons = [...document.querySelectorAll('[data-type-filter]')];
const phaseLinks = [...document.querySelectorAll('[data-phase]')];
const cards = [...document.querySelectorAll('.card[data-kind]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const carousels = [...document.querySelectorAll('.phase')].map(setUpCarousel);
let currentClip;
let apiPromise;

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

function closeClip() {
  if (!currentClip) return;
  const { frame, player, trigger } = currentClip;
  currentClip = undefined;
  player?.destroy();
  frame.querySelector('iframe')?.remove();
  trigger.hidden = false;
}

function applyFilter(type) {
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.typeFilter === type));
  }
  for (const card of cards) {
    card.hidden = type !== 'all' && card.dataset.kind !== type;
  }
  if (currentClip?.frame.closest('.card').hidden) closeClip();
  for (const refresh of carousels) refresh();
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

function loadPlayerApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timeout = window.setTimeout(() => reject(new Error('YouTube API timeout')), 8000);
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      resolve(window.YT);
    };
    script.addEventListener('error', () => {
      window.clearTimeout(timeout);
      reject(new Error('YouTube API unavailable'));
    }, { once: true });
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.append(script);
  });

  return apiPromise;
}

function makeIframe(clip, videoId, startSeconds, endSeconds) {
  const iframe = document.createElement('iframe');
  const url = new URL(`https://www.youtube-nocookie.com/embed/${videoId}`);
  const parameters = {
    start: startSeconds, end: endSeconds, autoplay: 1, mute: 1,
    playsinline: 1, rel: 0, hl: 'ru', enablejsapi: 1
  };
  if (location.protocol === 'https:' || location.protocol === 'http:') {
    parameters.origin = location.origin;
  }
  url.search = new URLSearchParams(parameters);
  iframe.src = url;
  iframe.title = clip.trigger.getAttribute('aria-label');
  iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  return iframe;
}

function showClip(trigger) {
  closeClip();
  const frame = trigger.closest('.clip-frame');
  const error = frame.closest('.card').querySelector('.clip-error');
  error.hidden = true;
  const clip = { frame, trigger };
  const videoId = trigger.dataset.video;
  const startSeconds = Number(trigger.dataset.start);
  const endSeconds = Number(trigger.dataset.end);
  const iframe = makeIframe(clip, videoId, startSeconds, endSeconds);
  currentClip = clip;
  trigger.hidden = true;
  frame.append(iframe);
  iframe.focus({ preventScroll: true });

  loadPlayerApi().then((YT) => {
    if (currentClip !== clip) return;
    clip.player = new YT.Player(iframe, {
      events: {
        onStateChange({ data, target }) {
          if (currentClip === clip && data === YT.PlayerState.ENDED) {
            target.loadVideoById({ videoId, startSeconds, endSeconds });
          }
        },
        onError() {
          if (currentClip !== clip) return;
          closeClip();
          error.hidden = false;
          trigger.focus({ preventScroll: true });
        }
      }
    });
  }).catch(() => {
    // The start and end times still apply when only the embedded player is available.
  });
}

filters.hidden = false;
filters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-type-filter]');
  if (button) applyFilter(button.dataset.typeFilter);
});
document.querySelectorAll('[data-nav-type]').forEach((link) => {
  link.addEventListener('click', () => applyFilter(link.dataset.navType));
});
document.querySelector('#guide').addEventListener('click', (event) => {
  const trigger = event.target.closest('.clip-play');
  if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showClip(trigger);
});
window.addEventListener('hashchange', updatePhaseLinks);
updatePhaseLinks();
