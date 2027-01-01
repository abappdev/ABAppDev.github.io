// One gesture per section. Leave scrolling inside tall sections to the browser.
(() => {
    const root = document.documentElement;
    const sections = [...document.querySelectorAll("main > section:not([hidden]), footer")];
    const header = document.querySelector(".site-header");
    let start, target, frame, destination;

    function stop() {
        cancelAnimationFrame(frame);
        destination = null;
        root.style.removeProperty("scroll-snap-type");
        root.style.removeProperty("scroll-behavior");
    }

    function move(top) {
        cancelAnimationFrame(frame);
        destination = top;
        root.style.scrollSnapType = "none";
        root.style.scrollBehavior = "auto";
        const origin = scrollY;
        const begin = performance.now();
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        function tick(now) {
            const t = reduced ? 1 : Math.min(1, Math.max(0, (now - begin) / 480));
            window.scrollTo(0, origin + (top - origin) * t * t * (3 - 2 * t));
            frame = requestAnimationFrame(t < 1 ? tick : stop);
        }
        frame = requestAnimationFrame(tick);
    }

    function adjacent(step) {
        const inset = header?.offsetHeight || 0;
        const y = destination ?? Math.max(0, scrollY);
        const offsets = sections.map((section, i) =>
            i ? section.getBoundingClientRect().top + scrollY - inset : 0);
        let i = offsets.length - 1;
        while (i > 0 && offsets[i] > y + 3) i--;
        const next = offsets[i + step];
        if (next == null) return null;
        const available = innerHeight - inset;
        if (step > 0) return next - y > available + 3 ? null : next;
        return y - offsets[i] > 3 ? null : Math.max(next, offsets[i] - available);
    }

    window.addEventListener("touchstart", event => {
        start = null;
        target = undefined;
        if (event.touches.length !== 1 || window.visualViewport?.scale > 1 ||
            document.querySelector("dialog[open], .site-nav.is-open")) return;
        start = event.touches[0];
    }, { passive: true });

    window.addEventListener("touchmove", event => {
        if (!start || !event.cancelable) return;
        const touch = event.touches[0];
        const dy = start.clientY - touch.clientY;
        if (target === undefined) {
            if (Math.abs(dy) <= Math.abs(start.clientX - touch.clientX)) return;
            target = adjacent(Math.sign(dy));
        }
        if (target != null) event.preventDefault();
    }, { passive: false });

    window.addEventListener("touchend", event => {
        if (start && target != null && Math.abs(start.clientY - event.changedTouches[0].clientY) >= 30) {
            move(target);
        }
        start = null;
    }, { passive: true });
    window.addEventListener("touchcancel", () => { start = null; });
    window.addEventListener("orientationchange", stop);
    window.addEventListener("keydown", stop);
    window.addEventListener("click", stop);
})();
