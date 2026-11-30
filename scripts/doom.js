document.querySelectorAll('.video[data-id]').forEach(box => {
  box.addEventListener('click', () => loadVideo(box), { once: true });
});




function findVideoBox(btn) {
  return (
    btn.closest('.video[data-id]') ||
    btn.parentElement?.querySelector('.video[data-id]') ||
    document.querySelector('.video[data-id]')
  );
}

function controlYouTubePlayer(el, command) {
  const iframe = el.querySelector('iframe');
  if (!iframe?.contentWindow) return;

  iframe.contentWindow.postMessage(
    JSON.stringify({ event: 'listening' }),
    'https://www.youtube.com'
  );
  iframe.contentWindow.postMessage(
    JSON.stringify({ event: 'command', func: command, args: [] }),
    'https://www.youtube.com'
  );
}

function setManualPause(el, paused) {
  if (paused) {
    el.dataset.manualPause = 'true';
    controlYouTubePlayer(el, 'pauseVideo');
  } else {
    delete el.dataset.manualPause;
    controlYouTubePlayer(el, 'playVideo');
  }
}

function loadVideo(el) {
  if (el.querySelector('iframe')) return;
  const PHONE_MAX = 768; // same phone breakpoint as the CSS
  const isMobile = window.matchMedia(`(max-width: ${PHONE_MAX}px)`).matches;
  const id = isMobile && el.dataset.idMobile ? el.dataset.idMobile : el.dataset.id;
  if (!id) return;

  delete el.dataset.manualPause;

  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0&enablejsapi=1`;
  iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
  iframe.allowFullscreen = true;
  iframe.title = 'Video player';

  iframe.addEventListener('load', () => {
    if (el.dataset.manualPause === 'true') return;
    iframe.contentWindow?.postMessage(
      JSON.stringify({ event: 'listening' }),
      'https://www.youtube.com'
    );
    controlYouTubePlayer(el, 'playVideo');
  }, { once: true });

  el.innerHTML = '';
  el.appendChild(iframe);
}

function togglePlayPause(btn) {
  const el = findVideoBox(btn);
  if (!el) return;

  if (!el.querySelector('iframe')) {
    delete el.dataset.manualPause;
    loadVideo(el);
    return;
  }

  const isManuallyPaused = el.dataset.manualPause === 'true';
  if (isManuallyPaused) {
    delete el.dataset.manualPause;
    btn.textContent = '❚❚';
    controlYouTubePlayer(el, 'playVideo');
  } else {
    el.dataset.manualPause = 'true';
    btn.textContent = '▶';
    controlYouTubePlayer(el, 'pauseVideo');
  }
}

const videoObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const el = entry.target;
    if (entry.isIntersecting) {
      loadVideo(el);
      if (el.dataset.manualPause !== 'true') {
        controlYouTubePlayer(el, 'playVideo');
      }
    } else {
      controlYouTubePlayer(el, 'pauseVideo');
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.video[data-id]').forEach(box => {
  box.addEventListener('click', () => loadVideo(box), { once: true });
  videoObserver.observe(box);
});

document.querySelectorAll('.play-button').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePlayPause(btn);
  });
});

// Team picker: tabs (phone), highlighted names in the text (hover / focus / tap) and the picture all stay in sync.
// Avengers is shown first, so the picture area is never empty.
const teamNames = document.querySelectorAll('.hl[data-team-hl]');
const teamTabs = document.querySelectorAll('.team-tab');
const teamGrids = document.querySelectorAll('.team-img-grid');

function showTeam(teamId) {
  teamGrids.forEach((grid) => grid.classList.toggle('visible', grid.dataset.teamImg === teamId));
  teamTabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.teamTab === teamId)));
  teamNames.forEach((name) => name.classList.toggle('is-active', name.dataset.teamHl === teamId));
}

teamNames.forEach((name) => {
  name.tabIndex = 0;
  ['mouseenter', 'focus', 'click'].forEach((type) =>
    name.addEventListener(type, () => showTeam(name.dataset.teamHl)));
});
teamTabs.forEach((tab) => tab.addEventListener('click', () => showTeam(tab.dataset.teamTab)));

if (teamGrids.length) showTeam('1');
