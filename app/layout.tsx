// File: app/layout.tsx
export const metadata = { title: "Alex • 3D Portfolio", description: "Firewatch‑style interactive story" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full bg-[#0f0f12] text-zinc-100">
      <body className="h-full antialiased">
        {children}
      </body>
    </html>
  );
}