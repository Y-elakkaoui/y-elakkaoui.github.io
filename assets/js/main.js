"use strict";

/* ---------- Sprache ----------
   Deutscher Text steht im HTML, die Übersetzung in data-en.
   Beim Laden wird der deutsche Text gemerkt, damit er nicht doppelt gepflegt wird. */

const META = {
    de: {
        title: "Younesse El Akkaoui | IT-Support · Systemadministration · IT-Sicherheit",
        description: "Portfolio von Younesse El Akkaoui, IT-Support, Systemadministration und IT-Sicherheit: Service Desk, Netzwerktechnik, Labs, Nachweise und IT-Hilfe bei Hardware- und Software-Problemen."
    },
    en: {
        title: "Younesse El Akkaoui | IT Support · System Administration · IT Security",
        description: "Portfolio of Younesse El Akkaoui, IT support, system administration and IT security: service desk, networking, labs, credentials and help with hardware and software problems."
    }
};

const translatable = [...document.querySelectorAll("[data-en]")];
translatable.forEach(el => { el.dataset.de = el.textContent; });

const labelled = [...document.querySelectorAll("[data-en-label]")];
labelled.forEach(el => { el.dataset.deLabel = el.getAttribute("aria-label"); });

const altTexts = [...document.querySelectorAll("[data-en-alt]")];
altTexts.forEach(el => { el.dataset.deAlt = el.getAttribute("alt"); });

const langButtons = document.querySelectorAll("[data-lang]");
let currentLang = "de";

function readStoredLang() {
    try {
        return localStorage.getItem("portfolio-language");
    } catch (e) {
        return null;
    }
}

function setLanguage(lang, remember) {
    currentLang = lang;
    document.documentElement.lang = lang;
    document.title = META[lang].title;
    document.querySelector('meta[name="description"]').setAttribute("content", META[lang].description);

    translatable.forEach(el => { el.textContent = lang === "en" ? el.dataset.en : el.dataset.de; });
    labelled.forEach(el => { el.setAttribute("aria-label", lang === "en" ? el.dataset.enLabel : el.dataset.deLabel); });
    altTexts.forEach(el => { el.setAttribute("alt", lang === "en" ? el.dataset.enAlt : el.dataset.deAlt); });
    langButtons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));

    if (remember) {
        try {
            localStorage.setItem("portfolio-language", lang);
        } catch (e) { /* Auswahl gilt dann nur für diesen Besuch */ }
    }
}

langButtons.forEach(b => b.addEventListener("click", () => setLanguage(b.dataset.lang, true)));

/* ---------- Mobiles Menü ---------- */

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("navlinks");

function setMenu(open) {
    navLinks.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.textContent = open ? "✕" : "☰";
}

menuToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.addEventListener("click", event => {
    if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navLinks.classList.contains("open")) {
        setMenu(false);
        menuToggle.focus();
    }
});

/* ---------- Aktiver Abschnitt in der Navigation ---------- */

if ("IntersectionObserver" in window) {
    const links = [...navLinks.querySelectorAll("a")];
    const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            links.forEach(a => {
                if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
                else a.removeAttribute("aria-current");
            });
        });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(a => {
        const target = document.querySelector(a.getAttribute("href"));
        if (target) spy.observe(target);
    });
}

/* ---------- Einblenden: nur was beim Laden noch unter dem Bildschirm liegt ---------- */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reducedMotion && "IntersectionObserver" in window) {
    const revealer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("show");
                revealer.unobserve(entry.target);
            }
        });
    }, { threshold: .08 });

    document.querySelectorAll("[data-reveal]").forEach(el => {
        if (el.getBoundingClientRect().top > window.innerHeight) {
            el.classList.add("reveal");
            revealer.observe(el);
        }
    });
}

/* ---------- E-Mail kopieren ---------- */

const copyButton = document.getElementById("copy-mail");

copyButton.addEventListener("click", async () => {
    let ok = false;
    try {
        await navigator.clipboard.writeText(copyButton.dataset.copy);
        ok = true;
    } catch (e) { /* Zwischenablage nicht erlaubt */ }

    const de = copyButton.dataset.de;
    const en = copyButton.dataset.en;
    const done = currentLang === "en" ? (ok ? "Copied" : "Failed") : (ok ? "Kopiert" : "Fehler");
    copyButton.textContent = done;
    setTimeout(() => { copyButton.textContent = currentLang === "en" ? en : de; }, 1800);
});

/* ---------- Start ---------- */

document.getElementById("year").textContent = new Date().getFullYear();
setLanguage(readStoredLang() === "en" ? "en" : "de", false);
