const toggle = document.getElementById("theme");
function setTheme(light) {
    document.documentElement.classList.toggle("light", light);
    toggle.textContent = light ? "☾" : "☼";
    toggle.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
}
toggle.hidden = false;
toggle.onclick = () => setTheme(!document.documentElement.classList.contains("light"));
document.getElementById("footerYear").textContent = new Date().getFullYear();

const masthead = document.querySelector("header");
function measureHeader() {
    document.documentElement.style.setProperty("--masthead", masthead.offsetHeight + "px");
}
measureHeader();
new ResizeObserver(measureHeader).observe(masthead);

const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const items = document.querySelectorAll(
    ".portrait svg, .intro, .bio, h2, .statement, .portfolio-stats article, " +
    ".portfolio-skill-row, .portfolio-work-card, .journey-list li, .footer-invite, .footer-mark, .footer-directory"
);

// Animate only on entry. Long sections retain native scrolling in either direction.
const reveals = new IntersectionObserver(entries => {
    if (!motion.matches) return;
    const entering = entries.filter(entry => entry.isIntersecting);
    const fromBelow = entering[0]?.boundingClientRect.top > innerHeight / 2;
    if (!fromBelow && scrollY > 0) entering.reverse();
    entering.forEach(({ target, boundingClientRect }, index) => {
        const offset = boundingClientRect.top < 0 ? -26 : 26;
        target.animate([
            { opacity: 0, transform: 'translateY(' + offset + 'px)' },
            { opacity: 1, transform: 'translateY(0)' }
        ], {
            duration: 540,
            delay: Math.min(index, 4) * 60,
            easing: "cubic-bezier(.2,.75,.25,1)",
            fill: "backwards"
        });
    });
}, { rootMargin: "-4% 0px", threshold: 0 });

items.forEach(item => reveals.observe(item));

// Track across the portrait too, so the highlight passes behind the photo.
const portrait = document.querySelector(".portrait");
const titleArt = portrait.querySelector("svg");
const glow = document.getElementById("nameGlow");
function highlightName(event) {
    const point = new DOMPoint(event.clientX, event.clientY)
        .matrixTransform(titleArt.getScreenCTM().inverse());
    const { width, height } = titleArt.viewBox.baseVal;
    const inside = point.x >= 0 && point.x <= width && point.y >= 0 && point.y <= height;
    titleArt.classList.toggle("is-lit", inside);
    if (inside) {
        glow.setAttribute("cx", point.x);
        glow.setAttribute("cy", point.y);
    }
}
portrait.addEventListener("pointerdown", highlightName);
portrait.addEventListener("pointermove", highlightName);
portrait.addEventListener("pointerleave", () => titleArt.classList.remove("is-lit"));

const footerMark = document.querySelector(".footer-mark");
const footerLight = document.getElementById("footerLight");
footerMark.addEventListener("pointermove", event => {
    const point = new DOMPoint(event.clientX, event.clientY)
        .matrixTransform(footerMark.getScreenCTM().inverse());
    footerLight.setAttribute("cx", point.x);
    footerLight.setAttribute("cy", point.y);
});
if (motion.matches && matchMedia("(hover: none)").matches) {
    const sweep = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        sweep.disconnect();
        const start = performance.now();
        function move(now) {
            const t = Math.min(1, (now - start) / 1800);
            footerLight.setAttribute("cx", 105 + 1010 * Math.sin(Math.PI * t));
            if (t < 1) requestAnimationFrame(move);
        }
        requestAnimationFrame(move);
    });
    sweep.observe(footerMark);
}

// Native snapping can return short gestures to their starting section.
const stops = [masthead, ...document.querySelectorAll("main > section[id]:not([hidden]), footer")];
let targetY = null;
let release;
function finishStep() {
    clearTimeout(release);
    targetY = null;
}
window.addEventListener("resize", finishStep);
window.addEventListener("keydown", finishStep);
document.addEventListener("click", finishStep);

function nextStop(direction) {
    const y = targetY ?? window.scrollY;
    const tops = stops.map(el => el.getBoundingClientRect().top + window.scrollY);
    const current = tops.findLastIndex(top => top <= y + 2);
    const bottom = tops[current + 1] ?? document.documentElement.scrollHeight;
    // Leave room to read any content that extends beyond one screen.
    if (direction > 0 && bottom > y + innerHeight + 2) return null;
    if (direction < 0 && y > tops[current] + 2) return null;
    const next = tops[current + direction];
    if (next == null) return null;
    return direction > 0 ? next : Math.max(next, tops[current] - innerHeight);
}

function stepTo(top) {
    targetY = top;
    window.scrollTo({ top, behavior: motion.matches ? "smooth" : "instant" });
    clearTimeout(release);
    release = setTimeout(finishStep, motion.matches ? 700 : 80);
}

let lastWheel = -Infinity;
let lastDirection = 0;
window.addEventListener("wheel", event => {
    if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const direction = Math.sign(event.deltaY);
    const momentum = direction === lastDirection && event.timeStamp - lastWheel < 150;
    lastWheel = event.timeStamp;
    lastDirection = direction;
    if (momentum && targetY !== null) {
        event.preventDefault();
        return;
    }
    const next = nextStop(direction);
    if (next === null) return;
    event.preventDefault();
    if (!momentum) stepTo(next);
}, { passive: false });

let startTouch;
let swipeTarget;
window.addEventListener("touchstart", event => {
    startTouch = event.touches.length === 1 ? event.touches[0] : null;
    swipeTarget = undefined;
}, { passive: true });
window.addEventListener("touchmove", event => {
    if (!startTouch || !event.cancelable) return;
    const touch = event.touches[0];
    const dy = startTouch.clientY - touch.clientY;
    if (swipeTarget === undefined) {
        if (Math.abs(dy) <= Math.abs(startTouch.clientX - touch.clientX)) return;
        swipeTarget = nextStop(Math.sign(dy));
    }
    if (swipeTarget != null) event.preventDefault();
}, { passive: false });
window.addEventListener("touchend", event => {
    if (startTouch && swipeTarget != null &&
        Math.abs(startTouch.clientY - event.changedTouches[0].clientY) >= 32) {
        stepTo(swipeTarget);
    }
    startTouch = null;
}, { passive: true });
