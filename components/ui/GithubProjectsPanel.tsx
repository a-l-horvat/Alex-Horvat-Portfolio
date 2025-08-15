"use client";
import useSWR from "swr";

type Project = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
};

const fetcher = (url: string) =>
  fetch(url).then((r) => r.json() as Promise<Project[]>);

export function GithubProjectsPanel() {
  const { data, error } = useSWR<Project[]>("/api/github?user=alex", fetcher);

  const list = (data ?? []).slice(0, 5);

  return (
    <div className="pointer-events-auto fixed bottom-3 right-3 z-30 w-[360px] max-w-[90vw] rounded-2xl bg-black/40 p-3 backdrop-blur">
      <h2 className="mb-2 text-xs uppercase tracking-widest text-zinc-400">Projects</h2>
      <ul className="space-y-1 text-sm">
        {error && <li className="text-red-400">Failed to load</li>}
        {!data && !error && <li className="text-zinc-400">Fetching…</li>}
        {list.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-2 py-1">
            <a href={r.html_url} target="_blank" rel="noreferrer" className="truncate hover:underline">
              {r.name}
            </a>
            <span className="text-xs text-zinc-400">★{r.stargazers_count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
