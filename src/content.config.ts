import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Un archivo JSON por proyecto en src/content/proyectos. El nombre del archivo es el slug.
// Las intranets no llevan captura: describen la estructura de sus pantallas (`ui`) y la
// página dibuja la interfaz con los datos tapados. Nunca se guardan datos reales del cliente.

const box = z.tuple([z.string(), z.string()]);

const proyectos = defineCollection({
    loader: glob({ pattern: "*.json", base: "./src/content/proyectos" }),
    schema: ({ image }) =>
        z.object({
            orden: z.number(),
            nombre: z.string(),
            tipo: z.enum(["cliente", "producto"]),
            // sistema: software con módulos (ERP, SaaS, back-office) · web: sitio o landing
            clase: z.enum(["sistema", "web"]),
            que: z.string(),
            sector: z.string(),
            resumen: z.string().max(180),
            frase: z.string(),
            // Remate del titular de /proyectos («Software que ya está trabajando …»). Solo los que lo tienen rotan.
            hero: z.string().max(18).optional(),
            // enlace: sitio público verificado · demo: sin enlace público, se muestra en vivo
            // intranet: detrás del login del cliente · mixto: panel privado + parte pública
            acceso: z.discriminatedUnion("tipo", [
                z.object({ tipo: z.literal("enlace"), url: z.string().url(), etiqueta: z.string() }),
                z.object({ tipo: z.literal("demo") }),
                z.object({ tipo: z.literal("intranet") }),
                // mixto con url: la parte pública (la web) se puede abrir; el sistema no.
                z.object({ tipo: z.literal("mixto"), etiqueta: z.string(), url: z.string().url().optional(), sitio: z.string().optional() }),
            ]),
            rol: z.string(),
            stack: z.array(z.string()).min(1),
            captura: image().optional(),
            // Texto alternativo de la captura: qué se ve, no «captura de X».
            capturaAlt: z.string().optional(),
            // Segunda captura (otra sección) para «Lo que construimos»; sin ella se repite la portada.
            detalle: image().optional(),
            detalleAlt: z.string().optional(),
            ui: z
                .object({
                    acento: z.string(),
                    marca: z.string(),
                    nav: z.array(z.string()),
                    pantallas: z
                        .array(
                            z.object({
                                nav: z.number(),
                                titulo: z.string(),
                                kpis: z.array(z.string()).length(4),
                                columnas: z.array(z.string()).length(4),
                                estado: z.string(),
                            }),
                        )
                        .min(1),
                })
                .optional(),
            // Párrafos con <strong> permitido; el contenido es nuestro, no del usuario.
            encargo: z.array(z.string()).min(1),
            modulos: z
                .array(
                    z.object({
                        titulo: z.string(),
                        texto: z.string(),
                        pantalla: z.number().optional(),
                        // Captura del módulo, de un entorno de demostración: nunca con datos reales.
                        imagen: image().optional(),
                        imagenAlt: z.string().optional(),
                    }),
                )
                .min(1),
            declaracion: z.string(),
            arquitectura: z.object({ a: box, b: box, c: box, x: box, y: box }),
        }),
});

export const collections = { proyectos };
