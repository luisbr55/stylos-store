"use client";

import { useState, useTransition } from "react";
import { COLORES } from "@/lib/colores";
import { crearProducto, actualizarProducto } from "@/app/admin/(panel)/productos/actions";

type VarianteForm = { color: string; color_hex: string; talla: string; ml: string; stock: string };

export type ProductoForm = {
  nombre: string;
  descripcion: string;
  publico: "hombre" | "mujer" | "ninos";
  tipo: "ropa" | "perfume" | "bolso";
  precio: string;
  precio_promocion: string;
  activo: boolean;
  variantes: VarianteForm[];
};

const varianteVacia: VarianteForm = { color: "", color_hex: "", talla: "", ml: "", stock: "0" };

const formVacio: ProductoForm = {
  nombre: "",
  descripcion: "",
  publico: "mujer",
  tipo: "ropa",
  precio: "",
  precio_promocion: "",
  activo: true,
  variantes: [{ ...varianteVacia }],
};

const TALLAS_ADULTO = ["XS", "S", "M", "L", "XL", "XXL"];
const TALLAS_NINOS = ["2", "4", "6", "8", "10", "12", "14", "16"];

const campo =
  "w-full rounded-xl border border-border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent";
const etiqueta = "mb-1 block text-sm font-medium";

export default function FormProducto({ id, inicial }: { id?: string; inicial?: ProductoForm }) {
  const [f, setF] = useState<ProductoForm>(inicial ?? formVacio);
  const [error, setError] = useState<string | null>(null);
  const [guardado, setGuardado] = useState(false);
  const [pending, startTransition] = useTransition();

  function set<K extends keyof ProductoForm>(k: K, v: ProductoForm[K]) {
    setGuardado(false);
    setF((prev) => ({ ...prev, [k]: v }));
  }

  function cambiarTipo(tipo: ProductoForm["tipo"]) {
    setGuardado(false);
    setF((prev) => ({ ...prev, tipo, variantes: [{ ...varianteVacia }] }));
  }

  function setVariante(i: number, cambios: Partial<VarianteForm>) {
    setGuardado(false);
    setF((prev) => ({
      ...prev,
      variantes: prev.variantes.map((v, idx) => (idx === i ? { ...v, ...cambios } : v)),
    }));
  }

  function agregarVariante() {
    setF((prev) => ({ ...prev, variantes: [...prev.variantes, { ...varianteVacia }] }));
  }

  function quitarVariante(i: number) {
    setF((prev) => ({ ...prev, variantes: prev.variantes.filter((_, idx) => idx !== i) }));
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setGuardado(false);

    const payload = {
      nombre: f.nombre,
      descripcion: f.descripcion,
      publico: f.publico,
      tipo: f.tipo,
      precio: Number(f.precio),
      precio_promocion: f.precio_promocion ? Number(f.precio_promocion) : null,
      activo: f.activo,
      variantes: f.variantes.map((v) => ({
        color: v.color || null,
        color_hex: v.color_hex || null,
        talla: v.talla.trim() || null,
        ml: v.ml ? Number(v.ml) : null,
        stock: Number(v.stock || 0),
      })),
    };

    startTransition(async () => {
      const r = id ? await actualizarProducto(id, payload) : await crearProducto(payload);
      if (r?.error) setError(r.error);
      else if (id) setGuardado(true);
    });
  }

  const tallas = f.publico === "ninos" ? TALLAS_NINOS : TALLAS_ADULTO;

  return (
    <form onSubmit={enviar} className="space-y-6">
      <section className="space-y-4 rounded-xl bg-white p-6">
        <div>
          <label htmlFor="nombre" className={etiqueta}>Nombre</label>
          <input id="nombre" required value={f.nombre} onChange={(e) => set("nombre", e.target.value)} className={campo} />
        </div>
        <div>
          <label htmlFor="descripcion" className={etiqueta}>Descripción</label>
          <textarea id="descripcion" rows={3} value={f.descripcion} onChange={(e) => set("descripcion", e.target.value)} className={campo} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="publico" className={etiqueta}>Público</label>
            <select id="publico" value={f.publico} onChange={(e) => set("publico", e.target.value as ProductoForm["publico"])} className={campo}>
              <option value="hombre">Hombre</option>
              <option value="mujer">Mujer</option>
              <option value="ninos">Niños</option>
            </select>
          </div>
          <div>
            <label htmlFor="tipo" className={etiqueta}>Tipo</label>
            <select id="tipo" value={f.tipo} onChange={(e) => cambiarTipo(e.target.value as ProductoForm["tipo"])} className={campo}>
              <option value="ropa">Ropa</option>
              <option value="perfume">Perfume</option>
              <option value="bolso">Bolso</option>
            </select>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="precio" className={etiqueta}>Precio (₡)</label>
            <input id="precio" type="number" min="0" step="any" required value={f.precio} onChange={(e) => set("precio", e.target.value)} className={campo} />
          </div>
          <div>
            <label htmlFor="promo" className={etiqueta}>Precio en promoción (opcional)</label>
            <input id="promo" type="number" min="0" step="any" value={f.precio_promocion} onChange={(e) => set("precio_promocion", e.target.value)} className={campo} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.activo} onChange={(e) => set("activo", e.target.checked)} />
          Publicado (visible para los clientes)
        </label>
      </section>

      <section className="space-y-4 rounded-xl bg-white p-6">
        <h2 className="font-serif text-xl font-bold">
          {f.tipo === "bolso" ? "Stock" : "Variantes y stock"}
        </h2>

        {f.variantes.map((v, i) => (
          <div key={i} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_100px_auto]">
            {f.tipo === "ropa" && (
              <>
                <div>
                  <label className={etiqueta}>Color</label>
                  <select
                    required
                    value={v.color}
                    onChange={(e) => {
                      const c = COLORES.find((x) => x.nombre === e.target.value);
                      setVariante(i, { color: c?.nombre ?? "", color_hex: c?.hex ?? "" });
                    }}
                    className={campo}
                  >
                    <option value="">Elegir color</option>
                    {COLORES.map((c) => (
                      <option key={c.nombre} value={c.nombre}>{c.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={etiqueta}>Talla</label>
                  <input required list="tallas" value={v.talla} onChange={(e) => setVariante(i, { talla: e.target.value })} className={campo} />
                </div>
              </>
            )}
            {f.tipo === "perfume" && (
              <div className="md:col-span-2">
                <label className={etiqueta}>Tamaño (ml)</label>
                <input required type="number" min="1" value={v.ml} onChange={(e) => setVariante(i, { ml: e.target.value })} className={campo} />
              </div>
            )}
            {f.tipo === "bolso" && <div className="hidden md:col-span-2 md:block" />}
            <div>
              <label className={etiqueta}>Stock</label>
              <input required type="number" min="0" step="1" value={v.stock} onChange={(e) => setVariante(i, { stock: e.target.value })} className={campo} />
            </div>
            {f.tipo !== "bolso" && f.variantes.length > 1 ? (
              <button type="button" onClick={() => quitarVariante(i)} className="pb-2 text-sm text-destructive underline">
                Quitar
              </button>
            ) : (
              <span />
            )}
          </div>
        ))}

        <datalist id="tallas">
          {tallas.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>

        {f.tipo !== "bolso" && (
          <button type="button" onClick={agregarVariante} className="rounded-full border border-primary px-4 py-1.5 text-sm">
            Agregar variante
          </button>
        )}
      </section>

      {error && (
        <p role="alert" className="rounded-xl bg-white p-3 text-sm text-destructive">{error}</p>
      )}
      {guardado && (
        <p role="status" className="rounded-xl bg-white p-3 text-sm text-success">Cambios guardados.</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-primary px-6 py-2.5 font-medium text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Guardando..." : id ? "Guardar cambios" : "Crear producto"}
      </button>
    </form>
  );
}