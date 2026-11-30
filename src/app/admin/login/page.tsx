import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-card p-8">
        <h1 className="text-2xl font-bold">Administration</h1>
        <p className="mt-2 text-sm text-muted">Connectez-vous pour gérer le portfolio.</p>
        <LoginForm />
      </div>
    </main>
  );
}
