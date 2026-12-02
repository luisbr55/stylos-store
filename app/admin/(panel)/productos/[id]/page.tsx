import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import FormProducto, { type ProductoForm } from "@/components/admin/FormProducto";

type Params = Promise<{ id: string }>;

async function Contenido({ params }: { params: Params }) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();

  const { data: p } = await supabase
    .from("productos")
    .select("*, producto_variantes(*)")
    .eq("id", id)
    .single();
  if (!p) notFound();

  const inicial: ProductoForm = {
    nombre: p.nombre,
    descripcion: p.descripcion ?? "",
    publico: p.publico,
    tipo: p.tipo,
    precio: String(p.precio),
    precio_promocion: p.precio_promocion ? String(p.precio_promocion) : "",
    activo: p.activo,
    variantes: p.producto_variantes.map(
      (v: { color: string | null; color_hex: string | null; talla: string | null; ml: number | null; stock: number }) => ({
        color: v.color ?? "",
        color_hex: v.color_hex ?? "",
        talla: v.talla ?? "",
        ml: v.ml ? String(v.ml) : "",
        stock: String(v.stock),
      })
    ),
  };

  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl font-bold">Editar producto</h1>
      <FormProducto id={id} inicial={inicial} />
    </div>
  );
}

export default function EditarProductoPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-border" />}>
      <Contenido params={params} />
    </Suspense>
  );
}