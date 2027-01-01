// Shared section navigation.
// Touch stays native so iPhone Chrome can keep compositor momentum.
(() => {
    const root = document.documentElement;
    const sections = [...document.querySelectorAll("main > section:not([hidden]), footer")];
    const header = document.querySelector(".site-header");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(pointer: coarse)");
    let frame, destination, scrollIdle;
    const blocked = () => window.visualViewport?.scale > 1.01 ||
        document.querySelector("dialog[open], .site-nav.is-open");

    function viewportHeight() {
        return Math.round(window.visualViewport?.height || innerHeight);
    }

    function release() {
        cancelAnimationFrame(frame);
        destination = null;
        root.style.removeProperty("scroll-snap-type");
        root.style.removeProperty("scroll-behavior");
    }

    function takeControl() {
        cancelAnimationFrame(frame);
        root.style.scrollSnapType = "none";
        root.style.scrollBehavior = "auto";
    }

    function position(index) {
        if (!index) return 0;
        return sections[index].getBoundingClientRect().top + scrollY - (header?.offsetHeight || 0);
    }

    function currentIndex() {
        const y = Math.max(0, scrollY);
        let i = sections.length - 1;
        while (i > 0 && position(i) > y + 3) i--;
        return i;
    }

    function adjacent(step) {
        const y = Math.max(0, scrollY);
        const i = destination ?? currentIndex();
        if (destination == null) {
            if (step < 0 && y > position(i) + 3) return null;
            if (step > 0 && sections[i].getBoundingClientRect().bottom > viewportHeight() + 3) return null;
        }
        return sections[i + step] ? i + step : null;
    }

    function landing(index, step) {
        const top = position(index);
        if (step > 0) return top;
        const next = sections[index + 1];
        if (!next) return top;
        return Math.max(top, position(index + 1) + (header?.offsetHeight || 0) - viewportHeight());
    }

    function move(index, step) {
        takeControl();
        destination = index;
        const origin = scrollY;
        const begin = performance.now();
        const distance = Math.abs(landing(index, step) - origin);
        const duration = reduced.matches ? 0 : Math.min(420, 180 + distance * 0.28);
        function tick(now) {
            const end = landing(index, step);
            const t = duration ? Math.min(1, Math.max(0, (now - begin) / duration)) : 1;
            window.scrollTo(0, origin + (end - origin) * (1 - (1 - t) ** 3));
            frame = requestAnimationFrame(t < 1 ? tick : release);
        }
        frame = requestAnimationFrame(tick);
        if (sections[index]?.id) history.replaceState(null, "", "#" + sections[index].id);
    }

    window.addEventListener("touchstart", () => {
        if (destination != null) release();
    }, { passive: true });

    let lastWheel = -Infinity;
    let lastStep = 0;
    window.addEventListener("wheel", event => {
        if (coarse.matches || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) || blocked()) return;
        const step = Math.sign(event.deltaY);
        const momentum = step === lastStep && event.timeStamp - lastWheel < 150;
        lastWheel = event.timeStamp;
        lastStep = step;
        if (momentum && destination != null) {
            event.preventDefault();
            return;
        }
        const next = adjacent(step);
        if (next == null) return;
        event.preventDefault();
        if (!momentum) move(next, step);
    }, { passive: false });

    window.addEventListener("scroll", () => {
        root.classList.add("is-scrolling");
        clearTimeout(scrollIdle);
        scrollIdle = setTimeout(() => root.classList.remove("is-scrolling"), 140);
    }, { passive: true });

    for (const event of ["touchcancel", "orientationchange", "keydown"]) {
        window.addEventListener(event, release, { passive: true });
    }
})();
