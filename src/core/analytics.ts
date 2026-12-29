// Medición con PostHog (navegador). Solo corre en el dominio público: ni local
// ni las vistas previas de Vercel ensucian los datos.
// Para no contar al equipo: abrir foxcodepe.com/?equipo=1 una vez por navegador (?equipo=0 lo revierte).
import type { PostHog } from "posthog-js";

// Clave pública del proyecto: solo permite enviar datos.
const KEY = "phc_vjg9jn23oA63QaGSDXD69WTNQJkZRtB4rWSauVR4LHLD";
const HOSTS = ["foxcodepe.com", "www.foxcodepe.com"];
const TEAM_FLAG = "fox:equipo";

type Props = Record<string, string | number>;

let client: Promise<PostHog | null> | null = null;

function isMeasured() {
    if (typeof window === "undefined" || !HOSTS.includes(window.location.hostname)) return false;

    try {
        const team = new URLSearchParams(window.location.search).get("equipo");
        if (team === "1") localStorage.setItem(TEAM_FLAG, "1");
        if (team === "0") localStorage.removeItem(TEAM_FLAG);
        return localStorage.getItem(TEAM_FLAG) !== "1";
    } catch {
        return true;
    }
}

function load() {
    client ??= isMeasured()
        ? import("posthog-js")
              .then(({ default: posthog }) => {
                  posthog.init(KEY, {
                      api_host: "https://us.i.posthog.com",
                      ui_host: "https://us.posthog.com",
                      defaults: '2026-08-30',
                      person_profiles: "identified_only",
                      capture_heatmaps: true,
                      disable_surveys: true,
                      disable_product_tours: true,
                      // Las grabaciones no guardan lo que se escribe ni los correos que muestran las confirmaciones.
                      session_recording: { maskAllInputs: true, maskTextSelector: "[data-sent], .ph-mask" },
                  });
                  return posthog;
              })
              .catch(() => null)
        : Promise.resolve(null);

    return client;
}

/** Registra una acción. Nunca enviar nombres, correos, teléfonos ni mensajes. */
export function track(event: string, props: Props = {}) {
    void load().then((posthog) => posthog?.capture(event, props, { send_instantly: true, transport: "sendBeacon" }));
}

const sectionName = (section: HTMLElement) =>
    section.dataset.seccion || section.id || section.querySelector("h1, h2")?.textContent?.trim().replace(/\s+/g, " ").slice(0, 60) || "";

/** Una vez por visita a la página, cuando la sección llega a la mitad superior de la pantalla. */
function watchSections() {
    const sections = [...document.querySelectorAll<HTMLElement>("main section, section[data-seccion]")].filter(
        (section) => !section.parentElement?.closest("section") && sectionName(section),
    );
    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const section = entry.target as HTMLElement;
                observer.unobserve(section);
                track("seccion_vista", { seccion: sectionName(section), orden: sections.indexOf(section) + 1, pagina: window.location.pathname });
            }
        },
        { rootMargin: "0px 0px -50% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
}

/** Arranca la medición cuando la página ya cargó, para no retrasar lo visible. */
export function startAnalytics() {
    if (!isMeasured()) return;

    document.addEventListener("click", (event) => {
        const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href*="wa.me/"]');
        if (link) track("whatsapp_click", { pagina: window.location.pathname });
    });

    const start = () => {
        void load();
        watchSections();
    };
    const whenIdle = () => ("requestIdleCallback" in window ? window.requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 300));

    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
}
