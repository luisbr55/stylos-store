import { logout } from "@/app/admin/login/actions";

export default function ProductosPage() {
  return (
    <main className="p-8">
      <h1 className="font-serif text-3xl font-bold">Productos</h1>
      <p className="mt-2 text-muted">Próximamente.</p>
      <form action={logout} className="mt-6">
        <button className="rounded-full border border-primary px-5 py-2">
          Cerrar sesión
        </button>
      </form>
    </main>
  );
}