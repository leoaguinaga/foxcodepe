import { useCallback, useRef, useState, type FormEventHandler } from "react";
import { MEETING_SERVICES, type MeetingServiceId } from "@/core/meetingSlots";
import { track } from "@/core/analytics";
import { goToConfirmation, leadOrigin } from "@/core/leadTracking";

type FieldName = "name" | "email" | "message";

const EMPTY_FIELDS = { name: "", email: "", phone: "", message: "", website: "" };

const FIELD_MESSAGES: Record<FieldName, string> = {
    name: "Escribe tu nombre para saber a quién responder.",
    email: "Revisa el correo: ahí te llega la respuesta.",
    message: "Cuéntanos al menos en una frase de qué se trata.",
};

const SERVICE_CHIPS: Record<MeetingServiceId, string> = {
    WEB: "Sitio web o landing",
    SYSTEM: "Sistema a medida",
    APP: "App móvil",
    EXPLORE: "Aún lo estoy definiendo",
};

const inputClass =
    "peer w-full border text-sm border-white/10 bg-white/5 rounded-lg px-4 pt-6.5 pb-3 placeholder-transparent hover:shadow focus:outline-none focus:ring-2 focus:ring-primary hover:bg-white/10 aria-[invalid=true]:border-red-400/70";
const labelClass =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/60 transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-base peer-[:not(:placeholder-shown)]:top-4 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-medium peer-focus:top-4 peer-focus:font-medium peer-focus:text-xs";

export default function ContactForm() {
    const [fields, setFields] = useState(EMPTY_FIELDS);
    const [service, setService] = useState<MeetingServiceId | null>(null);
    const [invalid, setInvalid] = useState<FieldName[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [sentTo, setSentTo] = useState<{ name: string; email: string } | null>(null);
    // Trampa de tiempo anti-spam: cuenta desde que la persona empieza a llenar.
    const startedAt = useRef<number | null>(null);

    const updateField = (name: keyof typeof EMPTY_FIELDS, value: string) => {
        setFields((current) => ({ ...current, [name]: value }));
        setInvalid((current) => current.filter((field) => field !== name));
    };

    const handleContactSubmit = useCallback<FormEventHandler<HTMLFormElement>>(
        async (event) => {
            event.preventDefault();

            const missing: FieldName[] = [];
            if (!fields.name.trim()) missing.push("name");
            if (!/^\S+@\S+\.\S+$/.test(fields.email.trim())) missing.push("email");
            if (!fields.message.trim()) missing.push("message");

            if (missing.length) {
                setInvalid(missing);
                document.getElementById(`contact-${missing[0]}`)?.focus();
                return;
            }

            const payload = {
                name: fields.name.trim(),
                email: fields.email.trim(),
                phone: fields.phone.trim(),
                message: fields.message.trim(),
                website: fields.website,
                ...(service ? { service } : {}),
                elapsedMs: startedAt.current ? Date.now() - startedAt.current : 0,
                metadata: {
                    pagePath: leadOrigin(),
                    userAgent: window.navigator.userAgent,
                },
            };

            setIsSubmitting(true);
            // Al salir hacia la confirmación el botón sigue ocupado: evita un doble envío.
            let leaving = false;
            setErrorMessage("");

            try {
                const response = await fetch("/api/contact", {
                    method: "POST",
                    headers: {
                        "content-type": "application/json",
                    },
                    body: JSON.stringify(payload),
                });

                const result = await response.json().catch(() => null);

                // Límite anti-spam: el mensaje del servidor ya dice qué hacer.
                if (response.status === 429) {
                    setErrorMessage(result?.error || "Enviaste varios mensajes seguidos. Espera unos minutos.");
                    return;
                }

                if (!response.ok || !result?.ok) {
                    throw new Error(result?.error || "No se pudo enviar el mensaje.");
                }

                track("contacto_enviado", { tema: service ?? "sin elegir" });
                leaving = goToConfirmation("/contacto/mensaje-enviado", { email: payload.email });
                if (leaving) return;

                setSentTo({ name: payload.name.split(/\s+/)[0], email: payload.email });
                setFields(EMPTY_FIELDS);
                setService(null);
                startedAt.current = null;
            } catch (error) {
                console.error("Contact form failed", error);
                setErrorMessage("No se pudo enviar el mensaje. Tus datos siguen aquí; vuelve a intentarlo.");
            } finally {
                if (!leaving) setIsSubmitting(false);
            }
        },
        [fields, service],
    );

    return (
        <div className="w-full">
                {/* Sent */}
                {
                    sentTo && (
                        <div className="space-y-5" role="status" aria-live="polite">
                            <div className="flex size-12 items-center justify-center rounded-full bg-emerald-500/15">
                                <svg className="meeting-check size-6" viewBox="0 0 24 24" aria-hidden="true">
                                    <path pathLength={1} d="M5 12.5 10 17 19 7" fill="none" stroke="#34d399" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-lg font-semibold ph-mask text-white">Recibido, {sentTo.name}</p>
                                <p className="mt-1 text-sm text-neutral-300">
                                    Te respondemos a <span className="ph-mask font-medium text-white">{sentTo.email}</span> en menos de 24 horas hábiles.
                                </p>
                            </div>
                        </div>
                    )
                }

                {/* Contact Form */}
                {
                    !sentTo && (
                        <form
                            className="space-y-3"
                            onSubmit={handleContactSubmit}
                            onFocusCapture={() => {
                                if (startedAt.current) return;
                                startedAt.current = Date.now();
                                track("contacto_iniciado");
                            }}
                            noValidate
                        >
                            <input
                                type="text"
                                name="website"
                                tabIndex={-1}
                                autoComplete="off"
                                aria-hidden="true"
                                value={fields.website}
                                onChange={(event) => updateField("website", event.target.value)}
                                className="hidden"
                            />

                            {/* Name */}
                            <div>
                                <div className="relative w-full">
                                    <input
                                        type="text"
                                        id="contact-name"
                                        name="name"
                                        placeholder=" "
                                        autoComplete="name"
                                        value={fields.name}
                                        onChange={(event) => updateField("name", event.target.value)}
                                        aria-invalid={invalid.includes("name")}
                                        aria-describedby="contact-name-error"
                                        className={inputClass}
                                    />
                                    <label htmlFor="contact-name" className={labelClass}>
                                        Nombre completo
                                    </label>
                                </div>
                                {invalid.includes("name") && <p id="contact-name-error" className="mt-1.5 text-sm text-red-300">{FIELD_MESSAGES.name}</p>}
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                {/* Email */}
                                <div>
                                    <div className="relative w-full">
                                        <input
                                            type="email"
                                            id="contact-email"
                                            name="email"
                                            placeholder=" "
                                            inputMode="email"
                                            autoComplete="email"
                                            value={fields.email}
                                            onChange={(event) => updateField("email", event.target.value)}
                                            aria-invalid={invalid.includes("email")}
                                            aria-describedby="contact-email-error"
                                            className={inputClass}
                                        />
                                        <label htmlFor="contact-email" className={labelClass}>
                                            Correo electrónico
                                        </label>
                                    </div>
                                    {invalid.includes("email") && <p id="contact-email-error" className="mt-1.5 text-sm text-red-300">{FIELD_MESSAGES.email}</p>}
                                </div>

                                {/* Phone */}
                                <div className="relative w-full">
                                    <input
                                        type="tel"
                                        id="contact-phone"
                                        name="phone"
                                        placeholder=" "
                                        inputMode="tel"
                                        autoComplete="tel"
                                        value={fields.phone}
                                        onChange={(event) => updateField("phone", event.target.value)}
                                        className={inputClass}
                                    />
                                    <label htmlFor="contact-phone" className={labelClass}>
                                        Teléfono (opcional)
                                    </label>
                                </div>
                            </div>

                            {/* Service */}
                            <div className="pt-1">
                                <p id="contact-service-label" className="mb-2 text-sm text-neutral-300">
                                    ¿Qué tienes en mente? <span className="text-neutral-500">(opcional)</span>
                                </p>
                                <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="contact-service-label">
                                    {MEETING_SERVICES.map((item) => {
                                        const selected = item.id === service;

                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                aria-pressed={selected}
                                                onClick={() => setService(selected ? null : item.id)}
                                                className={`rounded-full border px-3.5 py-1.5 text-sm transition active:scale-[0.97] ${
                                                    selected
                                                        ? "border-primary bg-primary/15 text-white"
                                                        : "border-white/10 bg-white/5 text-neutral-300 hover:border-white/30 hover:text-white"
                                                }`}
                                            >
                                                {SERVICE_CHIPS[item.id]}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Message */}
                            <div>
                                <label htmlFor="contact-message" className="mb-2 block text-sm text-neutral-300">
                                    ¿Qué quieres crear o qué problema necesitas resolver?
                                </label>
                                <textarea
                                    id="contact-message"
                                    name="message"
                                    maxLength={3000}
                                    rows={6}
                                    value={fields.message}
                                    onChange={(event) => updateField("message", event.target.value)}
                                    aria-invalid={invalid.includes("message")}
                                    aria-describedby="contact-message-error"
                                    placeholder="Por ejemplo: hoy gestionamos las reservas por WhatsApp y queremos automatizarlas."
                                    className="w-full border text-sm border-white/10 bg-white/5 rounded-lg px-4 py-3 text-white placeholder:text-white/40 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-primary resize-none aria-[invalid=true]:border-red-400/70"
                                />
                                {invalid.includes("message") && <p id="contact-message-error" className="mt-1 text-sm text-red-300">{FIELD_MESSAGES.message}</p>}
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                aria-busy={isSubmitting}
                                className="flex h-12 w-full items-center justify-center gap-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-dark active:scale-[0.98] transition disabled:cursor-progress disabled:opacity-80"
                            >
                                {isSubmitting && <span className="meeting-spinner" aria-hidden="true" />}
                                {isSubmitting ? "Enviando…" : "Enviar mi consulta"}
                            </button>

                            {errorMessage && (
                                <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300" role="alert">
                                    {errorMessage}
                                </p>
                            )}

                        </form>
                    )
                }
        </div>
    );
}
