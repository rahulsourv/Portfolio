import { notFound } from "next/navigation";
import { projects, getProject, getNextProject } from "@/lib/data";
import ProjectDetail from "@/components/ProjectDetail";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: `${p.title} — Rahul Sourv`,
    description: p.tagline,
    openGraph: { title: `${p.title} — Rahul Sourv`, description: p.tagline, images: [p.image] },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return <ProjectDetail project={project} next={getNextProject(slug)} />;
}
