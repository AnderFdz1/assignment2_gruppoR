/* =========================================
   IDEA GINGER - PROJECT PAGE
   Share menu and donation amount selection
========================================= */

const shareButton = document.getElementById("shareProject");
const shareMenu = document.getElementById("shareMenu");


/* =========================================
   SHARE MENU
========================================= */

function getShareUrl() {
    return window.location.href.split("#")[0];
}

function getShareData() {
    const language = document.documentElement.lang;

    return {
        title: getTranslation("project.title", language),
        text: getTranslation("project.subtitle", language),
        url: getShareUrl()
    };
}

function buildShareLinks() {
    const { title, text, url } = getShareData();
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);
    const encodedMessage = encodeURIComponent(`${title} - ${text}`);

    const links = {
        whatsapp: `https://wa.me/?text=${encodedMessage}%20${encodedUrl}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
        x: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
        email: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${title} - ${url}`)}`
    };

    shareMenu.querySelectorAll("[data-share-network]").forEach(link => {
        const target = links[link.dataset.shareNetwork];

        if (target) {
            link.href = target;
        }
    });
}

function positionShareMenu() {
    shareMenu.classList.remove("share-menu-above");
    shareMenu.style.maxHeight = "";

    const gap = 8;
    const margin = 12;
    const header = document.querySelector(".site-header");
    const headerBottom = header
        ? Math.max(0, header.getBoundingClientRect().bottom)
        : 0;
    const buttonRect = shareButton.getBoundingClientRect();
    const menuHeight = shareMenu.offsetHeight;
    const spaceBelow = window.innerHeight - buttonRect.bottom - gap - margin;
    const spaceAbove = buttonRect.top - headerBottom - gap - margin;

    // Keep the default position below the button when it fits.
    if (spaceBelow >= menuHeight) {
        return;
    }

    // Otherwise use the side with more room and let the menu scroll if needed.
    if (spaceAbove > spaceBelow && spaceAbove >= 160) {
        shareMenu.classList.add("share-menu-above");

        if (spaceAbove < menuHeight) {
            shareMenu.style.maxHeight = `${spaceAbove}px`;
        }
    } else if (spaceBelow < menuHeight) {
        shareMenu.style.maxHeight = `${Math.max(160, spaceBelow)}px`;
    }
}

function openShareMenu(focusFirstOption = false) {
    buildShareLinks();
    shareMenu.hidden = false;
    positionShareMenu();
    shareButton.setAttribute("aria-expanded", "true");

    if (focusFirstOption) {
        shareMenu.querySelector(".share-option").focus();
    }
}

function closeShareMenu(returnFocus = false) {
    if (shareMenu.hidden) {
        return;
    }

    shareMenu.hidden = true;
    shareButton.setAttribute("aria-expanded", "false");

    if (returnFocus) {
        shareButton.focus();
    }
}

async function copyShareLink() {
    const url = getShareUrl();

    try {
        await navigator.clipboard.writeText(url);
    } catch (error) {
        // Clipboard API fallback for older browsers or non-secure contexts.
        const helper = document.createElement("textarea");
        helper.value = url;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.top = "-1000px";
        helper.style.opacity = "0";

        document.body.appendChild(helper);
        helper.select();

        const copied = document.execCommand("copy");
        helper.remove();

        if (!copied) {
            throw error;
        }
    }
}

if (shareButton && shareMenu) {
    shareButton.addEventListener("click", event => {
        if (shareMenu.hidden) {
            // event.detail is 0 for keyboard activation.
            openShareMenu(event.detail === 0);
        } else {
            closeShareMenu();
        }
    });

    shareMenu.addEventListener("click", async event => {
        const networkLink = event.target.closest("a[data-share-network]");

        if (networkLink) {
            closeShareMenu();
            return;
        }

        const action = event.target.closest("[data-share-action]");

        if (!action) {
            return;
        }

        if (action.dataset.shareAction === "copy") {
            try {
                await copyShareLink();
            } catch (error) {
                // Nothing to do if the clipboard is unavailable.
            }

            closeShareMenu();
        }
    });

    shareMenu.addEventListener("keydown", event => {
        const items = Array.from(
            shareMenu.querySelectorAll('[role="menuitem"]')
        );

        if (!items.length) {
            return;
        }

        const currentIndex = items.indexOf(document.activeElement);

        if (event.key === "ArrowDown") {
            event.preventDefault();
            items[(currentIndex + 1) % items.length].focus();
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            items[(currentIndex - 1 + items.length) % items.length].focus();
        } else if (event.key === "Home") {
            event.preventDefault();
            items[0].focus();
        } else if (event.key === "End") {
            event.preventDefault();
            items[items.length - 1].focus();
        }
    });

    document.addEventListener("click", event => {
        if (
            !shareMenu.hidden
            && !shareButton.contains(event.target)
            && !shareMenu.contains(event.target)
        ) {
            closeShareMenu();
        }
    });

    // Close the menu when keyboard focus moves elsewhere (for example with Tab).
    document.addEventListener("focusin", event => {
        if (
            !shareMenu.hidden
            && !shareButton.contains(event.target)
            && !shareMenu.contains(event.target)
        ) {
            closeShareMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !shareMenu.hidden) {
            closeShareMenu(true);
        }
    });

    window.addEventListener("resize", () => {
        if (!shareMenu.hidden) {
            positionShareMenu();
        }
    });
}


/* =========================================
   DONATION AMOUNT SELECTION
========================================= */

const selectedContribution = document.getElementById("selectedContribution");
const donationButton = document.querySelector(".donation-button");

if (selectedContribution) {
    document.querySelectorAll(".amount-button").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".amount-button").forEach(option => {
                option.classList.remove("selected");
            });
            button.classList.add("selected");
            selectedContribution.dataset.amount = button.dataset.amount;
            selectedContribution.textContent = getTranslation(
                "project.selectedContribution",
                document.documentElement.lang
            ).replace("{amount}", button.dataset.amount);

            if (donationButton) {
                donationButton.dataset.i18n = "project.continueDonation";
                donationButton.textContent = getTranslation(
                    "project.continueDonation",
                    document.documentElement.lang
                );
                donationButton.href = `checkout.html?amount=${button.dataset.amount}`;
            }
        });
    });
}

document.addEventListener("languagechange", event => {
    if (selectedContribution && selectedContribution.dataset.amount) {
        selectedContribution.textContent = getTranslation(
            "project.selectedContribution",
            event.detail.language
        ).replace("{amount}", selectedContribution.dataset.amount);
    }
});
