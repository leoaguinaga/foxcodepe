export type SeoPage = {
    title: string;
    description: string;
    path: string;
    keywords?: string[];
    type?: "website" | "article";
    noindex?: boolean;
};

export const siteSeo = {
    name: "FoxCode",
    titleTemplate: "%s | FoxCode",
    defaultTitle: "FoxCode | Desarrollo de software, productos digitales y automatización en Perú",
    defaultDescription:
        "FoxCode diseña y desarrolla software a medida, productos digitales, apps web, apps móviles y automatizaciones para empresas que quieren crecer con tecnología.",
    defaultKeywords: [
        "FoxCode",
        "desarrollo de software en Peru",
        "software a medida",
        "desarrollo web",
        "desarrollo movil",
        "productos digitales",
        "automatizacion de procesos",
        "consultoria tecnologica",
    ],
    locale: "es_PE",
    language: "es-PE",
    author: "FoxCode",
    ogImageAlt: "FoxCode: software a medida, apps web y móviles para empresas en Perú",
    knowsAbout: [
        "Desarrollo de software a medida",
        "Aplicaciones web",
        "Aplicaciones móviles",
        "Automatización de procesos",
        "Diseño UX/UI",
        "ERP e intranets empresariales",
    ],
    email: "foxcode.pe@outlook.com",
    phone: "+51907280391",
    socialLinks: [
        "https://www.instagram.com/foxcode.pe/",
        "https://www.tiktok.com/@foxcode.pe",
        "https://www.linkedin.com/company/foxcodepe",
    ],
};

export const seoPages = {
    home: {
        title: "Software a medida y productos digitales en Perú",
        description:
            "Creamos software a medida, apps web, apps móviles y productos digitales para empresas que necesitan lanzar, automatizar o escalar sus operaciones.",
        path: "/",
        keywords: [
            "desarrollo de software Peru",
            "empresa de software Peru",
            "apps web",
            "apps moviles",
            "automatizacion empresarial",
        ],
    },
    services: {
        title: "Desarrollo web, backend y apps móviles",
        description:
            "Conoce los servicios de FoxCode: desarrollo web, backend, integraciones y apps móviles, con diseño de interfaz, pruebas y despliegue incluidos.",
        path: "/servicios",
        keywords: [
            "servicios de software",
            "desarrollo de apps",
            "diseno UX UI",
            "consultoria de software",
        ],
    },
    contact: {
        title: "Contacto: agenda una reunión gratuita",
        description:
            "Agenda 30 minutos con FoxCode por Google Meet o escríbenos. Cuéntanos qué quieres resolver y te ayudamos a definir los siguientes pasos.",
        path: "/contacto",
    },
    web: {
        title: "Desarrollo web para empresas en Perú",
        description:
            "Webs corporativas y landing pages para empresas en Perú: rápidas, preparadas para Google y con un camino claro para que te contacten. Pide tu cotización.",
        path: "/servicios/desarrollo-web",
    },
    mobile: {
        title: "Desarrollo de aplicaciones móviles en Perú",
        description:
            "Apps para iOS y Android conectadas al sistema de tu empresa. Te ayudamos a decidir si necesitas una app o si basta una web en el celular.",
        path: "/servicios/aplicaciones-moviles",
    },
    diagnosis: {
        title: "Diagnóstico técnico para tu proyecto de software",
        description:
            "Define qué construir antes de invertir en un sistema: alcance, arquitectura, estimación, cronograma y riesgos en un plan que puedes usar.",
        path: "/servicios/diagnostico-tecnico",
    },
    customSoftware: {
        title: "Software a medida para empresas en Perú",
        description:
            "Desarrollamos software a medida para tu empresa: ventas, compras, reservas, personal, cobros y reportes. Cuéntanos cómo trabajas y te preparamos una propuesta.",
        path: "/software-a-medida",
    },
    construction: {
        title: "Software para constructoras: compras, pagos y planilla",
        description:
            "Sistema a medida para constructoras en Perú: requerimientos de obra, cotizaciones, órdenes de compra, pagos, asistencia y planilla. Conoce un caso real.",
        path: "/software-para-constructoras",
    },
    cost: {
        title: "¿Cuánto cuesta un software a medida en Perú?",
        description:
            "Qué hace subir o bajar el costo de un software a medida, cómo empezar con un presupuesto limitado y qué debe incluir una buena cotización.",
        path: "/cuanto-cuesta-un-software-a-medida",
    },
    chiclayo: {
        title: "Software a medida en Chiclayo",
        description:
            "Equipo de desarrollo de software en Chiclayo. Creamos sistemas a medida para empresas de Lambayeque y todo el Perú. Agenda una reunión de 30 minutos.",
        path: "/software-a-medida-chiclayo",
    },
    projects: {
        title: "Proyectos: software real para clientes y productos propios",
        description:
            "ERPs de obra, sistemas hoteleros, cartas digitales y plataformas de certificados: los desarrollos de FoxCode, con enlace o como intranets que mostramos en una demo guiada.",
        path: "/proyectos",
        keywords: [
            "proyectos de software Peru",
            "casos de exito software",
            "ERP a medida",
            "intranet empresarial",
            "FoxRooms",
            "En La Mesa",
        ],
    },
    about: {
        title: "Nosotros: equipo FoxCode y casos de confianza",
        description:
            "Somos un equipo de diseño, producto y desarrollo enfocado en convertir ideas de negocio en plataformas digitales sólidas, escalables y medibles.",
        path: "/nosotros",
        keywords: [
            "FoxCode equipo",
            "empresa de tecnologia Peru",
            "agencia de software",
            "equipo de desarrollo",
        ],
    },
    legal: {
        title: "Legal, privacidad y terminos de FoxCode",
        description:
            "Consulta las políticas legales, términos de uso, privacidad y canales oficiales de FoxCode.",
        path: "/legal",
        keywords: ["terminos FoxCode", "privacidad FoxCode", "legal FoxCode"],
    },
} satisfies Record<string, SeoPage>;

export const sitemapPages: SeoPage[] = Object.values(seoPages);
