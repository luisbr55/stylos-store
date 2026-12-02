"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { productoSchema, type ProductoInput } from "@/lib/validaciones";
import { slugify } from "@/lib/slug";

type Resultado = { error?: string };
type Variante = ProductoInput["variantes"][number];

export async function cambiarActivo(
  id: string,
  activo: boolean,
): Promise<Resultado> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("productos")
    .update({ activo })
    .eq("id", id);
  if (error) {
    console.error("cambiarActivo:", error);
    return { error: "No se pudo actualizar el producto." };
  }
  revalidatePath("/admin/productos");
  return {};
}

export async function eliminarProducto(id: string): Promise<Resultado> {
  const supabase = await createClient();
  const { error } = await supabase.from("productos").delete().eq("id", id);
  if (error) {
    console.error("eliminarProducto:", error);
    return { error: "No se pudo eliminar el producto." };
  }
  revalidatePath("/admin/productos");
  return {};
}

function limpiarVariantes(tipo: ProductoInput["tipo"], variantes: Variante[]) {
  return variantes.map((v) => ({
    color: tipo === "ropa" ? (v.color ?? null) : null,
    color_hex: tipo === "ropa" ? (v.color_hex ?? null) : null,
    talla: tipo === "ropa" ? (v.talla ?? null) : null,
    ml: tipo === "perfume" ? (v.ml ?? null) : null,
    stock: v.stock,
  }));
}

function mensajeVariantes(code?: string) {
  return code === "23505"
    ? "Hay variantes repetidas: revisa que no repitas la misma combinación."
    : "No se pudieron guardar las variantes.";
}

export async function crearProducto(input: unknown): Promise<Resultado> {
  const parsed = productoSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const { variantes, ...p } = parsed.data;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: admin, error: adminErr } = await supabase.rpc("is_admin");
  console.log("debug admin:", { hayUsuario: !!user, admin, adminErr });
  const base = slugify(p.nombre);
  let slug = base;
  let id: string | null = null;

  for (let intento = 0; intento < 3 && !id; intento++) {
    const { data, error } = await supabase
      .from("productos")
      .insert({
        ...p,
        descripcion: p.descripcion || null,
        precio_promocion: p.precio_promocion ?? null,
        slug,
      })
      .select("id")
      .single();

    if (!error) {
      id = data.id;
      break;
    }
    if (error.code !== "23505") {
      console.error("crearProducto insert:", error);
      return { error: "No se pudo crear el producto." };
    }
    // El slug ya existe: se prueba con un sufijo corto
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }

  if (!id) {
    return {
      error: "No se pudo generar una dirección única para el producto.",
    };
  }

  const { error: vErr } = await supabase.rpc("reemplazar_variantes", {
    p_producto_id: id,
    p_variantes: limpiarVariantes(p.tipo, variantes),
  });
  if (vErr) {
    console.error("crearProducto variantes:", vErr);
    // Se elimina el producto para no dejarlo sin variantes
    await supabase.from("productos").delete().eq("id", id);
    return { error: mensajeVariantes(vErr.code) };
  }

  revalidatePath("/admin/productos");
  redirect(`/admin/productos/`);
}

export async function actualizarProducto(
  id: string,
  input: unknown,
): Promise<Resultado> {
  const parsed = productoSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const { variantes, ...p } = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase
    .from("productos")
    .update({
      ...p,
      descripcion: p.descripcion || null,
      precio_promocion: p.precio_promocion ?? null,
    })
    .eq("id", id);
  if (error) {
    console.error("actualizarProducto update:", error);
    return { error: "No se pudo actualizar el producto." };
  }

  const { error: vErr } = await supabase.rpc("reemplazar_variantes", {
    p_producto_id: id,
    p_variantes: limpiarVariantes(p.tipo, variantes),
  });
  if (vErr) {
    console.error("actualizarProducto variantes:", vErr);
    return { error: mensajeVariantes(vErr.code) };
  }

  revalidatePath("/admin/productos");
  revalidatePath(`/admin/productos/${id}`);
  redirect(`/admin/productos`);
  return {};
}
