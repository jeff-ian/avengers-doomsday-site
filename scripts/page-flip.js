const MAX_ANGLE = 100;   // degrees the page turns
const HOLD = 150;        // px the full page sits still before turning

const flips = [...document.querySelectorAll(".flip-wrap")].map((wrap) => ({
  wrap,
  page: wrap.querySelector(".flip-page"),
  next: wrap.nextElementSibling,
  ph: 0,
}));

flips.forEach((f, i) => { f.page.style.zIndex = flips.length - i + 1; });

function layout(f) {
  const { wrap, page, next } = f;
  const vh = window.innerHeight;

  const margin = parseFloat(getComputedStyle(page).paddingBottom) || 0;
  page.style.minHeight = "";
  page.style.paddingBottom = "0";
  const content = Math.max(page.offsetHeight, page.scrollHeight);
  page.style.paddingBottom = "";

  f.ph = content + margin;
  page.style.minHeight = f.ph + "px";

  wrap.style.height = f.ph + vh + HOLD + "px";
  page.style.top = vh - f.ph + "px";
  page.style.transformOrigin = `left ${f.ph - vh / 2}px`;
  next.style.marginTop = -vh + "px";

  // paper face that lines up with the body's paper
  page.style.setProperty("--paper-w", document.body.clientWidth + "px");
  page.style.setProperty("--paper-y", -wrap.offsetTop + "px");

  update(f);
}

function update(f) {
  const { wrap, page, ph } = f;
  const vh = window.innerHeight;
  const top = wrap.getBoundingClientRect().top;
  const p = Math.min(1, Math.max(0, (-top - (ph - vh) - HOLD) / vh));

  page.classList.toggle("is-flipping", p > 0);
  page.style.transform = p > 0
    ? `perspective(1800px) rotateY(${-p * MAX_ANGLE}deg)`
    : "none";
  page.style.boxShadow = p > 0
    ? `${12 * p}px 0 30px rgba(0,0,0,${0.35 * p})`
    : "none";
}

let ticking = false;
window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { flips.forEach(update); ticking = false; });
}, { passive: true });

const layoutAll = () => flips.forEach(layout);
window.addEventListener("resize", layoutAll);
window.addEventListener("load", layoutAll);

const flipRO = new ResizeObserver(layoutAll);
flips.forEach((f) => flipRO.observe(f.page));
flipRO.observe(document.body);

layoutAll();