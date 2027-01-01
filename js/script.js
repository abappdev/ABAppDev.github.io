(function () {
    const year = document.getElementById("footerYear");
    if (year) year.textContent = String(new Date().getFullYear());

    const pillarDialog = document.getElementById("pillarDialog");
    if (pillarDialog && typeof pillarDialog.showModal === "function") {
        const details = pillarDialog.querySelector(".pillar-details");
        document.querySelectorAll("#pillarGrid .card").forEach(card => {
            const trigger = document.createElement("button");
            trigger.className = "pillar-open";
            trigger.setAttribute("aria-haspopup", "dialog");
            trigger.setAttribute("aria-label", card.querySelector("h3").textContent + " details");
            trigger.addEventListener("click", () => {
                const content = card.querySelectorAll(".card-head, .pillar-list, .soon-pill");
                details.replaceChildren(...Array.from(content, item => item.cloneNode(true)));
                details.querySelector("h3").id = "pillarTitle";
                pillarDialog.style.setProperty("--ink", getComputedStyle(card).getPropertyValue("--ink"));
                pillarDialog.showModal();
                pillarDialog.scrollTop = 0;
            });
            card.append(trigger);
        });
    }

    initNav();
    initSectionScroll();
    initFooterMark();
    initWorkCarousel();
    playBrandIntro();

    async function playBrandIntro() {
        const intro = document.querySelector(".brand-intro");
        if (!intro || prefersReducedMotion() || location.hash || window.scrollY) return;

        const hero = intro.parentElement;
        const logo = document.querySelector(".header-brand");
        const name = intro.querySelector(".intro-name");
        const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
        const controller = new AbortController();
        function finish() {
            controller.abort();
            intro.hidden = true;
            logo.classList.remove("receiving-brand");
            hero.classList.remove("introducing");
        }

        // A navigation or orientation change should never leave the header waiting for the intro.
        for (const event of ["scroll", "orientationchange", "keydown", "pointerdown"]) {
            window.addEventListener(event, finish, { signal: controller.signal, passive: true });
        }
        try {
            hero.classList.add("introducing");
            logo.classList.add("receiving-brand");
            name.textContent = "";
            intro.hidden = false;
            await wait(210);
            for (const letter of "appdev.in<<<works") {
                if (controller.signal.aborted) return;
                name.textContent = letter === "<" ? name.textContent.slice(0, -1) : name.textContent + letter;
                await wait(letter === "n" ? 320 : 68);
            }
            await wait(320);
            if (controller.signal.aborted) return;
            const from = intro.getBoundingClientRect();
            const to = logo.getBoundingClientRect();
            const end = logo.querySelector(".header-brand-text").getBoundingClientRect();
            const scale = (end.right - to.left) / from.width;
            intro.classList.add("landing");
            const landing = intro.animate([
                { transform: "none" },
                { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${scale})` }
            ], { duration: 580, easing: "cubic-bezier(.65,0,.2,1)", fill: "forwards" });
            await wait(320);
            hero.classList.remove("introducing");
            await landing.finished;
        } finally {
            finish();
        }
    }

    if (document.getElementById("heroType")) {
        document.querySelectorAll("#heroType, .header-brand-text").forEach(initWordmark);
    }

    function initWordmark(wordmark) {
        function lightWordmark(event) {
            const bounds = wordmark.getBoundingClientRect();
            wordmark.style.setProperty("--light-x", event.clientX - bounds.left + "px");
            wordmark.style.setProperty("--light-y", event.clientY - bounds.top + "px");
            wordmark.classList.add("is-lit");
        }

        wordmark.addEventListener("pointerenter", lightWordmark);
        wordmark.addEventListener("pointermove", lightWordmark);
        wordmark.addEventListener("pointerleave", function () {
            wordmark.classList.remove("is-lit");
        });
    }

    function initFooterMark() {
        const mark = document.querySelector(".footer-mark");
        if (!mark) return;
        const light = mark.querySelector("radialGradient");
        let frame;

        function place(x, y) {
            light.setAttribute("cx", x);
            light.setAttribute("cy", y);
        }

        mark.addEventListener("pointermove", function (event) {
            cancelAnimationFrame(frame);
            const bounds = mark.getBoundingClientRect();
            place(1200 * (event.clientX - bounds.left) / bounds.width,
                180 * (event.clientY - bounds.top) / bounds.height);
        });

        if (!prefersReducedMotion() && window.matchMedia("(hover: none)").matches) {
            const observer = new IntersectionObserver(function (entries) {
                if (!entries[0].isIntersecting) return;
                observer.disconnect();
                const start = performance.now();
                function sweep(now) {
                    const progress = Math.min(1, (now - start) / 1800);
                    place(105 + 1010 * Math.sin(Math.PI * progress), 90);
                    if (progress < 1) frame = requestAnimationFrame(sweep);
                }
                frame = requestAnimationFrame(sweep);
            });
            observer.observe(mark);
        }
    }

    function prefersReducedMotion() {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function initWorkCarousel() {
        const carousel = document.getElementById("workCarousel");
        if (!carousel) return;

        const slides = [...carousel.querySelectorAll(".work-slide")];
        const visuals = [...carousel.querySelectorAll(".work-visual")];
        const screen = document.getElementById("workScreen");
        const details = document.getElementById("workDetails");
        const reduced = prefersReducedMotion();
        const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");
        let index = 0;
        let timer;
        let pointer;

        function show(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach((slide, i) => {
                const active = i === index;
                slide.classList.toggle("is-active", active);
                slide.hidden = !active;
            });
            visuals.forEach((visual, i) => {
                const active = i === index;
                visual.classList.toggle("is-active", active);
                visual.hidden = !active;
                visual.setAttribute("aria-hidden", active ? "false" : "true");
            });
        }

        function stop() {
            clearInterval(timer);
            timer = null;
        }

        function play() {
            if (reduced || timer) return;
            if (fineHover.matches && carousel.matches(":hover")) return;
            if (carousel.contains(document.activeElement)) return;
            timer = setInterval(() => show(index + 1), 5200);
        }

        function bindSwipe(target) {
            if (!target) return;
            target.addEventListener("dragstart", event => event.preventDefault());
            target.addEventListener("pointerdown", event => {
                if (event.pointerType === "mouse" && event.button !== 0) return;
                pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
                target.setPointerCapture(event.pointerId);
                stop();
            });
            target.addEventListener("pointerup", event => {
                if (!pointer || pointer.id !== event.pointerId) return;
                const dx = event.clientX - pointer.x;
                const dy = event.clientY - pointer.y;
                pointer = null;
                if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) {
                    show(index + (dx < 0 ? 1 : -1));
                }
                play();
            });
            target.addEventListener("pointercancel", () => {
                pointer = null;
                play();
            });
        }

        bindSwipe(screen);
        bindSwipe(details);

        carousel.addEventListener("mouseenter", stop);
        carousel.addEventListener("mouseleave", play);
        carousel.addEventListener("focusin", stop);
        carousel.addEventListener("focusout", event => {
            if (!carousel.contains(event.relatedTarget)) play();
        });

        const watch = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) play();
            else stop();
        }, { threshold: 0.35 });
        watch.observe(carousel);
    }

    function initNav() {
        const toggle = document.getElementById("navToggle");
        const nav = document.getElementById("siteNav");
        if (!toggle || !nav) return;

        function setMenuOpen(open) {
            nav.classList.toggle("is-open", open);
            toggle.classList.toggle("is-open", open);
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        }

        toggle.addEventListener("click", function (event) {
            event.stopPropagation();
            setMenuOpen(!nav.classList.contains("is-open"));
        });

        nav.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                setMenuOpen(false);
            });
        });

        document.addEventListener("click", function (event) {
            if (!nav.classList.contains("is-open")) return;
            if (nav.contains(event.target) || toggle.contains(event.target)) return;
            setMenuOpen(false);
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        });

        window.addEventListener("resize", function () {
            if (window.innerWidth > 900) {
                setMenuOpen(false);
            }
        });
    }

    function scrollToSection(target) {
        if (!target) return;
        target.scrollIntoView({
            behavior: prefersReducedMotion() || matchMedia("(pointer: coarse)").matches ? "auto" : "smooth",
            block: "start"
        });
    }

    function initSectionScroll() {
        const reduced = prefersReducedMotion();
        const sections = Array.prototype.slice.call(
            document.querySelectorAll(".hero, .section, .page")
        );
        const navLinks = Array.prototype.slice.call(
            document.querySelectorAll('.site-nav a[href^="#"]')
        );

        if (!sections.length) return;

        if (!reduced && !matchMedia("(pointer: coarse)").matches) {
            document.documentElement.classList.add("js-reveal");
        }

        function setActiveSection(section) {
            sections.forEach(function (item) {
                item.classList.toggle("is-active", item === section);
            });

            const id = section && section.id ? "#" + section.id : "";
            navLinks.forEach(function (link) {
                const href = link.getAttribute("href");
                const match =
                    href === id ||
                    (id === "#top" && (href === "#top" || href === "./index.html")) ||
                    (id === "#contact" && href === "#contact");
                link.classList.toggle("is-active", match);
            });
        }

        function revealSection(section) {
            section.classList.add("is-visible");
        }

        if (reduced) {
            sections.forEach(revealSection);
        } else {
            const revealObserver = new IntersectionObserver(
                function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            revealSection(entry.target);
                        }
                    });
                },
                {
                    threshold: 0
                }
            );

            sections.forEach(function (section) {
                revealObserver.observe(section);
            });
        }

        const activeObserver = new IntersectionObserver(
            function (entries) {
                const visible = entries
                    .filter(function (entry) {
                        return entry.isIntersecting;
                    })
                    .sort(function (a, b) {
                        return b.intersectionRatio - a.intersectionRatio;
                    });

                if (visible[0]) {
                    setActiveSection(visible[0].target);
                }
            },
            {
                threshold: [0.25, 0.45, 0.65],
                rootMargin: "-" + (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 84) + "px 0px -35% 0px"
            }
        );

        sections.forEach(function (section) {
            activeObserver.observe(section);
        });

        document.querySelectorAll('a[href^="#"]').forEach(function (link) {
            link.addEventListener("click", function (event) {
                const href = link.getAttribute("href");
                if (!href || href === "#") return;
                const target = document.querySelector(href);
                if (!target) return;
                event.preventDefault();
                goToSection(sections.indexOf(target));
            });
        });

        function goToSection(index) {
            const section = sections[index];
            if (!section) return;
            revealSection(section);
            setActiveSection(section);
            scrollToSection(section);
            history.replaceState(null, "", "#" + section.id);
        }

        revealSection(sections[0]);
        setActiveSection(sections[0]);

        const hero = document.getElementById("top");
        if (hero) {
            const motionWatch = new IntersectionObserver(function (entries) {
                hero.classList.toggle("is-offscreen", !entries[0].isIntersecting);
            }, { threshold: 0.08 });
            motionWatch.observe(hero);
        }
    }
})();
