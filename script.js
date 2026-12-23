// EDIT HERE: one entry per folder.
// x / y = position in % of the screen. Later entries sit on top of earlier ones.
// photos: e.g. ["photos/wedding-1.jpg", "photos/wedding-2.jpg"]
// label: false hides the name under a folder.
const projects = [
  { name: "ART", x: 10.5, y: 17.8, photos: [], label: false },
  { name: "STHLMFW 2026", x: 18.1, y: 19.9, photos: ["photos/STHLMFW 2026/IMG_6185.JPG", "photos/STHLMFW 2026/IMG_6190.JPG", "photos/STHLMFW 2026/IMG_6192.JPG"] },
  { name: "ART", x: 31.6, y: 15.1, photos: [] },
  { name: "ART", x: 50.3, y: 25.7, photos: [] },
  { name: "ART", x: 69.5, y: 49.5, photos: [] },
  { name: "ART", x: 43.2, y: 53.4, photos: [], label: false },
  { name: "ART", x: 50.3, y: 56.1, photos: [] },
  { name: "ART", x: 93.7, y: 62.8, photos: [], label: false },
  { name: "ART", x: 85.0, y: 64.3, photos: [] },
  { name: "ART", x: 38.5, y: 72.9, photos: [] },
];

const folderIcon = `
<svg viewBox="0 0 84 70" aria-hidden="true">
  <path fill="#2390d0" d="M1 7q0-6 6-6h20q4 0 7 3t8 3h35q6 0 6 6v20H1z"/>
  <rect fill="#6dcff9" x="1" y="12" width="82" height="57" rx="6"/>
  <path stroke="#55b9e8" stroke-width="1.5" d="M2 61h80"/>
</svg>`;

const desktop = document.getElementById("desktop");
const win = document.getElementById("window");
const title = document.getElementById("window-title");
const photos = document.getElementById("photos");
const closeButton = document.getElementById("close");
let lastFolder;

const countText = n => n === 0 ? "No items" : n === 1 ? "1 item" : `${n} items`;

projects.forEach(project => {
  const folder = document.createElement("button");
  folder.className = "folder";
  folder.style.left = project.x + "%";
  folder.style.top = project.y + "%";
  folder.setAttribute("aria-label", project.name);
  folder.innerHTML = folderIcon;

  if (project.label !== false) {
    const label = document.createElement("span");
    label.className = "label";
    label.textContent = project.name;
    const count = document.createElement("small");
    count.textContent = countText(project.photos.length);
    label.append(count);
    folder.append(label);
  }

  folder.addEventListener("click", () => openFolder(project, folder));
  desktop.append(folder);
});

function openFolder(project, folder) {
  lastFolder = folder;
  title.textContent = project.name;
  photos.replaceChildren();

  project.photos.forEach((src, i) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = `${project.name}, photo ${i + 1}`;
    img.loading = "lazy";
    img.addEventListener("click", () => {
      img.classList.toggle("large");
      img.scrollIntoView({ block: "nearest" });
    });
    photos.append(img);
  });

  if (!project.photos.length) {
    const empty = document.createElement("p");
    empty.textContent = "No items";
    photos.append(empty);
  }

  win.hidden = false;
  desktop.inert = true;
  closeButton.focus();
}

function closeFolder() {
  win.hidden = true;
  desktop.inert = false;
  lastFolder?.focus();
}

closeButton.addEventListener("click", closeFolder);
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !win.hidden) closeFolder();
});