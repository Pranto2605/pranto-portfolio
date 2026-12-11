// Nav: solid on scroll, progress bar, mobile menu
const nav = document.getElementById("nav"), bar = document.getElementById("bar");
const menu = document.getElementById("menu"), burger = document.getElementById("burger");
addEventListener("scroll", () => {
  const h = document.documentElement;
  bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%";
  nav.classList.toggle("scrolled", scrollY > 60);
}, { passive: true });
burger.onclick = () => { menu.classList.toggle("open"); burger.classList.toggle("open"); };
menu.querySelectorAll("a").forEach(a => a.onclick = () => { menu.classList.remove("open"); burger.classList.remove("open"); });

// Scroll reveal with gentle stagger
document.querySelectorAll(".reveal").forEach((el, i) => el.style.transitionDelay = (i % 3) * 110 + "ms");
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// Count-up numbers
const co = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  const b = e.target, to = +b.dataset.n, dec = +(b.dataset.d || 0), t0 = performance.now();
  (function tick(now) {
    const p = Math.min((now - t0) / 1800, 1);
    b.textContent = (to * (1 - Math.pow(1 - p, 4))).toFixed(dec);
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  co.unobserve(b);
}), { threshold: .6 });
document.querySelectorAll("[data-n]").forEach(b => co.observe(b));

// Subtle parallax on hero photo
const photo = document.querySelector(".arch");
addEventListener("mousemove", e => {
  if (innerWidth < 900) return;
  const x = (e.clientX / innerWidth - .5) * 14, y = (e.clientY / innerHeight - .5) * 10;
  photo.style.transform = `translate(${x}px,${y}px)`;
});

// Highlight the current section in the nav
const spy = [...document.querySelectorAll("#menu a:not(.cv)")];
const so = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) spy.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
spy.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) so.observe(s); });

// Shevella photo gallery: uses any images found in images/shevella-1..3.jpg, otherwise keeps the colour bars
addEventListener("load", () => {
  const all = [...document.querySelectorAll("#shevGallery .slide")];
  const slides = all.filter(i => i.naturalWidth > 0);
  all.filter(i => !slides.includes(i)).forEach(i => i.remove());
  if (!slides.length) return;
  document.getElementById("shevGallery").classList.add("has-photos");
  let n = 0; slides[0].classList.add("on");
  if (slides.length > 1) setInterval(() => {
    const old = slides[n]; n = (n + 1) % slides.length;
    old.classList.add("prev"); old.classList.remove("on"); slides[n].classList.add("on");
    setTimeout(() => old.classList.remove("prev"), 1300);
  }, 3500);
});

// Fit the rotating badge text exactly around its ring, whatever font is loaded
const fitBadge = () => {
  const t = document.querySelector(".badge text");
  if (!t) return;
  t.style.letterSpacing = "0px";
  const ls = (2 * Math.PI * 47 - t.getComputedTextLength()) / t.textContent.length;
  t.style.letterSpacing = ls - 0.15 + "px";
};
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fitBadge);

// Colour mode: Ocean (default) or Dark, remembered on this device
(() => {
  const root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]');
  const paint = () => { if (meta) meta.content = root.dataset.theme === "dark" ? "#050708" : "#082633"; };
  paint();
  document.querySelectorAll(".theme button").forEach(b => b.addEventListener("click", () => {
    root.classList.add("theming");
    if (b.dataset.mode === "dark") root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
    try { localStorage.setItem("theme", b.dataset.mode); } catch (e) {}
    paint();
    setTimeout(() => root.classList.remove("theming"), 650);
  }));
})();

// Opening screen: name appears, counter runs to 100, then the screen slides away
(() => {
  const root = document.documentElement, loader = document.getElementById("loader");
  if (!loader) { root.classList.remove("loading"); return; }
  const count = document.getElementById("lcount"), bar = document.getElementById("lbar");
  let loaded = document.readyState === "complete", finished = false;
  addEventListener("load", () => { loaded = true; });
  const finish = () => {
    if (finished) return; finished = true;
    loader.classList.add("done");
    setTimeout(() => root.classList.remove("loading"), 600);
    setTimeout(() => loader.remove(), 1500);
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { loader.remove(); root.classList.remove("loading"); return; }
  const t0 = performance.now(), DUR = 2300;
  (function tick(now) {
    const p = Math.min((now - t0) / DUR, 1), e = 1 - Math.pow(1 - p, 3);
    let v = Math.round(e * 100);
    if (p === 1 && !loaded) v = 99;
    count.textContent = v; bar.style.transform = "scaleX(" + v / 100 + ")";
    if (v < 100) requestAnimationFrame(tick); else setTimeout(finish, 400);
  })(t0);
  setTimeout(finish, 9000);
})();

// Bubble that trails the mouse arrow (only on devices with a mouse)
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const dot = document.createElement("div");
  dot.className = "dot-cursor"; dot.setAttribute("aria-hidden", "true"); dot.innerHTML = "<i></i>";
  document.body.appendChild(dot);
  const ease = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.16;
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener("mousemove", e => {
    x = e.clientX; y = e.clientY; dot.classList.add("on");
    dot.classList.toggle("grow", !!(e.target.closest && e.target.closest("a, button, .skill, .row, .cert, .chips span")));
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => dot.classList.remove("on"));
  addEventListener("mousedown", () => dot.classList.add("press"));
  addEventListener("mouseup", () => dot.classList.remove("press"));
  (function follow() {
    cx += (x - cx) * ease; cy += (y - cy) * ease;
    dot.style.transform = "translate(" + cx + "px," + cy + "px)";
    requestAnimationFrame(follow);
  })();
}

// Certificates: cards, filter tabs and the details window
(() => {
  const CERTS = [
    { title: "Fundamentals of Remote Sensing", issuer: "NASA ARSET", kind: "Certificate of completion", cat: "earth", short: "Dec 2026", date: "December 7, 2026", img: "images/certificates/nasa-arset-remote-sensing.jpg", pdf: "files/certificates/nasa-arset-remote-sensing.pdf", tag: "Certificate", desc: "Completed the Fundamentals of Remote Sensing training from the NASA Applied Remote Sensing Training (ARSET) Program.", skills: ["Remote Sensing", "Earth Observation", "Satellite Data"] },
    { title: "AI for All: From Basics to GenAI Practice", issuer: "NVIDIA", kind: "Certificate of completion", cat: "ai", short: "Dec 2026", date: "December 9, 2026", img: "images/certificates/nvidia-ai-for-all.jpg", pdf: "files/certificates/nvidia-ai-for-all.pdf", tag: "Certificate", desc: "Completed the course AI for All: From Basics to GenAI Practice, awarded by NVIDIA.", skills: ["Artificial Intelligence", "Generative AI"] },
    { title: "Fundamentals of Agents", issuer: "Hugging Face", kind: "Certificate of achievement", cat: "ai", short: "Dec 2026", date: "December 8, 2026", img: "images/certificates/huggingface-agents-fundamentals.jpg", pdf: "files/certificates/huggingface-agents-fundamentals.pdf", tag: "Certificate", desc: "Completed Unit 1, Foundations of Agents, in the Hugging Face Agents Course.", skills: ["AI Agents", "Agent Foundations"] },
    { title: "Claude Code in Action", issuer: "Claude Academy", kind: "Course completion badge", cat: "ai", short: "Dec 2026", date: "December 7, 2026", img: "images/certificates/claude-code-in-action.jpg", pdf: "files/certificates/claude-code-in-action.pdf", verify: "https://academy.claude.com/verify/12b6405245ca4348160f6d4213b123af", tag: "Course badge", desc: "Course completion badge from Claude Academy for Claude Code in Action.", skills: ["Claude Code", "AI-assisted Coding"] },
    { title: "Introduction to Model Context Protocol", issuer: "Claude Academy", kind: "Course completion badge", cat: "ai", short: "Dec 2026", date: "December 8, 2026", img: "images/certificates/claude-intro-to-mcp.jpg", pdf: "files/certificates/claude-intro-to-mcp.pdf", verify: "https://academy.claude.com/verify/e5242900daa7fe6172922042299bf8b0", tag: "Course badge", desc: "Course completion badge from Claude Academy for Introduction to Model Context Protocol.", skills: ["Model Context Protocol", "AI Integrations"] },
    { title: "Introduction to Networking", issuer: "NVIDIA", kind: "Certificate of completion", cat: "ai", short: "Dec 2026", date: "December 9, 2026", img: "images/certificates/nvidia-intro-networking.jpg", pdf: "files/certificates/nvidia-intro-networking.pdf", tag: "Certificate", desc: "Completed the course Introduction to Networking, awarded by NVIDIA.", skills: ["Networking Fundamentals"] },
    { title: "SONiC Essentials", issuer: "NVIDIA", kind: "Certificate of completion", cat: "ai", short: "Dec 2026", date: "December 9, 2026", img: "images/certificates/nvidia-sonic-essentials.jpg", thumb: "images/certificates/nvidia-sonic-essentials-card.jpg", pdf: "files/certificates/nvidia-sonic-essentials.pdf", tag: "Certificate", desc: "Completed the course SONiC Essentials by NVIDIA.", skills: ["Networking", "SONiC"] },
    { title: "Structured Cabling for AI Factories", issuer: "NVIDIA", kind: "Certificate of completion", cat: "ai", short: "Dec 2026", date: "December 9, 2026", img: "images/certificates/nvidia-structured-cabling.jpg", pdf: "files/certificates/nvidia-structured-cabling.pdf", tag: "Certificate", desc: "Completed the course Structured Cabling for AI Factories, awarded by NVIDIA.", skills: ["Structured Cabling", "AI Infrastructure"] },
    { title: "Fundamentals of digital marketing", issuer: "Google", kind: "Certificate of completion", cat: "marketing", short: "Dec 2026", date: "December 10, 2026", img: "images/certificates/google-digital-marketing-fundamentals.jpg", pdf: "files/certificates/google-digital-marketing-fundamentals.pdf", tag: "Certificate", desc: "Completed the Fundamentals of digital marketing course by Google. Completion ID: 493250269.", skills: ["Digital Marketing", "Online Marketing Basics"] },
    { title: "Grow your audience with Advantage+ app campaigns", issuer: "Meta Blueprint", kind: "Certificate", cat: "marketing", short: "Dec 2026", date: "December 8, 2026", img: "images/certificates/meta-advantage-plus.jpg", pdf: "files/certificates/meta-advantage-plus.pdf", tag: "Certificate", desc: "Meta Blueprint certificate for the course Grow your audience with Advantage+ app campaigns.", skills: ["Digital Marketing", "Meta Ads", "App Campaigns"] }
  ];
  const CATS = [["all", "All"], ["ai", "AI & Technology"], ["earth", "Earth Observation"], ["marketing", "Digital Marketing"]];
  const grid = document.getElementById("certGrid"), tabs = document.getElementById("certTabs"), modal = document.getElementById("certModal");
  if (!grid || !tabs || !modal) return;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  let lastFocus = null, closing = 0;

  const openModal = (c, from) => {
    clearTimeout(closing); lastFocus = from;
    $("mImg").src = c.img; $("mImg").alt = c.title + " certificate";
    $("mOpen").href = c.pdf;
    const v = $("mVerify"); if (c.verify) { v.href = c.verify; v.hidden = false; } else v.hidden = true;
    $("mTag").textContent = c.tag; $("mTitle").textContent = c.title;
    $("mSub").textContent = c.issuer + " \u00B7 " + c.date; $("mDesc").textContent = c.desc;
    const s = $("mSkills"); s.textContent = ""; c.skills.forEach(k => s.appendChild(el("span", "", k)));
    modal.hidden = false; document.documentElement.classList.add("modal-open");
    requestAnimationFrame(() => { modal.classList.add("open"); $("mClose").focus(); });
  };
  const closeModal = () => {
    if (modal.hidden) return;
    modal.classList.remove("open"); document.documentElement.classList.remove("modal-open");
    closing = setTimeout(() => { modal.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus();
  };
  $("mClose").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

  const cards = CERTS.map((c, i) => {
    const card = el("article", "cert reveal"); card.dataset.cat = c.cat; card.tabIndex = 0;
    card.setAttribute("role", "button"); card.setAttribute("aria-label", "View details: " + c.title);
    const box = el("div", "cert-img"), img = new Image(); img.src = c.thumb || c.img; img.alt = c.title + " certificate"; img.loading = "lazy";
    box.style.cssText = "position:relative;overflow:hidden;display:block;padding:0;aspect-ratio:16/10";
    img.style.cssText = "position:absolute;left:16px;top:16px;width:calc(100% - 32px);height:calc(100% - 32px);max-width:none;max-height:none;object-fit:contain;border-radius:0;box-shadow:none;background:none;filter:drop-shadow(0 6px 12px rgba(0,0,0,.2))";
    box.appendChild(img);
    const body = el("div", "cert-body"), meta = el("div", "cert-meta"), iss = el("span", "cert-issuer");
    iss.appendChild(el("i")); iss.appendChild(document.createTextNode(c.issuer)); meta.append(iss, el("time", "", c.short));
    const foot = el("div", "cert-foot"); foot.append(el("span", "", "Details"), el("b", "", "\u2197"));
    body.append(meta, el("h3", "", c.title), el("p", "cert-org", c.kind), foot);
    card.append(box, body); grid.appendChild(card);
    card.addEventListener("click", () => openModal(c, card));
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(c, card); } });
    card.style.transitionDelay = (i % 3) * 90 + "ms"; io.observe(card);
    return card;
  });

  CATS.forEach(([key, label], n) => {
    const count = key === "all" ? CERTS.length : CERTS.filter(c => c.cat === key).length;
    if (!count) return;
    const b = el("button", n === 0 ? "on" : "", label); b.type = "button"; b.appendChild(el("b", "", String(count)));
    b.addEventListener("click", () => {
      tabs.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      cards.forEach(card => { const show = key === "all" || card.dataset.cat === key; card.hidden = !show; if (show) card.classList.add("in"); });
    });
    tabs.appendChild(b);
  });
})();

// Soft glow behind whatever the mouse is over, or whatever a finger is touching on a phone
(() => {
  document.querySelectorAll("section, .skill, .row, .fact, .steps li, .meta div, .shev, .cert").forEach(el => el.classList.add("gl"));
  let active = new Set(), queued = false, px = 0, py = 0, target = null, touching = false, hideTimer = 0;

  const paint = (x, y, t) => {
    const next = new Set();
    let n = t && t.closest ? t.closest(".gl") : null;
    while (n) { next.add(n); n = n.parentElement ? n.parentElement.closest(".gl") : null; }
    next.forEach(el => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", x - r.left + "px");
      el.style.setProperty("--my", y - r.top + "px");
      el.classList.add("glowing");
    });
    active.forEach(el => { if (!next.has(el)) el.classList.remove("glowing"); });
    active = next;
  };
  const clearAll = () => { active.forEach(el => el.classList.remove("glowing")); active = new Set(); };
  const schedule = () => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; paint(px, py, target); });
  };

  // Mouse (laptop / PC)
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    addEventListener("mousemove", e => { px = e.clientX; py = e.clientY; target = e.target; schedule(); }, { passive: true });
    document.documentElement.addEventListener("mouseleave", clearAll);
  }

  // Finger (phone / tablet): glow follows the touch point, also while the page scrolls under the finger
  const touchPoint = e => {
    const t = e.touches && e.touches[0]; if (!t) return;
    px = t.clientX; py = t.clientY; target = document.elementFromPoint(px, py);
  };
  addEventListener("touchstart", e => { clearTimeout(hideTimer); touching = true; touchPoint(e); schedule(); }, { passive: true });
  addEventListener("touchmove", e => { touchPoint(e); schedule(); }, { passive: true });
  addEventListener("scroll", () => { if (touching) { target = document.elementFromPoint(px, py); schedule(); } }, { passive: true });
  const release = () => { touching = false; clearTimeout(hideTimer); hideTimer = setTimeout(clearAll, 450); };
  addEventListener("touchend", release, { passive: true });
  addEventListener("touchcancel", release, { passive: true });
})();