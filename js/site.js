// Small bits of interactivity. The site still works if this doesn't load.
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

// 0. Every page opens at the very top. The browser isn't allowed to restore an
//    old scroll position, and a leftover "#main" is tidied out of the address.
//    (A link to a specific section, like /page/#something, still jumps there.)
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (location.hash === "#main" || location.hash === "#") {
  history.replaceState(history.state, "", location.pathname + location.search);
}
const toVeryTop = () => { if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" }); };
toVeryTop();
addEventListener("load", toVeryTop);

// "Back to top" in the footer glides to the very top without changing the address
document.querySelectorAll(".to-top").forEach((link) =>
  link.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }));

// 1. Header gets a subtle background once you scroll, and the thin bar under
//    it shows how far down the page you are
const header = document.querySelector(".site-header");
const progress = document.querySelector(".scroll-progress");
const hero = document.querySelector(".hero-image, .page-banner");
const heroPhoto = hero && hero.querySelector(".photo-move");
let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = scrollY;
    if (header) header.classList.toggle("scrolled", y > 8);
    if (progress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.setProperty("--progress", max > 0 ? Math.min(y / max, 1) : 0);
    }
    // Parallax: the castle photo scrolls a little slower than the text
    if (heroPhoto && !reduceMotion && y < hero.offsetHeight + hero.offsetTop) {
      heroPhoto.style.setProperty("--parallax", `${(y * 0.3).toFixed(1)}px`);
    }
    ticking = false;
  });
};
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();

// 2. Fade things in as they scroll into view
const items = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  items.forEach((el) => io.observe(el));
} else {
  items.forEach((el) => el.classList.add("in"));
}

// 3. Cards: a soft spotlight follows the mouse, and the Focus and Projects
//    cards tilt slightly towards it (only with a mouse, not on phones)
document.querySelectorAll(".card").forEach((card) => {
  const tilts = finePointer && !reduceMotion && card.closest(".glow-cards");
  if (tilts) card.classList.add("tilt");
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    card.style.setProperty("--mx", `${x}px`);
    card.style.setProperty("--my", `${y}px`);
    if (tilts) {
      card.classList.add("tilting");
      card.style.setProperty("--ry", `${((x / r.width - 0.5) * 6).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${((0.5 - y / r.height) * 6).toFixed(2)}deg`);
    }
  });
  if (tilts) card.addEventListener("pointerleave", () => {
    card.classList.remove("tilting");   // eases back flat slowly
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  });
});

// 4. Pause the hero's moving parts (typing cursor, photo zoom) once it's
//    scrolled out of view, so nothing keeps animating behind the header
let heroVisible = true;
if (hero && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => {
    heroVisible = e.isIntersecting;
    hero.classList.toggle("offscreen", !heroVisible);
  }).observe(hero);
}

// Once the hero's entrance animation finishes, drop it, so the words (and the
// cursor) don't stay on their own blurred layers
document.querySelectorAll(".rise").forEach((el) =>
  el.addEventListener("animationend", () => el.classList.add("done"), { once: true }));

// 5. Typing animation under the name (lines come from src/_data/site.json)
const typing = document.querySelector(".typing");
if (typing && !reduceMotion) {
  const lines = JSON.parse(typing.dataset.lines || "[]");
  const out = typing.querySelector(".typing-text");
  let line = 0, chars = lines[0].length, deleting = true;
  const tick = () => {
    if (!heroVisible) return setTimeout(tick, 600);   // wait until it's back on screen
    if (deleting) {
      chars--;
      if (chars <= 0) { deleting = false; line = (line + 1) % lines.length; }
    } else {
      chars++;
      if (chars >= lines[line].length) { deleting = true; out.textContent = lines[line]; return setTimeout(tick, 2200); }
    }
    out.textContent = lines[line].slice(0, Math.max(chars, 0));
    setTimeout(tick, deleting ? 35 : 70);
  };
  setTimeout(tick, 2600);   // let the first line sit for a moment
}

// 7. Open pages almost instantly: when you hover over a link to another page on this
//    site (or touch it on a phone), fetch that page in the background so it's ready
//    by the time the click lands. Chrome and Edge already do this from the
//    "speculationrules" in the page head, so this is for Safari and Firefox.
const supportsRules = HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules");
if (!supportsRules && !(navigator.connection && navigator.connection.saveData)) {
  const fetched = new Set([location.pathname]);
  const useLink = document.createElement("link").relList.supports?.("prefetch");
  const prefetch = (a) => {
    if (!a || a.origin !== location.origin || a.target === "_blank" || a.hasAttribute("download")) return;
    const url = a.pathname + a.search;
    if (fetched.has(url) || a.pathname === location.pathname) return;
    fetched.add(url);
    if (useLink) {
      const l = document.createElement("link");
      l.rel = "prefetch"; l.href = url;
      document.head.appendChild(l);
    } else {
      fetch(url, { credentials: "same-origin", priority: "low" }).catch(() => {});
    }
  };
  let hoverTimer;
  document.addEventListener("mouseover", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => prefetch(a), 65);   // ignore links the mouse just passes over
  }, { passive: true });
  document.addEventListener("mouseout", () => clearTimeout(hoverTimer), { passive: true });
  document.addEventListener("touchstart", (e) => prefetch(e.target.closest && e.target.closest("a[href]")), { passive: true });
}

// 6. Market ticker under the hero (free TradingView widget). Skipped for
//    people who turn off animations, since the strip scrolls constantly.
const ticker = document.querySelector(".ticker-widget");
if (ticker) {
  if (reduceMotion) {
    document.documentElement.classList.add("no-ticker");
  } else {
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    s.async = true;
    s.textContent = JSON.stringify({
      symbols: [
        { proName: "CAPITALCOM:UK100", title: "FTSE 100" },
        { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
        { proName: "FX:GBPUSD", title: "GBP/USD" },
        { proName: "FX:EURGBP", title: "EUR/GBP" },
        { proName: "OANDA:XAUUSD", title: "Gold" }
      ],
      showSymbolLogo: true,
      isTransparent: true,
      displayMode: "adaptive",
      colorTheme: "dark",
      locale: "en"
    });
    ticker.appendChild(s);
  }
}
