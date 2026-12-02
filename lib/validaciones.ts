import { z } from "zod";

export const PUBLICOS = ["hombre", "mujer", "ninos"] as const;
export const TIPOS = ["ropa", "perfume", "bolso"] as const;

const varianteSchema = z.object({
  color: z.string().nullable().optional(),
  color_hex: z.string().nullable().optional(),
  talla: z.string().trim().nullable().optional(),
  ml: z.number().int().positive().nullable().optional(),
  stock: z.number().int().min(0, "El stock no puede ser negativo"),
});

export const productoSchema = z
  .object({
    nombre: z.string().trim().min(2, "Escribe el nombre"),
    descripcion: z.string().trim().optional(),
    publico: z.enum(PUBLICOS),
    tipo: z.enum(TIPOS),
    precio: z.number().positive("El precio debe ser mayor a 0"),
    precio_promocion: z.number().positive().nullable().optional(),
    activo: z.boolean(),
    variantes: z.array(varianteSchema).min(1, "Agrega al menos una variante"),
  })
  .superRefine((p, ctx) => {
    if (p.precio_promocion != null && p.precio_promocion >= p.precio) {
      ctx.addIssue({
        code: "custom",
        path: ["precio_promocion"],
        message: "La promoción debe ser menor al precio normal",
      });
    }
    if (p.tipo === "bolso" && p.variantes.length !== 1) {
      ctx.addIssue({
        code: "custom",
        path: ["variantes"],
        message: "Un bolso tiene una sola variante",
      });
    }
    p.variantes.forEach((v, i) => {
      if (p.tipo === "ropa" && (!v.color || !v.talla)) {
        ctx.addIssue({
          code: "custom",
          path: ["variantes", i],
          message: "En ropa, cada variante necesita color y talla",
        });
      }
      if (p.tipo === "perfume" && !v.ml) {
        ctx.addIssue({
          code: "custom",
          path: ["variantes", i],
          message: "En perfumes, cada variante necesita ml",
        });
      }
    });
  });

export type ProductoInput = z.infer<typeof productoSchema>;