(function () {
    const isPortfolio = !!document.getElementById("portfolioName");
    const year = document.getElementById("footerYear");
    if (year) year.textContent = String(new Date().getFullYear());

    initNav();
    if (!isPortfolio) initHeroTyping();
    initSectionScroll();
    initFooterMark();

    const wordmark = document.getElementById("heroType");
    if (wordmark) {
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

    function initHeroTyping() {
        const target = document.getElementById("heroType");
        const abTarget = document.getElementById("heroAb");
        const hero = document.getElementById("top");
        if (!target || !abTarget || !hero) return;

        const firstPhrase = " appdev.in";
        const removePhrase = ".in";
        const lastPhrase = "works";
        const typeMs = 90;
        const backspaceMs = 70;
        const pauseMs = 420;
        const fadeMs = 450;
        const splashMs = 720;
        const cycleMs = 60000;
        let timer = 0;

        function wait(ms) {
            return new Promise(function (resolve) {
                timer = window.setTimeout(resolve, ms);
            });
        }

        function setHeroChromeVisible(visible) {
            hero.classList.toggle("is-typing", !visible);
        }

        function clearSplash() {
            hero.classList.remove("is-splashed");
        }

        function showSplashBrand() {
            hero.classList.add("is-splashed");
        }

        function resetTypedText() {
            abTarget.textContent = "";
            target.textContent = "";
        }

        async function typeInto(element, value) {
            for (let i = 0; i < value.length; i += 1) {
                element.textContent += value.charAt(i);
                await wait(typeMs);
            }
        }

        async function backspaceOnce() {
            target.textContent = target.textContent.slice(0, -1);
            await wait(backspaceMs);
        }

        async function backspaceText(value) {
            for (let i = 0; i < value.length; i += 1) {
                await backspaceOnce();
            }
        }

        async function playCycle() {
            const started = Date.now();
            setHeroChromeVisible(false);
            clearSplash();
            await wait(fadeMs);
            resetTypedText();
            await typeInto(abTarget, "ab");
            await typeInto(target, firstPhrase);
            await wait(pauseMs);
            await backspaceText(removePhrase);
            await wait(pauseMs);
            await typeInto(target, lastPhrase);
            showSplashBrand();
            await wait(splashMs);
            setHeroChromeVisible(true);
            await wait(fadeMs);

            const remaining = cycleMs - (Date.now() - started);
            timer = window.setTimeout(playCycle, Math.max(remaining, 0));
        }

        if (prefersReducedMotion()) {
            abTarget.textContent = "ab";
            target.textContent = " appdevworks";
            showSplashBrand();
            setHeroChromeVisible(true);
            return;
        }

        resetTypedText();
        playCycle();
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

        function menuIsOpen() {
            const nav = document.getElementById("siteNav");
            return !!(nav && nav.classList.contains("is-open"));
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
                if (event.ctrlKey || menuIsOpen() || needsNativeScroll()) return;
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
                if (menuIsOpen() || needsNativeScroll()) return;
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
                if (menuIsOpen() || needsNativeScroll()) return;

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
