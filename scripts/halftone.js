function drawHalftone(box) {
  const cs = getComputedStyle(box);
  const color = cs.getPropertyValue("--dot").trim() || "#11312C";
  const maxR  = parseFloat(cs.getPropertyValue("--dot-size")) || 1.6;
  const s     = parseFloat(cs.getPropertyValue("--dot-gap"))  || 8;
  const clear = parseFloat(cs.getPropertyValue("--eye"))      || 0.25;
  const curve = 1.2;
  const rad = Math.PI / 4;

  let canvas = box.querySelector(":scope > canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    box.prepend(canvas);
  }

  const dpr = window.devicePixelRatio || 1;
  const w = box.clientWidth, h = box.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;

  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.fillStyle = color;

  const cx = w / 2, cy = h / 2;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const reach = Math.ceil(Math.hypot(cx, cy) / s) + 1;

  for (let i = -reach; i <= reach; i++) {
    for (let j = -reach; j <= reach; j++) {
      const x = cx + i * s * cos - j * s * sin;
      const y = cy + i * s * sin + j * s * cos;
      if (x < -s || x > w + s || y < -s || y > h + s) continue;

      const dist = Math.min(1, Math.hypot((x - cx) / cx, (y - cy) / cy) / 1.2);
      const t = Math.max(0, (dist - clear) / (1 - clear));
      const r = maxR * Math.pow(t, curve);
      if (r < 0.3) continue;

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

const ro = new ResizeObserver((entries) => entries.forEach((e) => drawHalftone(e.target)));
document.querySelectorAll(".halftone-box").forEach((box) => ro.observe(box));

let bubbleId = 0;

function drawBubble(el) {
  const cs = getComputedStyle(el);
  const v = (n, d) => cs.getPropertyValue(n).trim() || d;
  const f = (n, d) => parseFloat(v(n, d));

  const w = el.clientWidth, h = el.clientHeight;
  const tail = f("--tail", 24);
  const bw = f("--border-width", 3);
  const r = Math.min(f("--radius", 16), (h - tail) / 2, w / 2);
  const grain = f("--grain", 4);
  const gdot = f("--dot-size", 0.5);
  const hgap = f("--halftone-gap", 7);
  const hsize = f("--halftone-size", 1.3);
  const off = f("--halftone-offset", 14);
  const bg = v("--bg", "#ffffff");
  const dot = v("--dot", "#11312C");
  const hcol = v("--halftone", "#11312C");
  const border = v("--border", "#11312C");
  // When the page is stacked (tablet and phone) Miss Minutes sits directly below the bubble, so the tail points straight down at her (bubbles opt in with data-tail-stacked).
  const stacked = window.matchMedia("(max-width: 1115px)").matches;
  const variant = stacked && el.dataset.tailStacked ? el.dataset.tailStacked : (el.dataset.tail || "left");

  const bodyH = h - tail;
  const tb = Math.min(28, w / 4);                 // tail base width
  let bx, tipx;
  if (variant === "right") { bx = w - r - tb - 8; tipx = bx + tb + 6; }
  else if (variant === "center") { bx = (w - tb) / 2; tipx = w / 2; }
  else { bx = r + 8; tipx = bx - 6; }

  const d = `M${r} 0 H${w - r} Q${w} 0 ${w} ${r} V${bodyH - r} Q${w} ${bodyH} ${w - r} ${bodyH}
             H${bx + tb} L${tipx} ${h} L${bx} ${bodyH} H${r}
             Q0 ${bodyH} 0 ${bodyH - r} V${r} Q0 0 ${r} 0 Z`;

  // halftone shadow direction and fade
  let dx = -off, dy = off, x1 = 0, y1 = h, x2 = w * 0.7, y2 = h * 0.1;
  if (variant === "right") { dx = off; x1 = w; x2 = w * 0.3; }
  if (variant === "center") { dx = 0; x1 = w / 2; x2 = w / 2; y2 = h * 0.4; }

  const id = ++bubbleId;
  let svg = el.querySelector(":scope > .bubble-svg");
  if (!svg) {
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "bubble-svg");
    el.prepend(svg);
  }
  svg.setAttribute("width", w);
  svg.setAttribute("height", h);
  svg.innerHTML = `
    <defs>
      <pattern id="g${id}" width="${grain}" height="${grain}" patternUnits="userSpaceOnUse">
        <circle cx="${grain / 4}" cy="${grain / 4}" r="${gdot}" fill="${dot}"/>
        <circle cx="${grain * 0.75}" cy="${grain * 0.75}" r="${gdot}" fill="${dot}"/>
      </pattern>
      <pattern id="h${id}" width="${hgap}" height="${hgap}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="${hgap / 2}" cy="${hgap / 2}" r="${hsize}" fill="${hcol}"/>
      </pattern>
      <linearGradient id="l${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
        <stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/>
      </linearGradient>
      <mask id="m${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="${w + 400}" height="${h + 400}">
        <rect x="-200" y="-200" width="${w + 400}" height="${h + 400}" fill="url(#l${id})"/>
      </mask>
    </defs>
    <g mask="url(#m${id})"><path d="${d}" transform="translate(${dx} ${dy})" fill="url(#h${id})"/></g>
    <path d="${d}" fill="${bg}"/>
    <path d="${d}" fill="url(#g${id})"/>
    <path d="${d}" fill="none" stroke="${border}" stroke-width="${bw}" stroke-linejoin="round"/>
  `;
}

const bubbleRO = new ResizeObserver((entries) => entries.forEach((e) => drawBubble(e.target)));
document.querySelectorAll(".bubble").forEach((b) => bubbleRO.observe(b));