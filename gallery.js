// Finder gallery view. Load after script.js: it replaces openFolder.
document.head.insertAdjacentHTML("beforeend", `<style>
  #photos { display: flex; flex-direction: column; gap: 0; padding: 0; overflow: hidden; min-height: 0; }
  #photos .stage { flex: 1; min-height: 0; padding: 16px; touch-action: pan-y pinch-zoom; }
  #photos .stage img { width: 100%; height: 100%; object-fit: contain; aspect-ratio: auto; }
  #photos .file { text-align: center; font-size: 13px; padding: 8px; color: #1d1d1f; }
  #photos .strip { display: flex; gap: 6px; overflow-x: auto; flex-shrink: 0;
    padding: 10px 10px calc(10px + env(safe-area-inset-bottom)); border-top: 1px solid #dcdce0; }
  #photos .strip button { flex: 0 0 52px; height: 64px; padding: 2px; border: 2px solid transparent;
    border-radius: 6px; background: none; cursor: pointer; }
  #photos .strip button[aria-current="true"] { border-color: #0a6cd6; }
  #photos .strip img { width: 100%; height: 100%; object-fit: cover; aspect-ratio: auto; }
</style>`);

let showStep = () => {}; // moves one photo back or forward

function openFolder(project, folder) {
  lastFolder = folder;
  title.textContent = project.name;
  photos.replaceChildren();
  showStep = () => {};
  win.hidden = false;
  desktop.inert = true;
  closeButton.focus();

  if (!project.photos.length) {
    const empty = document.createElement("p");
    empty.textContent = "No items";
    photos.append(empty);
    return;
  }

  photos.innerHTML = `<div class="stage"><img alt=""></div><p class="file"></p><div class="strip"></div>`;
  const stage = photos.querySelector(".stage");
  const big = stage.firstChild;
  const file = photos.querySelector(".file");
  const strip = photos.querySelector(".strip");
  let current = 0;

  function show(i) {
    current = (i + project.photos.length) % project.photos.length;
    big.src = project.photos[current];
    big.alt = `${project.name}, photo ${current + 1}`;
    file.textContent = project.photos[current].split("/").pop();
    [...strip.children].forEach((b, n) => b.setAttribute("aria-current", n === current));
    const thumb = strip.children[current];
    strip.scrollLeft = thumb.offsetLeft - strip.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2;
  }

  project.photos.forEach((src, i) => {
    const button = document.createElement("button");
    button.setAttribute("aria-label", `Photo ${i + 1}`);
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.loading = "lazy";
    button.append(img);
    button.addEventListener("click", () => show(i));
    strip.append(button);
  });

  // swipe on the big photo
  let startX = 0;
  stage.addEventListener("touchstart", e => startX = e.touches[0].clientX, { passive: true });
  stage.addEventListener("touchend", e => {
    const move = e.changedTouches[0].clientX - startX;
    if (Math.abs(move) > 40) show(current + (move < 0 ? 1 : -1));
  });

  showStep = step => show(current + step);
  show(0);
}

document.addEventListener("keydown", e => {
  if (win.hidden) return;
  if (e.key === "ArrowRight") showStep(1);
  if (e.key === "ArrowLeft") showStep(-1);
});
