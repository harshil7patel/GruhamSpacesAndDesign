import Link from "next/link";
import Image from "next/image";
import { ProjectItem } from "@/lib/site-data";
import { ArrowUpRight } from "lucide-react";

export function ProjectCard({ project }: { project: ProjectItem }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group block bg-white/55 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/60 shadow-[0_8px_32px_rgba(19,19,19,0.06)] hover:bg-white/75 hover:border-[#6366F1]/50 transition-all hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#E9E7E0]">
        <Image
          src={project.image}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute top-3 left-3">
          <span className="rounded-full bg-[#0D0C0A]/85 backdrop-blur-md text-[#F5F4F0] px-3 py-1 text-[10px] tracking-[0.16em] uppercase">
            {project.status}
          </span>
        </div>
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#6366F1] text-[#F5F4F0]">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </div>

      <div className="p-6 space-y-2">
        <p className="text-[11px] tracking-[0.18em] uppercase text-[#6366F1] font-medium">
          {project.category}
        </p>
        <h3 className="font-heading text-2xl text-[#141210] group-hover:text-[#6366F1] transition-colors">
          {project.title}
        </h3>
        <p className="text-sm text-[#5A554E] leading-relaxed line-clamp-2">
          {project.summary}
        </p>
      </div>
    </Link>
  );
}
