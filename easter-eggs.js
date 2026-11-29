// Easter eggs: hidden images tucked behind the photos.
//   src     : path to the image
//   w       : display width of the whole PNG file in px (height follows its proportions)
//   visible : the part of the PNG that is actually drawn, as fractions (0 to 1) of the file:
//             x, y = where the artwork starts from the left / top, w, h = its width / height.
//             It lets the page ignore the transparent padding around each stone, so
//             EGG_HIDDEN_MIN / EGG_HIDDEN_MAX are measured on the stone itself.
//             Leave `visible` out and the whole file counts. If you replace a PNG, update its numbers.
//
// Each refresh gives them new random spots (see SEED in canvas.html). Each one peeks
// out from behind the edge of a photo, with between EGG_HIDDEN_MIN and EGG_HIDDEN_MAX
// of it hidden. They stay at least EGG_MIN_SPACING px from each other, are left out of
// the minimap, and are drawn underneath the photos.
const EASTER_EGGS = [
  { src: '../canvas-images/mind.png',    w: 80, visible: { x: 0.070, y: 0.000, w: 0.853, h: 0.972 } },
  { src: '../canvas-images/power.png',   w: 80, visible: { x: 0.154, y: 0.079, w: 0.808, h: 0.842 } },
  { src: '../canvas-images/space.png',   w: 80, visible: { x: 0.054, y: 0.097, w: 0.854, h: 0.824 } },
  { src: '../canvas-images/reality.png', w: 80, visible: { x: 0.146, y: 0.055, w: 0.785, h: 0.842 } },
  { src: '../canvas-images/soul.png',    w: 80, visible: { x: 0.125, y: 0.030, w: 0.758, h: 0.842 } },
  { src: '../canvas-images/time.png',    w: 80, visible: { x: 0.027, y: 0.091, w: 0.940, h: 0.764 } }
];