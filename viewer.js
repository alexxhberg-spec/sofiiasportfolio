// Full-screen photo viewer with zoom. Load after gallery.js.
(() => {
  document.head.insertAdjacentHTML("beforeend", `<style>
    #photos .stage img { cursor: zoom-in; }
    #viewer { position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none;
      margin: 0; border: 0; padding: 0; background: #f5f5f7; color: #1d1d1f; font: inherit; }
    #viewer[open] { display: flex; flex-direction: column; animation: enter .25s ease-out; }
    #viewer .bar { display: flex; align-items: center; gap: 18px; font-size: 13px;
      padding: calc(12px + env(safe-area-inset-top)) 18px 12px; border-bottom: 1px solid #dcdce0; }
    #viewer button { border: 0; background: none; color: inherit; font: 300 24px/1 inherit;
      min-width: 28px; height: 28px; cursor: pointer; }
    #viewer .name { flex: 1; font-weight: 600; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    #viewer .area { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center;
      overflow: hidden; touch-action: none; cursor: grab; }
    #viewer .area img { max-width: 100%; max-height: 100%; user-select: none; -webkit-user-drag: none; }
  </style>`);

  const viewer = document.createElement("dialog");
  viewer.id = "viewer";
  viewer.innerHTML = `
    <div class="bar">
      <button data-do="close" aria-label="Close">×</button>
      <span class="name"></span>
      <button data-do="out" aria-label="Zoom out">−</button>
      <span class="level"></span>
      <button data-do="in" aria-label="Zoom in">+</button>
    </div>
    <div class="area"><img alt=""></div>`;
  document.body.append(viewer);

  const area = viewer.querySelector(".area");
  const img = area.firstElementChild;
  const pointers = new Map();
  let scale = 1, x = 0, y = 0, lastTap = 0, moved = 0;

  function draw() {
    // keep the photo from being dragged off screen
    const maxX = Math.max(0, (img.offsetWidth * scale - area.clientWidth) / 2);
    const maxY = Math.max(0, (img.offsetHeight * scale - area.clientHeight) / 2);
    x = Math.min(maxX, Math.max(-maxX, x));
    y = Math.min(maxY, Math.max(-maxY, y));
    img.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    viewer.querySelector(".level").textContent = Math.round(scale * 100) + "%";
  }

  // position of a point measured from the centre of the area
  function fromCentre(cx, cy) {
    const r = area.getBoundingClientRect();
    return [cx - r.left - r.width / 2, cy - r.top - r.height / 2];
  }

  function zoom(next, px = 0, py = 0) {
    next = Math.min(5, Math.max(1, next));
    x = px - (px - x) * next / scale;
    y = py - (py - y) * next / scale;
    scale = next;
    draw();
  }

  // open from the big gallery photo
  document.addEventListener("click", e => {
    if (!e.target.matches("#photos .stage img")) return;
    img.src = e.target.src;
    img.alt = e.target.alt;
    viewer.querySelector(".name").textContent = document.querySelector("#photos .file").textContent;
    pointers.clear();
    scale = 1; x = y = 0;
    viewer.showModal();
    draw();
  });

  viewer.addEventListener("click", e => {
    const action = e.target.dataset.do;
    if (action === "close") viewer.close();
    if (action === "in") zoom(scale * 1.5);
    if (action === "out") zoom(scale / 1.5);
  });
  // Esc should close only the viewer, not the folder behind it
  viewer.addEventListener("keydown", e => e.stopPropagation());

  area.addEventListener("wheel", e => {
    e.preventDefault();
    zoom(scale * Math.exp(-e.deltaY * .002), ...fromCentre(e.clientX, e.clientY));
  }, { passive: false });

  area.addEventListener("pointerdown", e => {
    area.setPointerCapture(e.pointerId);
    if (!pointers.size) moved = 0;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
  });

  area.addEventListener("pointermove", e => {
    if (!pointers.has(e.pointerId)) return;
    const old = [...pointers.values()];
    const [ox, oy] = pointers.get(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    moved += Math.abs(e.clientX - ox) + Math.abs(e.clientY - oy);
    const now = [...pointers.values()];

    if (now.length === 1) { // drag
      x += e.clientX - ox;
      y += e.clientY - oy;
      draw();
    } else { // pinch
      const gap = p => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
      const mid = p => fromCentre((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2);
      moved += 20;
      x += mid(now)[0] - mid(old)[0];
      y += mid(now)[1] - mid(old)[1];
      zoom(scale * gap(now) / gap(old), ...mid(now));
    }
  });

  area.addEventListener("pointerup", e => {
    pointers.delete(e.pointerId);
    if (moved > 10 || pointers.size) return;
    if (e.timeStamp - lastTap < 300) { // double tap or double click
      zoom(scale > 1 ? 1 : 2.5, ...fromCentre(e.clientX, e.clientY));
      lastTap = 0;
    } else lastTap = e.timeStamp;
  });
  area.addEventListener("pointercancel", e => pointers.delete(e.pointerId));
})();
