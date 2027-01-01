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

        // A navigation or resize should never leave the header waiting for the intro.
        for (const event of ["scroll", "resize", "keydown", "pointerdown"]) {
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
            behavior: prefersReducedMotion() ? "auto" : "smooth",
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

        if (!reduced) {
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
                    threshold: 0.18,
                    rootMargin: "0px 0px -10% 0px"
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

        function headerOffset() {
            return parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 84;
        }

        let destination = null;
        let direction = 0;
        let unlockTimer;

        function getActiveIndex() {
            if (destination !== null) return destination;
            const top = window.scrollY + headerOffset();
            return sections.reduce(function (nearest, section, index) {
                return Math.abs(section.offsetTop - top) < Math.abs(sections[nearest].offsetTop - top)
                    ? index : nearest;
            }, 0);
        }

        function goToSection(index) {
            const section = sections[index];
            if (!section) return;

            direction = Math.sign(index - getActiveIndex());
            destination = index;
            window.clearTimeout(unlockTimer);
            revealSection(section);
            setActiveSection(section);
            scrollToSection(section);

            if (section.id && history.replaceState) {
                history.replaceState(null, "", "#" + section.id);
            }

            unlockTimer = window.setTimeout(function () {
                destination = null;
            }, reduced ? 80 : 760);
        }

        revealSection(sections[0]);
        setActiveSection(sections[0]);

        function overlayIsOpen() {
            const nav = document.getElementById("siteNav");
            return pillarDialog?.open || nav?.classList.contains("is-open");
        }

        // Native scroll snapping lets users read sections taller than the viewport.
        function needsNativeScroll() {
            const available = window.innerHeight - headerOffset();
            return sections.some(function (section) {
                return section.classList.contains("section") && section.offsetHeight > available + 1;
            });
        }

        function switchByDelta(deltaY) {
            const step = Math.sign(deltaY);
            // Ignore momentum, but let a reversal return to the section we left.
            if (destination !== null && step === direction) return;
            goToSection(getActiveIndex() + step);
        }

        let wheelDelta = 0;
        let lastWheelTime = -Infinity;
        let wheelHandled = false;

        window.addEventListener(
            "wheel",
            function (event) {
                if (event.ctrlKey || overlayIsOpen() || needsNativeScroll()) return;
                if (!event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

                // Even tiny native trackpad deltas can cancel a smooth scroll.
                event.preventDefault();
                const delta = event.deltaY * (event.deltaMode === 0 ? 1 : 16);
                if (event.timeStamp - lastWheelTime > 140 || delta * wheelDelta < 0) {
                    wheelDelta = 0;
                    wheelHandled = false;
                }
                lastWheelTime = event.timeStamp;
                wheelDelta += delta;
                if (!wheelHandled && Math.abs(wheelDelta) >= 8) {
                    wheelHandled = true;
                    switchByDelta(wheelDelta);
                }
            },
            { passive: false }
        );

        let touchStartY = 0;
        let touchStartX = 0;

        window.addEventListener(
            "touchstart",
            function (event) {
                const touch = event.changedTouches[0];
                if (!touch) return;
                touchStartY = touch.clientY;
                touchStartX = touch.clientX;
            },
            { passive: true }
        );

        window.addEventListener(
            "touchmove",
            function (event) {
                if (overlayIsOpen() || needsNativeScroll()) return;
                if (destination !== null) {
                    event.preventDefault();
                    return;
                }

                const touch = event.changedTouches[0];
                if (!touch) return;

                const deltaY = touchStartY - touch.clientY;
                const deltaX = touchStartX - touch.clientX;
                if (Math.abs(deltaX) > Math.abs(deltaY)) return;
                if (Math.abs(deltaY) < 8) return;

                const index = getActiveIndex();
                const nextIndex = deltaY > 0 ? index + 1 : index - 1;
                if (nextIndex < 0 || nextIndex >= sections.length) return;

                event.preventDefault();
            },
            { passive: false }
        );

        window.addEventListener(
            "touchend",
            function (event) {
                if (overlayIsOpen() || needsNativeScroll()) return;

                const touch = event.changedTouches[0];
                if (!touch) return;

                const deltaY = touchStartY - touch.clientY;
                const deltaX = touchStartX - touch.clientX;
                if (Math.abs(deltaY) < 48) return;
                if (Math.abs(deltaX) > Math.abs(deltaY)) return;

                switchByDelta(deltaY);
            },
            { passive: true }
        );

    }
})();
