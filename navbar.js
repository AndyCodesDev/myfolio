document.addEventListener("DOMContentLoaded", () => {
    const navLinks = document.querySelectorAll("nav .home a");

    const targets = {
        "#home": document.querySelector(".graphic-design"),
        "#about": document.querySelector(".andy-box"),
        "#projects": document.querySelector(".graphic-pictures"),
        "#contact": document.querySelector("footer")
    };

    const setActiveLink = (hash) => {
        navLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === hash;
            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    };

    navLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            const hash = link.getAttribute("href");
            const target = targets[hash];

            if (!target) {
                return;
            }

            event.preventDefault();
            setActiveLink(hash);
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });

    const observer = new IntersectionObserver(
        (entries) => {
            const visibleEntry = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

            if (!visibleEntry) {
                return;
            }

            const activeLink = [...navLinks].find(
                (link) => targets[link.getAttribute("href")] === visibleEntry.target
            );

            if (activeLink) {
                setActiveLink(activeLink.getAttribute("href"));
            }
        },
        { threshold: [0.25, 0.5, 0.75] }
    );

    Object.values(targets).forEach((target) => {
        if (target) {
            observer.observe(target);
        }
    });

    setActiveLink("#home");
});
