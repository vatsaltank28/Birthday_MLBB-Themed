(() => {
  "use strict";
  const S = window.SITE;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HAS_GSAP = !!window.gsap && !!window.ScrollTrigger;
  const MOBILE = innerWidth < 760;
  if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !RM) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    if (HAS_GSAP) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    lenis.stop();
  }
  const scrollTo = (target, opts = {}) => {
    const el = typeof target === "string" ? $(target) : target;
    if (lenis) {
      const { offset = 0, ...rest } = opts;
      lenis.scrollTo(el.getBoundingClientRect().top + window.scrollY + offset, { duration: 1.6, ...rest });
    }
    else el.scrollIntoView({ behavior: RM ? "auto" : "smooth" });
  };

  /* ---------------- build timeline ---------------- */
  const tl = $("#timeline"), dots = $("#tlDots");
  S.timeline.forEach((c, i) => {
    const media = c.media
      ? `<img loading="lazy" src="${c.media}" alt="${c.title}"${c.pos ? ` style="object-position:${c.pos}"` : ""}>`
      : `<div class="ph"><b>${c.icon}</b>${c.cap}</div>`;
    tl.insertAdjacentHTML("beforeend", `
      <article class="ch frame">
        <div class="media">${media}${c.media ? `<span class="cap">${c.cap}</span>` : ""}</div>
        <div class="body"><div class="num">CHAPTER ${String(i + 1).padStart(2, "0")}</div>
        <h3>${c.icon} ${c.title}</h3><p>${c.text}</p></div>
      </article>`);
    dots.insertAdjacentHTML("beforeend", `<i${i ? "" : ' class="on"'}></i>`);
  });
  tl.addEventListener("scroll", () => {
    const cards = $$(".ch", tl), mid = tl.scrollLeft + tl.clientWidth / 2;
    let best = 0, bd = 1e9;
    cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
    $$("i", dots).forEach((d, i) => d.classList.toggle("on", i === best));
  }, { passive: true });

  /* ---------------- build gallery ---------------- */
  const gal = $("#gallery"), filt = $("#filters");
  const esc = s => String(s).replace(/"/g, "&quot;");
  S.filters.forEach(([k, label], i) =>
    filt.insertAdjacentHTML("beforeend", `<button role="tab" data-f="${k}" class="${i ? "" : "on"}" aria-selected="${!i}">${label}</button>`));
  S.memories.forEach((m, i) => {
    const thumb = m.type === "video" ? m.poster : (m.thumb || m.src);
    const style = m.type === "video" ? "vid" : (m.cat === "ml" || m.cat === "roblox") ? "game" : "polaroid";
    const rot = style === "polaroid" ? `style="--r:${((i * 37) % 7) - 3}deg"` : "";
    gal.insertAdjacentHTML("beforeend", `
      <button class="mem ${style}" data-i="${i}" data-cat="${m.cat}" ${rot} aria-label="Open: ${esc(m.cap)}">
        <span class="pic">${m.type === "video" ? '<span class="tag">CLIP</span>' : ""}<img loading="lazy" decoding="async" src="${thumb}" alt="${esc(m.cap)}"></span>
        <span class="c">${m.cap}</span>
      </button>`);
  });
  filt.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", filt).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
    const f = b.dataset.f;
    $$(".mem", gal).forEach(m => m.classList.toggle("hide", !(f === "all" || m.dataset.cat === f)));
    if (HAS_GSAP && !RM) gsap.fromTo($$(".mem:not(.hide)", gal), { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.04, duration: 0.5, clearProps: "transform" });
    HAS_GSAP && ScrollTrigger.refresh();
  });

  /* ---------------- lightbox ---------------- */
  const lb = $("#lb"), stage = $("#lbStage");
  let list = [], idx = 0, lastFocus = null;
  function openLB(items, i) { lastFocus = document.activeElement; list = items; idx = i; render(); lb.classList.add("open"); lenis && lenis.stop(); $("#lbClose").focus(); }
  function closeLB() { lb.classList.remove("open"); stage.innerHTML = ""; lenis && lenis.start(); lastFocus && lastFocus.focus({ preventScroll: true }); }
  function render() {
    const m = list[idx];
    stage.innerHTML = m.type === "video"
      ? `<video src="${m.src}" poster="${m.poster}" controls playsinline autoplay muted loop></video>`
      : `<img src="${m.src}" alt="${esc(m.cap || "")}">`;
    $("#lbCap").textContent = m.cap || "";
    $("#lbCount").textContent = list.length > 1 ? `${idx + 1} / ${list.length}` : "";
    $("#lbPrev").style.display = $("#lbNext").style.display = list.length > 1 ? "" : "none";
    if (HAS_GSAP && !RM) gsap.fromTo(stage.firstElementChild, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.35 });
  }
  const step = d => { idx = (idx + d + list.length) % list.length; render(); };
  gal.addEventListener("click", e => {
    const b = e.target.closest(".mem"); if (!b) return;
    const vis = $$(".mem:not(.hide)", gal);
    openLB(vis.map(x => S.memories[+x.dataset.i]), vis.indexOf(b));
  });
  $$("[data-zoom]").forEach(b => b.addEventListener("click", () => openLB([{ type: "image", src: b.dataset.zoom, cap: b.dataset.cap }], 0)));
  $("#lbClose").onclick = closeLB; $("#lbPrev").onclick = () => step(-1); $("#lbNext").onclick = () => step(1);
  lb.addEventListener("click", e => { if (e.target === lb || e.target === stage) closeLB(); });
  addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLB(); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1);
  });
  let tx = null;
  stage.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", e => {
    if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
  });

  /* ---------------- finale collage + feathers ---------------- */
  $("#collage").innerHTML = S.finale.map(src => `<img loading="lazy" src="${src}" alt="A memory of Odette">`).join("");
  const fe = $("#feathers");
  for (let i = 0; i < (MOBILE ? 10 : 18); i++) {
    const s = document.createElement("span"); s.className = "feather"; s.textContent = i % 3 ? "❋" : "✦"; s.style.color = i % 2 ? "#F4F8FF" : "#8DEBFF";
    s.style.left = Math.random() * 100 + "%"; s.style.animationDuration = 9 + Math.random() * 10 + "s";
    s.style.animationDelay = -Math.random() * 18 + "s"; s.style.fontSize = 12 + Math.random() * 14 + "px";
    fe.appendChild(s);
  }

  /* ---------------- particles ---------------- */
  const cv = $("#fx"), cx = cv.getContext("2d");
  let P = [], W, H;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  function sizeFx() {
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    const n = RM ? 0 : innerWidth < 760 ? 30 : 70;
    P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.8 + 0.5) * dpr,
      vy: -(Math.random() * 0.25 + 0.05) * dpr, vx: (Math.random() - 0.5) * 0.15 * dpr, t: Math.random() * 6, c: Math.random() < 0.7 ? "141,235,255" : "183,181,245" }));
  }
  sizeFx();
  let rT; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(sizeFx, 200); });
  (function loop() {
    cx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.x += p.vx; p.y += p.vy; p.t += 0.03;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      const a = 0.3 + 0.5 * Math.abs(Math.sin(p.t));
      if (!MOBILE) { cx.fillStyle = `rgba(${p.c},${a * 0.25})`; cx.beginPath(); cx.arc(p.x, p.y, p.r * 3, 0, 6.283); cx.fill(); }
      cx.fillStyle = `rgba(${p.c},${a})`; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
    }
    if (P.length) requestAnimationFrame(loop);
  })();

  /* ---------------- cursor glow + magnetic buttons (desktop only) ---------------- */
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    const cur = $("#cursor");
    addEventListener("pointermove", e => { cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
    $$(".cta,.btn,.reconnect").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.15}px,${(e.clientY - r.top - r.height / 2) * 0.25}px)`; });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------------- lazy videos: load near view, play only while visible ---------------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.getAttribute("src") && v.dataset.src) v.src = v.dataset.src;
      const p = v.play(); p && p.catch(() => {});
    } else v.pause();
  }), { rootMargin: "150px 0px", threshold: 0.15 });
  $$("video.lazyvid").forEach(v => vio.observe(v));
  const introVid = $("#intro video");
  new IntersectionObserver(([e]) => { e.isIntersecting ? introVid.play().catch(() => {}) : introVid.pause(); }).observe(introVid);

  /* ---------------- helpers ---------------- */
  const once = (el, fn, th = 0.35) => {
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold: th });
    io.observe(el);
  };
  const fmt = n => Math.round(n).toLocaleString("en-US");
  function countUp(el) {
    const end = +el.dataset.count;
    if (RM || !HAS_GSAP) { el.textContent = fmt(end); return; }
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 2.2, ease: "power3.out", onUpdate: () => { el.textContent = fmt(o.v); } });
  }
  $$("[data-count]").forEach(el => { if (HAS_GSAP && !RM) el.textContent = "0"; once(el, () => countUp(el), 0.6); });

  /* ---------------- kill banners ---------------- */
  const bEl = $("#banner");
  function banner(t, s) {
    bEl.innerHTML = `<div class="t">${t}</div><div class="wing"></div><div class="s">${s}</div>`;
    if (!HAS_GSAP || RM) { bEl.style.opacity = 1; setTimeout(() => (bEl.style.opacity = 0), 1600); return; }
    gsap.killTweensOf(bEl);
    gsap.timeline()
      .fromTo(bEl, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2.2)" })
      .to(bEl, { opacity: 0, scale: 1.08, duration: 0.5, delay: 1.1 });
  }
  const banners = { hero: ["FIRST BLOOD", "the swan princess appears"], story: ["DOUBLE KILL", "460 days and counting"],
    player: ["TRIPLE KILL", "stats too good"], memories: ["MANIAC", "memory vault unlocked"], jokes: ["SAVAGE", "classified files leaked"],
    letter: ["LEGENDARY", "a letter for you"] };
  Object.entries(banners).forEach(([id, [t, s]]) => once($("#" + id), () => { if (entered) banner(t, s); }, 0.25));

  /* ---------------- jokes ---------------- */
  once($("#dict"), () => $("#dict").classList.add("go"), 0.6);

  once($("#dlbar"), () => {
    const bar = $("#dlbar"), pct = $("#dlpct"), txt = $("#dltext");
    const lines = ["Downloading…", "Almost there…", "Waiting for Odette to tap 'Install'…", "Stuck at 99%. Like my patience.", "Retrying… (attempt #460)"];
    let v = 0;
    const tick = setInterval(() => {
      v = Math.min(99, v + Math.random() * 9); bar.style.width = v + "%"; pct.textContent = Math.floor(v) + "%";
      if (v >= 99) { clearInterval(tick); let k = 2; txt.textContent = lines[k]; setInterval(() => { k = k + 1 >= lines.length ? 2 : k + 1; txt.textContent = lines[k]; }, 2600); }
      else if (v > 60) txt.textContent = lines[1];
    }, 260);
  }, 0.5);

  const clock = $("#cctvClock");
  setInterval(() => { clock.textContent = new Date().toTimeString().slice(0, 8); }, 1000);

  const rmsgs = ["Connecting… teammate is busy being a protagonist.", "Error 460: calls require a premium subscription.",
    "Teammate online. Replied with a Spotlight.", "Reconnect failed. Will try again next birthday. 🙂", "Just kidding. Always here. 💗"];
  let ri = 0;
  $("#reconnect").addEventListener("click", () => {
    const m = $("#reconnectMsg"); m.textContent = rmsgs[ri]; ri = (ri + 1) % rmsgs.length;
    HAS_GSAP && gsap.fromTo(m, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4 });
  });

  /* ---------------- confetti ---------------- */
  const cc = $("#confetti"), c2 = cc.getContext("2d");
  let parts = [], running = false;
  function burst(n = 200, x = innerWidth / 2, y = innerHeight * 0.55) {
    if (RM) return;
    if (!running) { cc.width = innerWidth; cc.height = innerHeight; }
    const cols = ["#8DEBFF", "#B7B5F5", "#F4F8FF", "#f3d58a", "#ff9ccf"];
    n = Math.min(Math.round(n * (MOBILE ? 0.45 : 0.8)), 260 - parts.length);
    for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 15, vy: -Math.random() * 15 - 4, s: Math.random() * 7 + 4,
      c: cols[i % cols.length], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 160 + Math.random() * 60, f: Math.random() < 0.12 });
    if (!running) { running = true; requestAnimationFrame(anim); }
  }
  function anim() {
    c2.clearRect(0, 0, cc.width, cc.height);
    parts.forEach(p => {
      p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life--;
      const cs = Math.cos(p.r), sn = Math.sin(p.r);
      c2.setTransform(cs, sn, -sn, cs, p.x, p.y); c2.globalAlpha = Math.min(1, p.life / 40);
      if (p.f) {
        c2.fillStyle = "#F4F8FF";
        c2.beginPath(); c2.ellipse(0, 0, p.s * 0.55, p.s * 1.9, 0, 0, 6.283); c2.fill();
        c2.fillStyle = "#8DEBFF"; c2.fillRect(-0.5, -p.s * 1.9, 1, p.s * 4.3);
      }
      else { c2.fillStyle = p.c; c2.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
    });
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalAlpha = 1;
    parts = parts.filter(p => p.life > 0 && p.y < cc.height + 40);
    if (parts.length) requestAnimationFrame(anim); else { running = false; c2.clearRect(0, 0, cc.width, cc.height); }
  }

  /* ---------------- achievement ---------------- */
  once($("#xpbar"), () => {
    const bar = $("#xpbar"), t = $("#xptext");
    if (!HAS_GSAP || RM) { bar.style.width = "100%"; t.textContent = "MAX ✦"; return; }
    const o = { v: 0 };
    gsap.to(o, { v: 100, duration: 2.6, ease: "power2.inOut", onUpdate: () => { bar.style.width = o.v + "%"; t.textContent = Math.round(o.v) + "%"; },
      onComplete: () => { t.textContent = "MAX ✦"; banner("UNLOCKED", "the never-give-up arc"); burst(120); } });
  }, 0.8);

  /* ---------------- sound (synth only, starts muted, never autoplays) ---------------- */
  let ac = null, soundOn = false, musicTimer = null;
  const sBtn = $("#sound");
  const actx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  function tone(f, d = 0.5, t0 = 0, vol = 0.12, type = "triangle") {
    if (!soundOn) return;
    const a = actx(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.05);
  }
  // "Happy Birthday" melody (public domain), music-box style
  const HB = [[392,.3],[392,.15],[440,.45],[392,.45],[523,.45],[494,.9],[392,.3],[392,.15],[440,.45],[392,.45],[587,.45],[523,.9],
    [392,.3],[392,.15],[784,.45],[659,.45],[523,.45],[494,.45],[440,.9],[698,.3],[698,.15],[659,.45],[523,.45],[587,.45],[523,1.2]];
  function hbSong() { let t = 0; HB.forEach(([f, d]) => { tone(f, d * 1.6, t, 0.1, "sine"); tone(f * 2, d, t, 0.025, "triangle"); t += d; }); }
  function ambient() {
    const notes = [523, 659, 784, 988, 784, 659]; let i = 0;
    musicTimer = setInterval(() => { tone(notes[i % notes.length], 1.6, 0, 0.035, "sine"); if (i % 6 === 0) tone(262, 3, 0, 0.03, "sine"); i++; }, 600);
  }
  sBtn.addEventListener("click", () => {
    soundOn = !soundOn; sBtn.textContent = soundOn ? "🔊" : "🔇"; sBtn.setAttribute("aria-pressed", soundOn);
    if (soundOn) { actx().resume(); ambient(); } else clearInterval(musicTimer);
  });

  /* ---------------- cake ---------------- */
  const candles = $$(".candle"), hint = $("#cakeHint"), wishes = $$(".wishes .w");
  let out = 0, celebrated = false;
  function blowOne(c) {
    if (c.classList.contains("out")) return;
    c.classList.add("out"); out++;
    wishes[out - 1] && wishes[out - 1].classList.add("on");
    const r = c.getBoundingClientRect(); burst(40, r.left + r.width / 2, r.top);
    tone([784, 988, 1175][out - 1] || 880, 0.35);
    hint.textContent = out < 3 ? `Turret HP: ${3 - out} / 3 · Wish ${out} unlocked` : "Turret destroyed!";
    if (out === 3) setTimeout(celebrate, 450);
  }
  candles.forEach(c => c.addEventListener("click", () => blowOne(c)));
  $("#blowAll").addEventListener("click", () => candles.forEach((c, i) => setTimeout(() => blowOne(c), i * 260)));
  function celebrate() {
    if (celebrated) return; celebrated = true;
    if (HAS_GSAP && !RM) {
      gsap.fromTo("#swan", { opacity: 1, scale: 0 }, { scale: Math.max(innerWidth, innerHeight) / 8, opacity: 0, duration: 1.6, ease: "power2.out" });
      gsap.fromTo(".cakebox", { y: 0 }, { y: -10, duration: 0.15, yoyo: true, repeat: 3, force3D: true });
    }
    burst(220); setTimeout(() => burst(140, innerWidth * 0.2, innerHeight * 0.7), 700); setTimeout(() => burst(140, innerWidth * 0.8, innerHeight * 0.7), 1300);
    banner("VICTORY", "Happy Birthday, Odette!");
    hbSong();
    hint.textContent = "VICTORY ✦ keep scrolling for the final chapter ↓";
    $("#blowAll").textContent = "🎉 Again!";
    $("#blowAll").onclick = () => { burst(220); hbSong(); };
  }

  /* ---------------- letter ---------------- */
  const env = $("#envelope"), paper = $("#paper"), rb = $("#readbar");
  env.addEventListener("click", () => {
    if (env.classList.contains("open")) return;
    env.classList.add("open"); env.setAttribute("aria-expanded", "true");
    tone(1046, 0.6); tone(1318, 0.8, 0.12);
    setTimeout(() => {
      paper.classList.add("show");
      const lio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); lio.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
      $$(".lp", paper).forEach(p => lio.observe(p));
      HAS_GSAP && ScrollTrigger.refresh();
      lenis && lenis.resize && lenis.resize();
      scrollTo(paper, { offset: innerWidth >= 760 ? -90 : -30 });
    }, 900);
  });
  function readProgress() {
    if (!paper.classList.contains("show")) return;
    const r = paper.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    rb.classList.toggle("on", r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5);
    rb.firstElementChild.style.width = p * 100 + "%";
  }

  /* ---------------- nav + progress ---------------- */
  const nav = $("#nav"), prog = $("#progress"), navLinks = $$("a", nav);
  navLinks.forEach(a => a.addEventListener("click", e => { e.preventDefault(); scrollTo(a.getAttribute("href")); }));
  const secIds = navLinks.map(a => a.getAttribute("href").slice(1));
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    let cur = secIds[0];
    secIds.forEach(id => { if (document.getElementById(id).getBoundingClientRect().top < innerHeight * 0.45) cur = id; });
    navLinks.forEach(a => a.classList.toggle("act", a.getAttribute("href") === "#" + cur));
    readProgress();
  }
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- reveals + parallax ---------------- */
  if (HAS_GSAP && !RM) {
    $$(".rv").forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } }));
    ScrollTrigger.batch(".mem", { start: "top 95%", once: true,
      onEnter: b => gsap.fromTo(b, { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.07, duration: 0.8, ease: "power3.out", clearProps: "transform" }) });
    ScrollTrigger.batch(".ch", { start: "top 90%", once: true,
      onEnter: b => gsap.fromTo(b, { opacity: 0, x: 60 }, { opacity: 1, x: 0, stagger: 0.12, duration: 0.9, ease: "power3.out" }) });
    $$(".cine").forEach(sec => gsap.fromTo($("video", sec), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } }));
    gsap.fromTo(".hero-portrait video", { scale: 1.45 }, { scale: 1.6, transformOrigin: "50% 0", ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true } });
    $$(".seal").forEach(s => gsap.fromTo(s, { scale: 0.85 }, { scale: 1.1, ease: "none", scrollTrigger: { trigger: s.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
    gsap.fromTo(".fin-hb", { letterSpacing: "0.3em" }, { letterSpacing: "0.04em", ease: "power2.out", scrollTrigger: { trigger: ".fin-hb", start: "top 95%", end: "top 45%", scrub: true } });
    once($(".fin-hb"), () => { burst(160, innerWidth / 2, innerHeight * 0.4); }, 0.8);
  } else {
    $$(".rv").forEach(el => { el.style.opacity = 1; el.style.transform = "none"; });
  }

  /* ---------------- intro ---------------- */
  const nameEl = $(".intro-name");
  nameEl.classList.remove("shine");
  nameEl.innerHTML = [...nameEl.textContent].map(ch => `<span class="shine" aria-hidden="true">${ch}</span>`).join("");
  function playIntro() {
    if (!HAS_GSAP || RM) return;
    gsap.timeline()
      .fromTo("[data-intro]", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.25, ease: "power3.out" })
      .fromTo(".intro-name span", { opacity: 0, y: 40, rotateX: -90 }, { opacity: 1, y: 0, rotateX: 0, stagger: 0.07, duration: 0.9, ease: "back.out(1.8)" }, 0.2)
      .fromTo("#intro .seal", { opacity: 0, scale: 0.6 }, { opacity: 0.5, scale: 1, duration: 2.4, ease: "power2.out" }, 0);
  }
  playIntro();

  let entered = false;
  function unlock() {
    if (entered) return;
    entered = true;
    document.body.classList.remove("locked");
    lenis && lenis.start();
    nav.classList.add("on"); sBtn.classList.add("on");
    HAS_GSAP && ScrollTrigger.refresh();
  }
  $("#enter").addEventListener("click", () => {
    if (entered) { scrollTo("#hero"); return; }
    if (!HAS_GSAP || RM) { unlock(); scrollTo("#hero"); return; }
    const portal = $("#portal");
    gsap.timeline()
      .to(portal, { scale: Math.hypot(innerWidth, innerHeight) / 18, duration: 1.1, ease: "power3.in" })
      .add(() => { unlock(); if (lenis) lenis.scrollTo("#hero", { immediate: true, force: true }); else $("#hero").scrollIntoView(); })
      .to(portal, { opacity: 0, duration: 0.9, ease: "power2.out" })
      .set(portal, { scale: 0, opacity: 1 })
      .add(() => banner("WELCOME", "to the land of dawn"), "-=0.6");
  });
  if (location.hash && location.hash !== "#intro") unlock();
  addEventListener("load", () => { if (!entered) { window.scrollTo(0, 0); lenis && lenis.scrollTo(0, { immediate: true, force: true }); } });

  $("#replay").addEventListener("click", () => {
    scrollTo("#intro", { duration: 2.6 });
    setTimeout(playIntro, 1500);
  });

  /* ---------------- performance: pause CSS animations in off-screen sections ---------------- */
  const pio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("paused", !e.isIntersecting)), { rootMargin: "100px 0px" });
  $$("main > section").forEach(s => pio.observe(s));

  /* ---------------- hidden message: STILL ANGRY that u left MLBB ---------------- */
  const toast = document.createElement("div");
  toast.id = "eggToast"; toast.setAttribute("role", "status");
  toast.innerHTML = `<b>STILL ANGRY</b><span>that u left MLBB 😤</span><small>(secret found · the teammate remembers)</small>`;
  document.body.appendChild(toast);
  let tT;
  function secret() {
    toast.classList.add("show"); burst(90, innerWidth / 2, innerHeight / 2); tone(220, 0.4); tone(196, 0.6, 0.2);
    clearTimeout(tT); tT = setTimeout(() => toast.classList.remove("show"), 3200);
  }
  toast.addEventListener("click", () => toast.classList.remove("show"));
  // 1) collect the 4 faint words hidden at the bottom-right of sections
  const eggs = $$(".egg"), got = new Set();
  eggs.forEach((e, i) => e.addEventListener("click", () => {
    e.classList.add("found"); got.add(i);
    if (got.size === eggs.length) secret();
  }));
  // 2) tap the swan on the cake (or the wax seal) 5 times quickly
  [".topper", ".envelope .wax"].forEach(sel => {
    const el = $(sel); if (!el) return;
    let n = 0, t0 = 0; el.style.pointerEvents = "auto"; el.style.cursor = "pointer";
    el.addEventListener("click", e => {
      const now = Date.now(); n = now - t0 < 700 ? n + 1 : 1; t0 = now;
      if (n >= 5) { n = 0; e.stopPropagation(); secret(); }
    });
  });
  // 3) leave the tab and come back
  const title = document.title;
  document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "STILL ANGRY that u left MLBB 😤" : title; });
  // 4) for the curious ones who open devtools
  console.log("%cSTILL ANGRY that u left MLBB 😤", "font:800 22px Cinzel,serif;color:#ff6b7d");

  onScroll();
})();
