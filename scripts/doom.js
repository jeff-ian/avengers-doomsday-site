document.querySelectorAll('.video[data-id]').forEach(box => {
  box.addEventListener('click', () => loadVideo(box), { once: true });
});




function loadVideo(el) {
  if (el.querySelector('iframe')) return;
  const PHONE_MAX = 768; // same phone breakpoint as the CSS
  const isMobile = window.matchMedia(`(max-width: ${PHONE_MAX}px)`).matches;
  const id = isMobile && el.dataset.idMobile ? el.dataset.idMobile : el.dataset.id;
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0&enablejsapi=1`;
  iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
  iframe.allowFullscreen = true;
  iframe.title = 'Video player';
  el.innerHTML = '';
  el.appendChild(iframe);
}

function controlYouTubePlayer(el, command) {
  const iframe = el.querySelector('iframe');
  iframe?.contentWindow?.postMessage(
    JSON.stringify({ event: 'command', func: command, args: [] }),
    'https://www.youtube.com'
  );
}

// Videos never start by themselves: the visitor clicks to load one, and it pauses when scrolled out of view.
const videoObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) controlYouTubePlayer(entry.target, 'pauseVideo');
  });
}, { threshold: 0.2 });

document.querySelectorAll('.video[data-id]').forEach(box => {
  videoObserver.observe(box);
});


// Team names in the intro text reveal their team picture on hover, keyboard focus or tap.
const teamHl = document.querySelectorAll('.hl[data-team-hl]');
const teamGrids = document.querySelectorAll('.team-img-grid');

teamHl.forEach((team) => {
  team.tabIndex = 0;
  const show = () => {
    const teamId = team.dataset.teamHl;
    teamGrids.forEach((grid) => {
      grid.classList.toggle('visible', grid.dataset.teamImg === teamId);
    });
  };
  ['mouseenter', 'focus', 'click'].forEach((type) => team.addEventListener(type, show));
});
