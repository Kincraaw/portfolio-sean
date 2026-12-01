"use client";

import { confirmLeave } from "./unsaved";

export default function LogoutButton() {
  return (
    <button
      type="submit"
      onClick={(event) => {
        if (!confirmLeave()) event.preventDefault();
      }}
      className="rounded-xl border border-line-strong px-5 py-2 transition hover:border-accent hover:text-accent"
    >
      Se déconnecter
    </button>
  );
}
