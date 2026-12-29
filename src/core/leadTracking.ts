// Navegador: de dónde viene un contacto y su página de confirmación.
// Layout.astro anota en sessionStorage la entrada y la última página visitada.

const read = (key: string) => {
    try {
        return sessionStorage.getItem(key) ?? "";
    } catch {
        return "";
    }
};

/** Texto para «Página de origen» en el panel, p. ej. «/software-a-medida · entró por / desde google.com». */
export function leadOrigin() {
    const last = read("fox:last") || window.location.pathname;
    const entry = read("fox:entry");
    return (entry ? `${last} · entró por ${entry}` : last).slice(0, 300);
}

/**
 * Lleva a la página de confirmación, que cuenta como visita en Vercel Analytics.
 * Los datos viajan en sessionStorage, nunca en la URL. Si no hay
 * almacenamiento devuelve false y el formulario confirma en el mismo lugar.
 */
export function goToConfirmation(path: string, details: Record<string, string>) {
    try {
        sessionStorage.setItem("fox:sent", JSON.stringify({ path, ...details }));
    } catch {
        return false;
    }
    window.location.assign(path);
    return true;
}
