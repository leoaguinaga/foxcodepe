// Medición con PostHog (navegador). Solo corre en el dominio público: ni local
// ni las vistas previas de Vercel ensucian los datos.
// Para no contar al equipo: abrir foxcodepe.com/?equipo=1 una vez por navegador (?equipo=0 lo revierte).
// Requiere el permiso que pide CookieNotice.astro.
import type { PostHog } from "posthog-js";
import { getConsent } from "@/core/cookieConsent";

// Clave pública del proyecto: solo permite enviar datos.
const KEY = "phc_vjg9jn23oA63QaGSDXD69WTNQJkZRtB4rWSauVR4LHLD";
const HOSTS = ["foxcodepe.com", "www.foxcodepe.com"];
const TEAM_FLAG = "fox:equipo";

type Props = Record<string, string | number>;

let client: Promise<PostHog | null> | null = null;

/** Navegador del equipo: ni se mide ni ve el aviso de cookies. */
export function isTeam() {
    try {
        const team = new URLSearchParams(window.location.search).get("equipo");
        if (team === "1") localStorage.setItem(TEAM_FLAG, "1");
        if (team === "0") localStorage.removeItem(TEAM_FLAG);
        return localStorage.getItem(TEAM_FLAG) === "1";
    } catch {
        return false;
    }
}

let allowed: boolean | null = null;

/** Sin permiso no se descarga PostHog ni se guarda nada. */
function isMeasured() {
    return typeof window !== "undefined" && HOSTS.includes(window.location.hostname) && !isTeam() && (allowed ??= getConsent()) === true;
}

/** Borra lo que PostHog haya guardado en este navegador. */
function forget() {
    try {
        for (const store of [localStorage, sessionStorage]) {
            Object.keys(store).filter((key) => /^(ph_|__ph)/.test(key)).forEach((key) => store.removeItem(key));
        }
        for (const cookie of document.cookie.split("; ")) {
            const name = cookie.split("=")[0];
            if (!/^(ph_|__ph)/.test(name)) continue;
            for (const domain of ["", "; domain=.foxcodepe.com"]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
        }
    } catch {
        /* Sin almacenamiento no hay nada que borrar. */
    }
}

function load() {
    if (!isMeasured()) return Promise.resolve(null);

    client ??= import("posthog-js")
              .then(({ default: posthog }) => {
                  posthog.init(KEY, {
                      api_host: "https://us.i.posthog.com",
                      ui_host: "https://us.posthog.com",
                      defaults: "2026-08-30",
                      person_profiles: "identified_only",
                      capture_heatmaps: true,
                      disable_surveys: true,
                      disable_product_tours: true,
                      // Las grabaciones no guardan lo que se escribe ni los correos que muestran las confirmaciones.
                      session_recording: { maskAllInputs: true, maskTextSelector: "[data-sent], .ph-mask" },
                  });
                  return posthog;
              })
              .catch(() => null);

    return client;
}

/** Registra una acción. Nunca enviar nombres, correos, teléfonos ni mensajes. */
export function track(event: string, props: Props = {}) {
    void load().then((posthog) => posthog?.capture(event, props, { send_instantly: true, transport: "sendBeacon" }));
}

const sectionName = (section: HTMLElement) =>
    section.dataset.seccion || section.id || section.querySelector("h1, h2")?.textContent?.trim().replace(/\s+/g, " ").slice(0, 60) || "";

/**
 * Una vez por visita a la página, cuando la sección llega a la mitad superior de la pantalla.
 * Si el permiso llega a media página, cuenta también las secciones que ya quedaron arriba.
 */
function watchSections(includePassed: boolean) {
    const sections = [...document.querySelectorAll<HTMLElement>("main section, section[data-seccion]")].filter(
        (section) => !section.parentElement?.closest("section") && sectionName(section),
    );
    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                const section = entry.target as HTMLElement;
                const passed = includePassed && entry.boundingClientRect.bottom <= 0;
                if (!entry.isIntersecting && !passed) continue;
                observer.unobserve(section);
                track("seccion_vista", { seccion: sectionName(section), orden: sections.indexOf(section) + 1, pagina: window.location.pathname });
            }
        },
        { rootMargin: "0px 0px -50% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
}

let watching = false;

function measure(includePassed = false) {
    void load();
    if (watching) return;
    watching = true;

    watchSections(includePassed);
    document.addEventListener("click", (event) => {
        const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href*="wa.me/"]');
        if (link) track("whatsapp_click", { pagina: window.location.pathname });
    });
}

/** Con permiso previo, arranca cuando la página ya cargó para no retrasar lo visible. */
export function startAnalytics() {
    if (!isMeasured()) {
        forget();
        return;
    }

    const whenIdle = () =>
        "requestIdleCallback" in window ? window.requestIdleCallback(() => measure(), { timeout: 2000 }) : setTimeout(() => measure(), 300);

    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
}

export function acceptAnalytics() {
    allowed = true;
    if (isMeasured()) measure(true);
}

/** Si ya estaba midiendo, recarga: es la forma segura de detener la grabación y borrar todo. */
export async function rejectAnalytics() {
    allowed = false;
    if (client) {
        const posthog = await client;
        posthog?.stopSessionRecording();
        posthog?.opt_out_capturing();
        window.location.reload();
        return;
    }
    forget();
}
