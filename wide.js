// iPad and laptop layout. Load after script.js.
(() => {
  // One line per folder, same order as in script.js:
  // [x %, y %, extra px right, extra px down]. Same x/y + extra px = stacked folders.
  const spots = [
    [9, 16], [9, 16, 47, 28], [27, 10], [41, 27], [75, 18],
    [57, 49], [57, 49, 44, 36], [80, 66, 54, -20], [80, 66], [22, 66],
    
  ];
  const query = "(min-width: 700px) and (min-height: 500px)";

  document.head.insertAdjacentHTML("beforeend", `<style>
    @media ${query} {
      #desktop { width: 100%; }
      .folder { width: 56px; height: 46px; }
      .label { top: calc(100% + 14px); font-size: 14px; }
      .label small { font-size: 11px; }
      #window { inset: 8vh 0; width: min(820px, 86vw); border-radius: 12px; overflow: hidden;
        box-shadow: 0 20px 60px rgb(0 0 0 / .3), 0 0 0 1px rgb(0 0 0 / .12); }
    }
  </style>`);

  const folders = [...document.querySelectorAll(".folder")];
  const wide = matchMedia(query);

  function place() {
    folders.forEach((folder, i) => {
      const phone = projects[i];
      const [x, y, dx = 0, dy = 0] = (wide.matches && spots[i]) || [phone.x, phone.y];
      folder.style.left = `calc(${x}% + ${dx}px)`;
      folder.style.top = `calc(${y}% + ${dy}px)`;
    });
  }

  wide.addEventListener("change", place);
  place();
})();
