import { readStoredFile } from "@/lib/storage";

export async function GET(_request: Request, context: RouteContext<"/api/files/[name]">) {
  const { name } = await context.params;
  const file = await readStoredFile(name);
  if (!file) return new Response("Fichier introuvable", { status: 404 });

  return new Response(file.data, {
    headers: {
      "Content-Type": file.type,
      "Content-Disposition":
        file.type === "application/pdf" ? 'inline; filename="CV.pdf"' : "inline",
      "X-Content-Type-Options": "nosniff",
      // Un nouveau fichier reçoit un nouveau nom : le cache peut être long.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
