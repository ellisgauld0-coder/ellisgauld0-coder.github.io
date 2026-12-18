// Small bits of interactivity. The site still works if this doesn't load.

// 1. Header gets a subtle background once you scroll
const header = document.querySelector(".site-header");
const onScroll = () => header && header.classList.toggle("scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true });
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

// 3. Cards: a soft glow follows the mouse
document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

// 4. Typing animation under the name (lines come from src/_data/site.json)
const typing = document.querySelector(".typing");
if (typing && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const lines = JSON.parse(typing.dataset.lines || "[]");
  const out = typing.querySelector(".typing-text");
  let line = 0, chars = lines[0].length, deleting = true;
  const tick = () => {
    const text = lines[line];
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
