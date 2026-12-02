"use client";

import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { cambiarActivo, eliminarProducto } from "@/app/admin/(panel)/productos/actions";
import { colones } from "@/lib/formato";

export type FilaProducto = {
  id: string;
  nombre: string;
  publico: string;
  tipo: string;
  precio: number;
  precio_promocion: number | null;
  activo: boolean;
  producto_variantes: { stock: number }[];
};

type Accion = { kind: "toggle" | "eliminar"; id: string };

const PUBLICO: Record<string, string> = { hombre: "Hombre", mujer: "Mujer", ninos: "Niños" };
const TIPO: Record<string, string> = { ropa: "Ropa", perfume: "Perfume", bolso: "Bolso" };

export default function TablaProductos({ productos }: { productos: FilaProducto[] }) {
  const [lista, aplicar] = useOptimistic(productos, (estado, a: Accion) =>
    a.kind === "eliminar"
      ? estado.filter((p) => p.id !== a.id)
      : estado.map((p) => (p.id === a.id ? { ...p, activo: !p.activo } : p))
  );
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function alternar(p: FilaProducto) {
    setError(null);
    startTransition(async () => {
      aplicar({ kind: "toggle", id: p.id });
      const r = await cambiarActivo(p.id, !p.activo);
      if (r.error) setError(r.error);
    });
  }

  function eliminar(p: FilaProducto) {
    if (!confirm(`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`)) return;
    setError(null);
    startTransition(async () => {
      aplicar({ kind: "eliminar", id: p.id });
      const r = await eliminarProducto(p.id);
      if (r.error) setError(r.error);
    });
  }

  if (lista.length === 0) {
    return <p className="rounded-xl bg-white p-8 text-center text-muted">No hay productos con esos filtros.</p>;
  }

  return (
    <div>
      {error && (
        <p role="alert" className="mb-3 rounded-xl bg-white p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-muted">
            <tr>
              <th className="p-3 font-medium">Producto</th>
              <th className="p-3 font-medium">Público</th>
              <th className="p-3 font-medium">Tipo</th>
              <th className="p-3 font-medium">Precio</th>
              <th className="p-3 font-medium">Stock</th>
              <th className="p-3 font-medium">Estado</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {lista.map((p) => {
              const stock = p.producto_variantes.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="p-3 font-medium">{p.nombre}</td>
                  <td className="p-3">{PUBLICO[p.publico]}</td>
                  <td className="p-3">{TIPO[p.tipo]}</td>
                  <td className="p-3">
                    {p.precio_promocion ? (
                      <>
                        <span className="text-muted line-through">{colones(p.precio)}</span>{" "}
                        <span className="font-medium text-promo">{colones(p.precio_promocion)}</span>
                      </>
                    ) : (
                      colones(p.precio)
                    )}
                  </td>
                  <td className="p-3">
                    {stock === 0 ? <span className="text-destructive">Agotado</span> : stock}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => alternar(p)}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        p.activo ? "bg-success/10 text-success" : "bg-border text-muted"
                      }`}
                    >
                      {p.activo ? "Publicado" : "Oculto"}
                    </button>
                  </td>
                  <td className="space-x-3 p-3 text-right">
                    <Link href={`/admin/productos/${p.id}`} className="underline">
                      Editar
                    </Link>
                    <button onClick={() => eliminar(p)} className="text-destructive underline">
                      Eliminar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}