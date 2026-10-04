import { getSettings } from "@/lib/settings";
import { db } from "@/lib/db";
import { Settings } from "@/models";
import ResumeForm from "./ResumeForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resume" };

export default async function Page() {
  await db();
  const [s, d] = await Promise.all([getSettings(), Settings.findOne({ key: "main" }).select("resumeDownloads").lean<{ resumeDownloads?: number }>()]);
  return <ResumeForm initial={{ resume: s.resume }} downloads={d?.resumeDownloads ?? 0} />;
}
