import { db } from "@/lib/db";
import { Project } from "@/models";
import ProjectsClient, { Row } from "./ProjectsClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  await db();
  const docs = await Project.find({}).sort({ updatedAt: -1 }).populate("coverMedia").lean();
  const rows: Row[] = docs.map((d) => ({
    id: String(d._id),
    title: d.title,
    slug: d.slug,
    status: d.status,
    featured: !!d.featured,
    year: d.year,
    cover: d.coverMedia?.url ?? null,
    updatedAt: new Date(d.updatedAt).toISOString(),
  }));
  return <ProjectsClient initial={rows} />;
}
