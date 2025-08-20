"use client";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import { Leva } from "leva";
import { GithubProjectsPanel } from "@/components/ui/GithubProjectsPanel";
import { DevErrorBoundary } from "@/components/DevErrorBoundary";
import 'styles/globals.css';
const CanvasRoot = dynamic(() => import("@/components/canvas/CanvasRoot"), { ssr: false });

export default function Page() {
  return (
    // <DevErrorBoundary> Debug purposes
    <main className="h-[100svh] w-full overflow-hidden">
      <Suspense fallback={<div className="p-6">Loading world…</div>}>
        <CanvasRoot />
      </Suspense>
      <Leva collapsed />
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-3">
        <h1 className="pointer-events-auto select-none text-sm uppercase tracking-[0.2em] text-zinc-400">Alex • Interactive Portfolio</h1>
      </div>
      {/* <GithubProjectsPanel /> */}
    </main>
    // </DevErrorBoundary>
  );
}