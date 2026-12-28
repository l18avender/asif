/* Three.js scenes: the gift box and the final heart. */
(function () {
  const api = window.SCENES = { openGift: () => Promise.resolve() };
  const fallback = () => document.documentElement.classList.add("no-webgl");
  if (!window.THREE || !window.gsap) return fallback();
  const T = THREE, { reduced, small, fine } = FX;
  const mouse = { x: 0, y: 0 };
  if (fine && !reduced) addEventListener("pointermove", e => {
    mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5;
  });
  const mat = (color, extra) => new T.MeshStandardMaterial(Object.assign({ color, roughness: .42, metalness: .08 }, extra));

  function makeHeart(size, material) {
    const s = new T.Shape();
    s.moveTo(0, -1);
    s.bezierCurveTo(-.3, -.7, -1.3, -.1, -1.2, .55);
    s.bezierCurveTo(-1.1, 1.25, -.25, 1.3, 0, .65);
    s.bezierCurveTo(.25, 1.3, 1.1, 1.25, 1.2, .55);
    s.bezierCurveTo(1.3, -.1, .3, -.7, 0, -1);
    const g = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .22, bevelThickness: .25,
      bevelSegments: small ? 4 : 8, curveSegments: small ? 16 : 32 });
    g.center();
    const m = new T.Mesh(g, material);
    m.scale.setScalar(size);
    return m;
  }

  function stage(canvas, camZ, fit) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: !small, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(35, 1, .1, 100);
    scene.add(new T.HemisphereLight(0xffffff, 0xf2a0bf, 2.1));
    const key = new T.DirectionalLight(0xfff1ea, 1.9); key.position.set(3, 5, 4); scene.add(key);
    const glow = new T.PointLight(0xff8fc0, 12, 14); glow.position.set(-3, 1, 3); scene.add(glow);
    let visible = true, tick = null;
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.set(0, 1, camZ * Math.max(1, fit / camera.aspect));
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(e => visible = e[0].isIntersecting).observe(canvas);
    function loop(ms) {
      requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (tick) tick(reduced ? 0 : ms / 1000);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
    return { scene, onTick: fn => tick = fn };
  }

  function buildGift() {
    const st = stage(document.getElementById("giftCanvas"), 7.8, .95);
    const root = new T.Group(); st.scene.add(root);
    const paper = mat(0xf78fb5), lidPaper = mat(0xffa9c4), ribbon = mat(0xfff6f8, { roughness: .25, metalness: .3 });
    const box = (w, h, d, m, x, y, z, parent) => {
      const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); parent.add(b); return b;
    };
    const base = new T.Group(); root.add(base);
    box(2.2, 1.7, 2.2, paper, 0, -.55, 0, base);
    box(.36, 1.72, 2.23, ribbon, 0, -.55, 0, base);
    box(2.23, 1.72, .36, ribbon, 0, -.55, 0, base);
    const lid = new T.Group(); lid.position.y = .48; root.add(lid);
    box(2.45, .44, 2.45, lidPaper, 0, 0, 0, lid);
    box(.38, .46, 2.47, ribbon, 0, 0, 0, lid);
    box(2.47, .46, .38, ribbon, 0, 0, 0, lid);
    const bow = new T.Group(); bow.position.y = .3; lid.add(bow);
    for (const side of [-1, 1]) {
      const loop = new T.Mesh(new T.TorusGeometry(.38, .11, 12, 36), ribbon);
      loop.scale.set(1.25, .8, 1.6); loop.position.set(side * .46, .24, 0); loop.rotation.z = side * .45; bow.add(loop);
      const tail = box(.85, .07, .28, ribbon, side * .55, -.04, .34, bow);
      tail.rotation.set(0, -side * .55, -side * .06);
    }
    const knot = new T.Mesh(new T.SphereGeometry(.2, 24, 16), ribbon); knot.position.y = .1; bow.add(knot);
    const hm = mat(0xff6f9f, { emissive: 0x7a1638, emissiveIntensity: .35 });
    const hearts = Array.from({ length: small ? 6 : 10 }, (_, i, all) => {
      const h = makeHeart(.13 + Math.random() * .08, hm); root.add(h);
      h.userData = { a: i / (small ? 6 : 10) * 6.28, r: 2 + Math.random() * .5, y: -.6 + Math.random() * 2.4 };
      return h;
    });
    const shadow = new T.Mesh(new T.CircleGeometry(1.9, 40), new T.MeshBasicMaterial({ color: 0xc4477f, transparent: true, opacity: .14 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.55; st.scene.add(shadow);
    let rise = 0;
    const state = { rise: 0 };
    st.onTick(t => {
      root.rotation.y = .65 + Math.sin(t * .6) * .18 + mouse.x * .5;
      root.rotation.x = mouse.y * .15;
      root.position.y = Math.sin(t * 1.3) * .08 - .1;
      hearts.forEach((h, i) => {
        const u = h.userData, a = u.a + t * .25;
        h.position.set(Math.cos(a) * u.r, u.y + Math.sin(t + i) * .18 + state.rise * (1 + i % 3), Math.sin(a) * u.r);
        h.rotation.y = Math.sin(t + i) * .7;
      });
    });
    api.openGift = () => new Promise(done => {
      if (reduced) { lid.visible = false; return done(); }
      gsap.timeline({ onComplete: done })
        .to(root.scale, { x: 1.08, y: .9, z: 1.08, duration: .18, yoyo: true, repeat: 1 })
        .to(bow.scale, { x: 1.6, y: .25, z: 1.3, duration: .45, ease: "power2.in" })
        .to(bow.position, { y: 1.1, duration: .45 }, "<")
        .to(lid.position, { x: 1.6, y: 2.5, z: -.8, duration: 1, ease: "power3.out" })
        .to(lid.rotation, { x: -.7, z: -.9, duration: 1, ease: "power3.out" }, "<")
        .to(state, { rise: 1, duration: 1.4, ease: "power2.out" }, "<");
    });
  }

  function buildHeart() {
    const st = stage(document.getElementById("heartCanvas"), 8, 1);
    const big = makeHeart(1.45, mat(0xff86b0, { emissive: 0xa52a5c, emissiveIntensity: .3, roughness: .22 }));
    st.scene.add(big);
    const pale = mat(0xffc2d6, { emissive: 0xd9568c, emissiveIntensity: .25 });
    const minis = Array.from({ length: small ? 8 : 16 }, (_, i) => {
      const h = makeHeart(.1 + Math.random() * .14, pale);
      h.userData = { x: (Math.random() - .5) * 9, y: (Math.random() - .5) * 4.6, z: -1.5 - Math.random() * 3 };
      st.scene.add(h); return h;
    });
    st.onTick(t => {
      const beat = 1 + Math.pow(Math.sin(t * 2.2), 8) * .07;
      big.scale.setScalar(1.45 * beat);
      big.rotation.y = Math.sin(t * .55) * .55 + mouse.x * .5;
      big.position.y = Math.sin(t) * .1;
      minis.forEach((h, i) => {
        h.position.set(h.userData.x, h.userData.y + Math.sin(t * .8 + i) * .3, h.userData.z);
        h.rotation.y = t * .4 + i;
      });
    });
  }

  try {
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2"))) throw new Error("no WebGL2");
    buildGift(); buildHeart();
  } catch (e) { console.warn("3D unavailable, using fallback:", e.message); fallback(); }
})();
