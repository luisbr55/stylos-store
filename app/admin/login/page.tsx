import LoginForm from "@/components/admin/loginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-6">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-sm">
        <h1 className="mb-6 text-center font-serif text-3xl font-bold">Panel admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}