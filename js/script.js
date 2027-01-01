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
    const title = isPortfolio ? "Abhishek Bhalerao" : "ab appdevworks";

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

        const toggle = document.getElementById("navToggle");
        const nav = document.getElementById("siteNav");
        if (toggle && nav) {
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

        if (window.location.hash) {
            const target = document.querySelector(window.location.hash);
            if (target) {
                target.scrollIntoView();
            }
        }
    }

    function initPortfolioPage() {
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
