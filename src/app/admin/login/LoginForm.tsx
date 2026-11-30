"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createAuthClient } from "better-auth/react";

// La connexion passe par /api/auth : la limite de tentatives s'y applique.
const authClient = createAuthClient();

const inputClass =
  "mt-2 w-full rounded-xl border border-line-strong bg-transparent px-4 py-3 outline-none focus:border-accent";

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    setPending(true);

    const { error } = await authClient.signIn.email({
      email: String(data.get("email")),
      password: String(data.get("password")),
    });

    if (error) {
      setError(
        error.status === 429
          ? "Trop de tentatives. Réessayez dans une minute."
          : error.status === 401
            ? "Email ou mot de passe incorrect."
            : "La connexion a échoué. Réessayez plus tard.",
      );
      setPending(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-8 space-y-5">
      <label className="block text-sm">
        Email
        <input name="email" type="email" autoComplete="username" required className={inputClass} />
      </label>

      <label className="block text-sm">
        Mot de passe
        <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-accent px-6 py-3 font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
