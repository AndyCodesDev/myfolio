document.addEventListener("DOMContentLoaded", () => {
    const whatsappNumber = "233592569293";

    document.querySelectorAll(".whatsapp-message-btn").forEach((button) => {
        button.addEventListener("click", () => {
            const caption = button.closest(".caption");
            const messageField = caption?.querySelector("#message");
            const message = messageField?.value.trim();

            if (!message) {
                messageField?.setCustomValidity("Please write a message before sending.");
                messageField?.reportValidity();
                messageField?.focus();
                return;
            }

            messageField.setCustomValidity("");
            const page = button.dataset.page || "portfolio";
            const whatsappMessage =
                `Hello! This is my feedback about your ${page} work:\n\n${message}`;
            const whatsappUrl =
                `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

            window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        });
    });

    document.querySelectorAll("#message").forEach((messageField) => {
        messageField.addEventListener("input", () => {
            messageField.setCustomValidity("");
        });
    });

    const welcomeScreen = document.querySelector(".welcome-screen");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const transitionStorageKey = "portfolio-page-transition";

    try {
        if (window.sessionStorage.getItem(transitionStorageKey) === "true") {
            welcomeScreen?.classList.add("is-transitioning");
            window.sessionStorage.removeItem(transitionStorageKey);
        }
    } catch (error) {
        console.error("Unable to restore the page transition loading state.", error);
    }

    if (welcomeScreen) {
        const loadingStartedAt = Date.now();
        let loadingHidden = false;

        const hideWelcomeScreen = () => {
            if (loadingHidden) {
                return;
            }

            loadingHidden = true;
            welcomeScreen.classList.add("is-hidden");
            welcomeScreen.setAttribute("aria-hidden", "true");
        };

        const hideAfterMinimumTime = () => {
            const minimumVisibleTime = reducedMotion ? 0 : 500;
            const remainingTime = Math.max(
                0,
                minimumVisibleTime - (Date.now() - loadingStartedAt)
            );
            window.setTimeout(hideWelcomeScreen, remainingTime);
        };

        window.addEventListener("load", hideAfterMinimumTime, { once: true });
        window.setTimeout(hideWelcomeScreen, 10000);
    }

    const connectionNotice = document.querySelector(".connection-notice");
    const offlineScreen = document.querySelector(".offline-screen");
    const retryButton = document.querySelector(".offline-retry");
    const connection = navigator.connection;
    let poorConnectionTimer;
    let poorConnectionActive = false;

    const updateConnectionStatus = () => {
        const isOffline = !navigator.onLine;

        if (offlineScreen) {
            offlineScreen.hidden = !isOffline;
        }

        const effectiveType = connection?.effectiveType;
        const downlink = connection?.downlink;
        const isPoorConnection =
            !isOffline &&
            (effectiveType === "slow-2g" ||
                effectiveType === "2g" ||
                (typeof downlink === "number" && downlink > 0 && downlink <= 0.5));

        if (connectionNotice && isPoorConnection && !poorConnectionActive) {
            poorConnectionActive = true;
            connectionNotice.hidden = false;
            poorConnectionTimer = window.setTimeout(() => {
                connectionNotice.hidden = true;
                poorConnectionTimer = undefined;
            }, 60000);
        } else if (connectionNotice && !isPoorConnection) {
            poorConnectionActive = false;
            connectionNotice.hidden = true;

            if (poorConnectionTimer !== undefined) {
                window.clearTimeout(poorConnectionTimer);
                poorConnectionTimer = undefined;
            }
        }
    };

    updateConnectionStatus();
    window.addEventListener("online", updateConnectionStatus);
    window.addEventListener("offline", updateConnectionStatus);
    connection?.addEventListener("change", updateConnectionStatus);

    retryButton?.addEventListener("click", () => {
        if (navigator.onLine) {
            window.location.reload();
            return;
        }

        retryButton.textContent = "Still offline — try again";
    });

    if (!reducedMotion) {
        document.addEventListener("click", (event) => {
            const link = event.target.closest("a[href]");

            if (
                !link ||
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                link.target ||
                link.hasAttribute("download")
            ) {
                return;
            }

            const destination = new URL(link.href, window.location.href);

            if (
                destination.origin !== window.location.origin ||
                destination.pathname === window.location.pathname
            ) {
                return;
            }

            event.preventDefault();

            const loadingScreen = document.querySelector(".welcome-screen");

            if (loadingScreen) {
                loadingScreen.classList.add("is-transitioning");
                loadingScreen.classList.remove("is-hidden");
                loadingScreen.setAttribute("aria-hidden", "false");
                loadingScreen.setAttribute("aria-label", "Loading next page");
            }

            try {
                window.sessionStorage.setItem(transitionStorageKey, "true");
            } catch (error) {
                console.error("Unable to preserve the page transition loading state.", error);
            }

            window.setTimeout(() => {
                window.location.href = destination.href;
            }, 350);
        });
    }

    const revealElements = document.querySelectorAll(
        ".graphic-design, .graphic-pictures, #pictures, .andy-box, .ceo, .port, " +
        ".port-content, .port-content-2, .gp-work-done, .Photo-grids, .photo-concled, " +
        ".grafixs-images img, .gp-work-done img, .select-photo img, .Photo-grids img"
    );

    if (reducedMotion) {
        return;
    }

    if (!("IntersectionObserver" in window)) {
        return;
    }

    revealElements.forEach((element, index) => {
        element.setAttribute("data-reveal", "");
        element.style.setProperty("--reveal-delay", `${(index % 5) * 70}ms`);
    });

    document.documentElement.classList.add("has-reveal");

    const observer = new IntersectionObserver(
        (entries, currentObserver) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    currentObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach((element) => observer.observe(element));
});
