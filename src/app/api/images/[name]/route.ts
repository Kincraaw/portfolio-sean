import { readImage } from "@/lib/storage";

export async function GET(_request: Request, context: RouteContext<"/api/images/[name]">) {
  const { name } = await context.params;
  const image = await readImage(name);
  if (!image) return new Response("Image introuvable", { status: 404 });

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.type,
      "X-Content-Type-Options": "nosniff",
      // Un nouveau fichier reçoit un nouveau nom : le cache peut être long.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
