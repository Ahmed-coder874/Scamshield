import { LinkButton } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm text-emerald-300">404</p>
      <h1 className="mt-3 text-3xl font-bold text-white">Page not found</h1>
      <p className="mt-2 text-sm text-slate-400">This page doesn't exist — verify the link before you trust it.</p>
      <div className="mt-6 flex gap-3">
        <LinkButton href="/">Back home</LinkButton>
        <LinkButton href="/scan" variant="secondary">Scan a link</LinkButton>
      </div>
    </div>
  );
}
