/* One <audio> element for the whole page, so scrolling never restarts the song. Never autoplays. */
(function () {
  const $ = id => document.getElementById(id);
  const cfg = LOVE_CONFIG, src = LOVE_ASSETS.song;
  const audio = new Audio();
  audio.preload = "metadata"; audio.loop = true; audio.volume = cfg.volume;
  const player = $("player"), mini = $("mini"), seek = $("seek"), msg = $("songMsg");
  $("songTitle").textContent = cfg.songTitle;
  $("songArtist").textContent = cfg.songArtist;
  $("volume").value = cfg.volume;
  const time = s => Number.isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "--:--";
  const missing = () => msg.textContent = "The song file isn't connected yet. Put it in song/ and run prepare_assets.py.";
  if (src) audio.src = src; else missing();

  function toggle() {
    if (!src) return missing();
    if (audio.paused) audio.play().catch(() => msg.textContent = "The song couldn't be played. Try an MP3 or M4A file.");
    else audio.pause();
  }
  function sync() {
    const on = !audio.paused;
    player.classList.toggle("playing", on);
    mini.classList.toggle("playing", on);
    for (const b of [$("play"), $("miniPlay")]) b.setAttribute("aria-label", on ? "Pause" : "Play");
  }
  $("play").addEventListener("click", toggle);
  $("miniPlay").addEventListener("click", toggle);
  audio.addEventListener("play", sync);
  audio.addEventListener("pause", sync);
  audio.addEventListener("loadedmetadata", () => { $("dur").textContent = time(audio.duration); seek.disabled = false; msg.textContent = ""; });
  audio.addEventListener("error", () => msg.textContent = "The song file couldn't be loaded.");
  audio.addEventListener("timeupdate", () => {
    $("now").textContent = time(audio.currentTime);
    if (audio.duration) seek.value = audio.currentTime / audio.duration * 1000;
  });
  seek.addEventListener("input", () => { if (audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; });
  $("volume").addEventListener("input", e => audio.volume = e.target.value);

  /* Glowing particles around the record while the song plays */
  const c = $("notes"), g = c.getContext("2d");
  c.width = c.height = 300;
  let parts = [], n = 0;
  (function loop() {
    requestAnimationFrame(loop);
    if (FX.reduced) return;
    if (!audio.paused && ++n % 7 === 0) {
      const a = Math.random() * 6.28;
      parts.push({ a, r: 96, life: 1, s: 4 + Math.random() * 6 });
    }
    g.clearRect(0, 0, 300, 300);
    parts = parts.filter(p => (p.life -= .012) > 0);
    for (const p of parts) {
      p.r += .6;
      g.shadowColor = "#ff5f9e"; g.shadowBlur = 10;
      FX.heart(g, 150 + Math.cos(p.a) * p.r, 150 + Math.sin(p.a) * p.r, p.s, "#ff8fbb", p.life);
    }
  })();
  window.PLAYER = { audio };
})();
