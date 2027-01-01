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
const coarse = matchMedia("(pointer: coarse)");
const items = document.querySelectorAll("main > section:not([hidden]), footer");

// Desktop can fade a section in. Touch keeps sections fully painted so iPhone Chrome stays smooth.
if (motion.matches && !coarse.matches) {
    const reveals = new IntersectionObserver(entries => {
        entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
            if (target.dataset.revealed) return;
            target.dataset.revealed = "true";
            target.animate([
                { opacity: 0.35 },
                { opacity: 1 }
            ], {
                duration: 320,
                easing: "cubic-bezier(.2,.75,.25,1)",
                fill: "backwards"
            });
        });
    }, { rootMargin: "-6% 0px", threshold: 0.12 });

    items.forEach(item => reveals.observe(item));
}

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
