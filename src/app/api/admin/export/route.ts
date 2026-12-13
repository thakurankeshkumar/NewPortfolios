import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Media, Post, Project, Settings } from "@/models";

export async function GET() {
  await db();
  const [settings, projects, posts, media] = await Promise.all([
    Settings.findOne({
      key: "main"
    }).select("-secretCodeHash").lean(),
    Project.find({}).lean(),
    Post.find({}).lean(),
    Media.find({}).lean(),
  ]);
  return new NextResponse(JSON.stringify({
    exportedAt: new Date().toISOString(),
    settings,
    projects,
    posts,
    media
  }, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="portfolio-export.json"'
    },
  });
}
