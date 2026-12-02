import Link from "next/link";
import { logout } from "@/app/admin/login/actions";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <nav className="flex items-center gap-6 text-sm font-medium">
            <span className="font-serif text-lg font-bold">Stylos Admin</span>
            <Link href="/admin/productos">Productos</Link>
            <Link href="/admin/stock">Stock</Link>
          </nav>
          <form action={logout}>
            <button className="text-sm text-muted hover:text-text">Cerrar sesión</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}