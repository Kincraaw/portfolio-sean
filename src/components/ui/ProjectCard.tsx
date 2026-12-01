// Contenu d'une carte de projet, partagé entre le site et l'aperçu de l'admin.
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { imageUrl } from "@/lib/project-fields";

export const projectCardClass =
  "group relative flex w-full flex-col rounded-3xl border border-line bg-surface p-8";

export function ProjectImage({ name, alt, className = "" }: { name: string; alt: string; className?: string }) {
  return (
    <div className={`relative aspect-video overflow-hidden rounded-2xl border border-line ${className}`}>
      {/* Servie telle quelle : l'image n'est pas retraitée par Next.js */}
      <Image src={imageUrl(name)} alt={alt} fill unoptimized className="object-cover" />
    </div>
  );
}

export default function ProjectCardContent({
  position,
  title,
  titleNode,
  context,
  period,
  summary,
  image,
  children,
}: {
  position: number;
  title: string;
  /** Contenu du titre (un lien sur le site) */
  titleNode?: React.ReactNode;
  context: string;
  period: string;
  summary: string;
  image: string;
  /** Badges des technologies */
  children: React.ReactNode;
}) {
  return (
    <>
      {image && <ProjectImage name={image} alt={title} className="mb-6" />}

      <div className="flex items-start justify-between gap-4">
        <span className="text-5xl font-bold text-accent/20 transition group-hover:text-accent/40">
          {String(position).padStart(2, "0")}
        </span>
        <ArrowUpRight
          size={22}
          aria-hidden="true"
          className="text-subtle transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
        />
      </div>

      <p className="mt-6 text-xs uppercase tracking-wider text-subtle">
        {context} · {period}
      </p>

      <h3 className="mt-2 text-2xl font-semibold">{titleNode ?? title}</h3>

      <p className="mb-8 mt-3 flex-1 leading-7 text-muted">{summary}</p>

      {children}
    </>
  );
}
