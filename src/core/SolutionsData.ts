import { siteSeo } from "@/core/SeoData";

export interface Faq {
    q: string;
    a: string;
}

// Páginas de búsqueda sobre software a medida. Las usan el footer y los
// enlaces relacionados. Aquí no van montos: todo proyecto se cotiza.
export const solutions = [
    {
        href: "/software-a-medida",
        label: "Software a medida",
        text: "Qué se puede construir, cuándo conviene y cómo es el proceso.",
    },
    {
        href: "/software-para-constructoras",
        label: "Software para constructoras",
        text: "Requerimientos, compras, pagos, asistencia y planilla por obra.",
    },
    {
        href: "/cuanto-cuesta-un-software-a-medida",
        label: "Cuánto cuesta un software",
        text: "Qué hace subir o bajar una cotización y cómo compararlas.",
    },
    {
        href: "/software-a-medida-chiclayo",
        label: "Software en Chiclayo",
        text: "Un equipo del norte para empresas de Lambayeque y todo el Perú.",
    },
];

export const whatsappLink = (text: string) =>
    `https://wa.me/${siteSeo.phone.replace("+", "")}?text=${encodeURIComponent(text)}`;

export const faqJsonLd = (items: Faq[]) => ({
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
});

export const serviceJsonLd = (name: string, description: string, area: Record<string, string>, serviceType = "Desarrollo de software a medida") => ({
    "@type": "Service",
    name,
    description,
    serviceType,
    provider: { "@id": "https://foxcodepe.com/#organization" },
    areaServed: area,
});
