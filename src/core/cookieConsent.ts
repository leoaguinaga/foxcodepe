// Decisión sobre las cookies de medición. Vive solo en el navegador de la persona
// y vuelve a preguntarse a los 12 meses.
const KEY = "fox:cookies";
const VALID_MS = 365 * 24 * 60 * 60_000;

/** true = aceptó, false = rechazó, null = aún no decide. */
export function getConsent(): boolean | null {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { ok: boolean; at: number } | null;
        return saved && Date.now() - saved.at < VALID_MS ? saved.ok === true : null;
    } catch {
        return null;
    }
}

export function saveConsent(ok: boolean) {
    try {
        localStorage.setItem(KEY, JSON.stringify({ ok, at: Date.now() }));
    } catch {
        /* Sin almacenamiento la decisión dura lo que dure la página. */
    }
}
