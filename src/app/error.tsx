"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-400/10 text-red-300 ring-1 ring-red-400/20">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h1 className="mt-6 text-2xl font-bold text-white">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm leading-7 text-slate-400">
        ScamShield hit an unexpected error. Your safety is important — please retry, and never share sensitive details through error messages.
      </p>
      <p className="mt-3 font-mono text-xs text-slate-500">{error.message.slice(0, 180)}</p>
      <div className="mt-6 flex gap-3">
        <Button onClick={reset}>
          <RotateCcw className="h-4 w-4" /> Try again
        </Button>
        <Button variant="secondary" onClick={() => (window.location.href = "/")}>Go home</Button>
      </div>
    </div>
  );
}
