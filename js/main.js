/* Gallery, gift opening, scroll reveals, lightbox, secret, counter. */
(function () {
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = q => [...document.querySelectorAll(q)];
  const { reduced, small, fine, burst } = FX;
  const animate = window.gsap && window.ScrollTrigger && !reduced;
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---- Gallery: exactly 10 frames, one per photo ---- */
  const photos = LOVE_ASSETS.images.slice(0, 10);
  const whispers = { 2: "Every little moment with you is special.", 5: "Some memories never fade.", 8: "You're part of my favorite moments." };
  const angles = [-4, 3, -2, 4, -3, 2, -5, 3, -2, 4];
  const gallery = $("#gallery");
  for (let i = 0; i < 10; i++) {
    if (whispers[i]) gallery.insertAdjacentHTML("beforeend", `<p class="whisper reveal">${whispers[i]}</p>`);
    gallery.insertAdjacentHTML("beforeend",
      `<div class="memory"><div class="parallax"><div class="float" style="animation-delay:${-i * .8}s">
        <button type="button" class="polaroid tilt" style="--angle:${angles[i]}deg" aria-label="Open photograph ${i + 1}"></button>
      </div></div></div>`);
    const frame = gallery.lastElementChild.querySelector(".polaroid");
    if (photos[i]) {
      const img = new Image();
      img.loading = "lazy"; img.decoding = "async"; img.alt = `Our memory, photograph ${i + 1}`;
      img.onload = () => window.ScrollTrigger && ScrollTrigger.refresh();
      img.onerror = () => img.replaceWith(Object.assign(document.createElement("span"), { className: "missing", textContent: `Photo ${i + 1} could not be loaded` }));
      img.src = photos[i];
      frame.append(img);
      frame.addEventListener("click", () => openBox(i));
    } else {
      frame.innerHTML = `<span class="missing">Photo ${i + 1}<br>not added yet</span>`;
      frame.disabled = true;
    }
  }
  if (photos.length < 10) {
    const note = $("#assetNotice");
    note.hidden = false;
    note.textContent = `${photos.length} of 10 photos are connected. Add them to images/ and run prepare_assets.py.`;
  }

  /* ---- Dialogs ---- */
  let dialog = null, opener = null;
  function show(el) {
    opener = document.activeElement; dialog = el; el.hidden = false;
    document.body.style.overflow = "hidden";
    $(".lb-close", el).focus();
  }
  function close() {
    if (!dialog) return;
    dialog.hidden = true; dialog = null;
    document.body.style.overflow = "";
    if (opener) opener.focus({ preventScroll: true });
  }
  const box = $("#lightbox"), big = $("img", box);
  let index = 0;
  function setPhoto(i) {
    index = (i + photos.length) % photos.length;
    big.src = photos[index]; big.alt = `Our memory, photograph ${index + 1}`;
  }
  function openBox(i) { setPhoto(i); show(box); }
  $(".lb-prev", box).addEventListener("click", () => setPhoto(index - 1));
  $(".lb-next", box).addEventListener("click", () => setPhoto(index + 1));
  for (const el of [box, $("#proposal")]) {
    el.addEventListener("click", e => { if (e.target === el || e.target.closest(".lb-close")) close(); });
  }
  addEventListener("keydown", e => {
    if (!dialog) return;
    if (e.key === "Escape") close();
    if (dialog === box && e.key === "ArrowLeft") setPhoto(index - 1);
    if (dialog === box && e.key === "ArrowRight") setPhoto(index + 1);
    if (e.key === "Tab") {
      const b = [...dialog.querySelectorAll("button")];
      const at = b.indexOf(document.activeElement);
      e.preventDefault();
      b[(at + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
  });
  let touchX = null;
  box.addEventListener("touchstart", e => touchX = e.touches[0].clientX, { passive: true });
  box.addEventListener("touchend", e => {
    const d = e.changedTouches[0].clientX - touchX;
    if (Math.abs(d) > 50) setPhoto(index + (d < 0 ? 1 : -1));
  });

  /* ---- Opening the gift ---- */
  let opened = false;
  async function openGift() {
    if (opened) return;
    opened = true;
    const stage = $("#giftStage"), r = stage.getBoundingClientRect();
    stage.classList.add("opened");
    setTimeout(() => burst(r.left + r.width / 2, r.top + r.height / 2, 130), reduced ? 0 : 750);
    await SCENES.openGift();
    document.body.classList.remove("locked");
    document.body.classList.add("opened-page");
    $("#mini").hidden = false;
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    setTimeout(() => {
      if (scrollY < 40) $("#love .phrase").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    }, reduced ? 100 : 900);
  }
  $("#openGift").addEventListener("click", openGift);
  $("#giftStage").addEventListener("click", openGift);
  history.scrollRestoration = "manual";
  scrollTo(0, 0);

  /* ---- Scroll animation ---- */
  if (animate) {
    const from = (el, vars, start = "top 86%") => gsap.from(el, Object.assign(
      { opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: el, start, once: true } }, vars));
    $$(".reveal").forEach(el => from(el, { y: 50 }));
    const fx = { "fx-rise": { y: 70 }, "fx-left": { x: -80 }, "fx-right": { x: 80 }, "fx-zoom": { scale: .6 }, "fx-blur": { filter: "blur(14px)" } };
    $$(".phrase").forEach(el => {
      from(el, fx[[...el.classList].find(c => fx[c])]);
      gsap.to(el, { yPercent: +el.dataset.speed, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });
    });
    from($(".letter"), { y: 90, rotationX: 28, transformOrigin: "50% 0", duration: 1.6 }, "top 80%");
    $$(".ink").forEach(p => from(p, { y: 24, duration: 1.5 }, "top 88%"));
    const entrances = [{ x: -140, rotation: -14 }, { x: 140, rotation: 12 }, { y: 120, scale: .7 }, { rotationY: 75 }, { rotationX: -60, y: 60 },
      { scale: 1.35, filter: "blur(10px)" }, { x: -100, rotationY: -50 }, { y: -80, rotation: 16 }, { scale: .4, rotation: -20 }, { rotationX: 55, y: 110 }];
    $$(".memory").forEach((m, i) => {
      const e = Object.assign({}, entrances[i]);
      if (small && e.x) e.x *= .4;
      from(m, e, "top 90%");
      const d = (small ? 14 : 36) * (1 + i % 3 * .4);
      gsap.fromTo($(".parallax", m), { y: d }, { y: -d, ease: "none", scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: 1 } });
    });
    gsap.from(".step", { opacity: 0, y: 40, duration: 1.4, stagger: 1.1, ease: "power2.out",
      scrollTrigger: { trigger: ".at-end", start: "top 92%", once: true } });
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  /* ---- 3D tilt (desktop) ---- */
  if (fine && !reduced) $$(".tilt").forEach(el => {
    const max = el.classList.contains("letter") ? 2 : 8;
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg)`;
    });
    el.addEventListener("pointerleave", () => el.style.transform = "");
  });

  /* ---- The secret ---- */
  const heart = $("#secretHeart");
  heart.addEventListener("click", () => {
    const r = heart.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    burst(x, y, 140);
    if (animate) gsap.fromTo(heart, { scale: 1 }, { scale: 2.6, duration: .35, yoyo: true, repeat: 1 });
    setTimeout(() => {
      /* The message is only placed on the page once the heart has been found. */
      $("#ask").textContent = "هل تقبلين الزواج بي ؟";
      show($("#proposal"));
      burst(innerWidth * .2, innerHeight * .7, 60);
      burst(innerWidth * .8, innerHeight * .3, 60);
    }, reduced ? 0 : 650);
  });

  /* ---- Forever Together counter ---- */
  const start = LOVE_CONFIG.startDate.getTime();
  function put(id, value) {
    const el = document.getElementById(id);
    if (el.textContent === value) return;
    el.textContent = value;
    el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
  }
  function count() {
    const s = Math.max(0, Math.floor((Date.now() - start) / 1000));
    const two = n => String(n).padStart(2, "0");
    put("cd", String(Math.floor(s / 86400)));
    put("ch", two(Math.floor(s / 3600) % 24));
    put("cm", two(Math.floor(s / 60) % 60));
    put("cs", two(s % 60));
    setTimeout(count, 1000 - Date.now() % 1000 + 5);
  }
  count();
  const counter = $(".counter");
  for (let i = 0; i < 8; i++) {
    const h = document.createElement("span");
    h.textContent = "♥"; h.className = "deco"; h.setAttribute("aria-hidden", "true");
    h.style.cssText = `${i % 2 ? "right" : "left"}:-7px;top:${i * 12}%;font-size:${1 + i % 3 * .4}rem;color:#f283ae;animation-delay:${-i}s;pointer-events:none`;
    counter.append(h);
  }
  counter.style.position = "relative";
})();
