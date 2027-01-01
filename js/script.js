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
        })
        .catch(function () {
            app.textContent = isPortfolio ? "portfolio" : "home";
        });
})();
