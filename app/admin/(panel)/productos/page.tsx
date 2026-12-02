import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import TablaProductos from "@/components/admin/TablaProductos";

type SP = Promise<{ q?: string; publico?: string; tipo?: string; estado?: string }>;

const select =
  "w-full rounded-xl border border-border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent";

async function Contenido({ searchParams }: { searchParams: SP }) {
  await connection();
  const { q, publico, tipo, estado } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("productos")
    .select("id, nombre, publico, tipo, precio, precio_promocion, activo, producto_variantes(stock)")
    .order("created_at", { ascending: false });

  if (q) query = query.ilike("nombre", `%${q}%`);
  if (publico) query = query.eq("publico", publico);
  if (tipo) query = query.eq("tipo", tipo);
  if (estado === "publicado") query = query.eq("activo", true);
  if (estado === "oculto") query = query.eq("activo", false);

  const { data, error } = await query;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold">Productos</h1>
        <Link
          href="/admin/productos/nuevo"
          className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-white"
        >
          Nuevo producto
        </Link>
      </div>

      <form className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        <input name="q" defaultValue={q} placeholder="Buscar por nombre" className={select} />
        <select name="publico" defaultValue={publico ?? ""} className={select}>
          <option value="">Todos los públicos</option>
          <option value="hombre">Hombre</option>
          <option value="mujer">Mujer</option>
          <option value="ninos">Niños</option>
        </select>
        <select name="tipo" defaultValue={tipo ?? ""} className={select}>
          <option value="">Todos los tipos</option>
          <option value="ropa">Ropa</option>
          <option value="perfume">Perfume</option>
          <option value="bolso">Bolso</option>
        </select>
        <select name="estado" defaultValue={estado ?? ""} className={select}>
          <option value="">Todos los estados</option>
          <option value="publicado">Publicado</option>
          <option value="oculto">Oculto</option>
        </select>
        <div className="flex gap-2">
          <button className="flex-1 rounded-full border border-primary px-4 py-2 text-sm">Filtrar</button>
          <Link href="/admin/productos" className="px-2 py-2 text-sm text-muted underline">
            Limpiar
          </Link>
        </div>
      </form>

      {error ? (
        <p className="text-destructive">No se pudieron cargar los productos.</p>
      ) : (
        <TablaProductos productos={data ?? []} />
      )}
    </div>
  );
}

export default function ProductosPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-border" />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}