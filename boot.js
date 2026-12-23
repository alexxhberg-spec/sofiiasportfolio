// Startup screen. Change the name or the loading time here.
(() => {
  const NAME = "Sofiia";
  const SECONDS = 2.5;

  const desktop = document.getElementById("desktop");
  desktop.style.animation = "none"; // hold the zoom-in until loading ends
  desktop.inert = true;

  const boot = document.createElement("div");
  boot.id = "boot";
  boot.innerHTML = `
    <style>
      #boot { position: fixed; inset: 0; z-index: 10; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 56px; background: #000; color: #fff;
        transition: opacity .5s; }
      #boot strong { font-size: 44px; font-weight: 600; }
      #boot .track { width: 180px; height: 5px; border-radius: 3px; background: #3a3a3c; overflow: hidden; }
      #boot .bar { height: 100%; background: #fff; transform-origin: left;
        animation: load ${SECONDS}s cubic-bezier(.6, .1, .3, 1) both; }
      @keyframes load { from { transform: scaleX(0); } }
    </style>
    <strong></strong>
    <div class="track"><div class="bar"></div></div>`;
  boot.querySelector("strong").textContent = NAME;
  document.body.append(boot);

  setTimeout(() => {
    boot.style.opacity = "0";
    desktop.style.animation = ""; // zoom into the desktop
    desktop.inert = false;
    setTimeout(() => boot.remove(), 500);
  }, SECONDS * 1000);
})(); 