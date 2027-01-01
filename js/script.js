(function () {
    const app = document.getElementById("app");
    if (!app) return;

    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    const isPortfolio =
        path === "/portfolio" ||
        path.endsWith("/portfolio") ||
        path.endsWith("/portfolio.html") ||
        path.endsWith("/portfolio/index.html");

    const page = isPortfolio ? "/html/portfolio.html" : "/html/firm.html";
    const title = isPortfolio
        ? "Abhishek Bhalerao | Android, iOS & macOS Developer"
        : "ab appdevworks";

    document.title = title;

    fetch(page)
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Failed to load " + page);
            }
            return response.text();
        })
        .then(function (html) {
            app.innerHTML = html;
            if (isPortfolio) {
                initPortfolioPage();
            } else {
                initFirmPage();
            }
        })
        .catch(function () {
            app.textContent = isPortfolio ? "portfolio" : "home";
        });

    function initFirmPage() {
        const year = document.getElementById("footerYear");
        if (year) {
            year.textContent = String(new Date().getFullYear());
        }

        initNav();

        fetch("/assets/firm/pillars.json")
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Failed to load pillars");
                }
                return response.json();
            })
            .then(function (data) {
                renderServicePillars(data.pillars || []);
            })
            .catch(function () {});

        initHeroTyping();
        initSectionScroll();

        if (window.location.hash) {
            const target = document.querySelector(window.location.hash);
            if (target) {
                scrollToSection(target);
            }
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

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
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

        setHeroChromeVisible(false);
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
                    (id === "#top" && (href === "#top" || href === "/")) ||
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

        function getActiveIndex() {
            const marker = window.scrollY + headerOffset() + 12;
            let index = 0;
            sections.forEach(function (section, i) {
                if (section.offsetTop <= marker) {
                    index = i;
                }
            });
            return index;
        }

        let locked = false;
        const lockMs = reduced ? 80 : 760;

        function goToSection(index) {
            const section = sections[index];
            if (!section) return;

            locked = true;
            revealSection(section);
            setActiveSection(section);
            scrollToSection(section);

            if (section.id && history.replaceState) {
                history.replaceState(null, "", "#" + section.id);
            }

            window.setTimeout(function () {
                locked = false;
            }, lockMs);
        }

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
            const index = getActiveIndex();
            const nextIndex = deltaY > 0 ? index + 1 : index - 1;
            if (nextIndex < 0 || nextIndex >= sections.length) {
                return false;
            }

            if (!locked) {
                goToSection(nextIndex);
            }
            return true;
        }

        window.addEventListener(
            "wheel",
            function (event) {
                if (menuIsOpen() || needsNativeScroll()) return;
                if (Math.abs(event.deltaY) < 8) return;
                if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

                if (locked) {
                    event.preventDefault();
                    return;
                }

                if (switchByDelta(event.deltaY)) {
                    event.preventDefault();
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
                if (locked) {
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
                if (menuIsOpen() || locked || needsNativeScroll()) return;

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

        revealSection(sections[0]);
        setActiveSection(sections[0]);
    }

    function initPortfolioPage() {
        const year = document.getElementById("footerYear");
        if (year) {
            year.textContent = String(new Date().getFullYear());
        }

        initNav();
        initSectionScroll();

        fetch("/assets/portfolio/profile.json")
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Failed to load profile");
                }
                return response.json();
            })
            .then(function (profile) {
                const name = document.getElementById("portfolioName");
                if (name && profile.name) {
                    name.textContent = profile.name;
                }
            })
            .catch(function () {});

        fetch("/assets/portfolio/projects.json")
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Failed to load projects");
                }
                return response.json();
            })
            .then(function (projects) {
                renderPortfolioWork(projects);
            })
            .catch(function () {});

        fetch("/assets/portfolio/journey.json")
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Failed to load journey");
                }
                return response.json();
            })
            .then(function (journey) {
                renderPortfolioJourney(journey);
            })
            .catch(function () {});

        if (window.location.hash) {
            const hashTarget = document.querySelector(window.location.hash);
            if (hashTarget) {
                scrollToSection(hashTarget);
            }
        }
    }

    function renderPortfolioWork(projects) {
        const root = document.getElementById("portfolioWork");
        if (!root) return;

        const items = []
            .concat((projects.android || []).map(function (item) {
                return {
                    title: item.title,
                    summary: item.summary,
                    meta: "Android",
                    url: item.url || "",
                    action: item.url ? "View on Play Store" : ""
                };
            }))
            .concat((projects.apple || []).map(function (item) {
                return {
                    title: item.title,
                    summary: item.summary,
                    meta: "macOS",
                    url: item.url || "",
                    action: item.url ? "View project" : ""
                };
            }))
            .concat((projects.web || []).map(function (item) {
                return {
                    title: item.title,
                    summary: item.summary,
                    meta: "Web",
                    url: item.url || "",
                    action: item.url ? "Open playlist" : ""
                };
            }));

        root.innerHTML = items
            .map(function (item) {
                const action = item.url
                    ? '<a class="btn btn-pill" href="' +
                      escapeHtml(item.url) +
                      '" target="_blank" rel="noopener">' +
                      escapeHtml(item.action) +
                      "</a>"
                    : "";

                return (
                    '<article class="card portfolio-work-card">' +
                    '<p class="project-meta">' +
                    escapeHtml(item.meta) +
                    "</p>" +
                    "<h3>" +
                    escapeHtml(item.title) +
                    "</h3>" +
                    "<p>" +
                    escapeHtml(item.summary) +
                    "</p>" +
                    action +
                    "</article>"
                );
            })
            .join("");
    }

    function renderPortfolioJourney(journey) {
        const root = document.getElementById("portfolioJourney");
        if (!root) return;

        root.innerHTML = (journey || [])
            .map(function (item) {
                return (
                    "<li>" +
                    '<span class="journey-year">' +
                    escapeHtml(item.year || "") +
                    "</span>" +
                    "<div>" +
                    "<h3>" +
                    escapeHtml(item.title || "") +
                    "</h3>" +
                    "<p>" +
                    escapeHtml(item.place || "") +
                    "</p>" +
                    "</div>" +
                    "</li>"
                );
            })
            .join("");
    }

    function pillarIcon(id) {
        const icons = {
            labs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"></path><path d="M10 3v6.5L5.2 18a3 3 0 0 0 2.6 4.5h8.4A3 3 0 0 0 18.8 18L14 9.5V3"></path></svg>',
            apps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2"></rect><path d="M11 18h2"></path></svg>',
            web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18"></path><path d="M12 3a14 14 0 0 1 0 18"></path><path d="M12 3a14 14 0 0 0 0 18"></path></svg>',
            ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3"></path><path d="M12 18v3"></path><path d="M3 12h3"></path><path d="M18 12h3"></path><circle cx="12" cy="12" r="4"></circle><path d="M6.5 6.5l2 2"></path><path d="M15.5 15.5l2 2"></path><path d="M17.5 6.5l-2 2"></path><path d="M8.5 15.5l-2 2"></path></svg>'
        };

        return (
            '<span class="card-icon" aria-hidden="true">' +
            (icons[id] || "") +
            "</span>"
        );
    }

    function renderServicePillars(pillars) {
        const root = document.getElementById("pillarGrid");
        if (!root) return;

        root.innerHTML = pillars
            .map(function (pillar) {
                const items = (pillar.items || [])
                    .map(function (item) {
                        return "<li>" + item + "</li>";
                    })
                    .join("");

                const soon = pillar.status === "coming-soon";

                return (
                    '<article class="card' +
                    (soon ? " is-soon" : "") +
                    '">' +
                    '<div class="card-head">' +
                    pillarIcon(pillar.id) +
                    '<div class="card-head-copy">' +
                    "<h3>" +
                    pillar.name +
                    "</h3>" +
                    "<p>" +
                    pillar.title +
                    "</p>" +
                    "</div>" +
                    "</div>" +
                    '<ul class="pillar-list">' +
                    items +
                    "</ul>" +
                    (soon ? '<span class="soon-pill">Coming soon</span>' : "") +
                    "</article>"
                );
            })
            .join("");
    }
})();
