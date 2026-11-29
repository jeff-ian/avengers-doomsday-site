const menu = document.querySelector('.menu');
export const getMenu = () =>  document.querySelector('.menu');
const closeButton = document.querySelector('.close-button');
export const exptCloseButton = () => document.querySelector('.close-button');
const contentsButton = document.querySelector('.contents-btn');
export const exptContentsBtn = ()  => document.querySelector('.contents-btn');
const menuLinks = document.querySelectorAll('.menu-link');
export const getMenuLinks = () => document.querySelectorAll('.menu-link');

document.querySelectorAll('.video[data-id]').forEach(box => {
  box.addEventListener('click', () => loadVideo(box), { once: true });
});




function loadVideo(el) {
  if (el.querySelector('iframe')) return;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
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
    '*'
  );
}

const videoObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      loadVideo(entry.target);
      controlYouTubePlayer(entry.target, 'playVideo');
    } else {
      controlYouTubePlayer(entry.target, 'pauseVideo');
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.video[data-id]').forEach(box => {
  videoObserver.observe(box);
});


const teamHl = document.querySelectorAll('.hl');
const teamGrids = document.querySelectorAll('.team-img-grid');

teamHl.forEach((team) => {
  team.addEventListener('mouseenter', () => {
    const hoveredTeamId = team.dataset.teamHl;

    teamGrids.forEach((grid) => {
      const isMatch = grid.dataset.teamImg === hoveredTeamId;
      grid.classList.toggle('visible', isMatch);
    });
  });
});