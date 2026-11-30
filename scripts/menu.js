// Site menu: one shared template, rendered on every page, plus the open/close and accordion behaviour.
// To add or change a menu entry, edit MENU below – no page needs touching.

const MENU = [
  { label: 'PRIMER', id: 'primer', links: [
    ['index.html#intro', 'Intro'],
    ['index.html#what-to-know', 'Doomsday Cause'],
    ['index.html#loki', 'Loki'],
    ['index.html#steve', "Steve's decision"],
    ['index.html#x-men', "X-Men's Gamble"],
    ['index.html#spiderman', "Spiderman's Spell"],
    ['index.html#wanda', "Wanda's Obsession"],
  ] },
  { label: 'TEAMS', href: 'teams.html' },
  { label: 'MEMORIAM', id: 'memoriam', links: [
    ['memoriam.html#loving-memory', 'In Loving Memory'],
    ['memoriam.html#legend', 'The Legend'],
    ['memoriam.html#professor-x-id', 'Professor X'],
    ['memoriam.html#legacy', 'MCU Legacy'],
  ] },
  { label: 'THEATERS', href: 'theatres.html' },
  { label: 'PLAY', href: 'play.html' },
  { label: 'CREATOR', id: 'creator', links: [
    ['creator.html#about', 'About creator'],
    ['creator.html#resume', 'Resume'],
    ['creator.html#contacts', 'Contacts'],
  ] },
];

const currentPage = location.pathname.split('/').pop() || 'index.html';

const entryHtml = (item) => {
  if (item.href) {
    const current = item.href === currentPage ? ' aria-current="page"' : '';
    return `<a class="menu-button" href="${item.href}"${current}>${item.label}</a>`;
  }
  return `
    <button class="menu-button" type="button" aria-expanded="false" aria-controls="menu-list-${item.id}">${item.label}</button>
    <ul class="list" id="menu-list-${item.id}">
      ${item.links.map(([href, text]) => `<li><a href="${href}" class="menu-link">${text}</a></li>`).join('')}
    </ul>`;
};

document.body.insertAdjacentHTML('afterbegin', `
  <nav class="menu" id="site-menu" aria-label="Site menu">
    <div class="menu-header">
      <div class="menu-logo">AVENGERS DOOMSDAY</div>
      <button class="close-button" type="button">close</button>
    </div>
    <div class="menu-body">${MENU.map(entryHtml).join('')}</div>
  </nav>
  <header class="header">
    <button class="contents-btn" type="button" aria-controls="site-menu" aria-expanded="false">CONTENTS</button>
  </header>`);

const menu = document.getElementById('site-menu');
const contentsButton = document.querySelector('.contents-btn');
const closeButton = menu.querySelector('.close-button');
const lists = menu.querySelectorAll('.list');
const accordionButtons = menu.querySelectorAll('button.menu-button');

const setOpen = (open) => {
  menu.classList.toggle('visible', open);
  contentsButton.setAttribute('aria-expanded', String(open));
};

contentsButton.addEventListener('click', () => { setOpen(true); closeButton.focus(); });
closeButton.addEventListener('click', () => { setOpen(false); contentsButton.focus(); });

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('visible')) {
    setOpen(false);
    contentsButton.focus();
  }
});

// Choosing a link closes the overlay (same-page anchors keep the page in place).
menu.querySelectorAll('.menu-link').forEach((link) => link.addEventListener('click', () => setOpen(false)));

// Accordions: one list open at a time.
accordionButtons.forEach((button) => {
  const list = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => {
    const willOpen = !list.classList.contains('visible');
    lists.forEach((l) => l.classList.remove('visible'));
    accordionButtons.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (willOpen) {
      list.classList.add('visible');
      button.setAttribute('aria-expanded', 'true');
    }
  });
});
