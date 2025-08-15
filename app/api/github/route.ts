import { NextRequest } from "next/server";

type GitHubRepo = {
  id: number;
  name: string;
  html_url: string;
  stargazers_count: number;
  description: string | null;
  language: string | null;
  updated_at: string; // ISO
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const user = searchParams.get("user") || process.env.GH_USER || "";
  const headers = new Headers();

  // Add Authorization only if present (keeps types strict)
  if (process.env.GH_TOKEN) headers.set("Authorization", `token ${process.env.GH_TOKEN}`);

  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=50`,
    { headers, cache: "no-store" }
  );

  const repos = (await res.json()) as GitHubRepo[];

  return Response.json(repos);
}
