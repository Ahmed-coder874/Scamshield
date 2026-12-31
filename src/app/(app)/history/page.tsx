"use client";

import { useEffect, useState } from "react";
import { History, Trash2, ScanSearch } from "lucide-react";
import { Card, CardContent, Badge, Button, LinkButton, EmptyState } from "@/components/ui";
import { useToast } from "@/components/toast";
import { fetchHistory } from "@/lib/history-service";
import { clearLocalHistory, type LocalScanRecord } from "@/lib/local-history";
import { formatDate, truncate } from "@/lib/utils";

function riskBadge(cat: string) {
  if (cat === "Dangerous") return <Badge tone="danger">Dangerous</Badge>;
  if (cat === "Suspicious") return <Badge tone="warning">Suspicious</Badge>;
  return <Badge tone="safe">No strong indicators</Badge>;
}

export default function HistoryPage() {
  const [items, setItems] = useState<LocalScanRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let active = true;
    fetchHistory().then((res) => {
      if (active) {
        setItems(res.items);
        setLoaded(true);
      }
    });
    return () => { active = false; };
  }, []);

  function handleClear() {
    if (!confirm("Clear local scan history on this device?")) return;
    clearLocalHistory();
    setItems([]);
    toast("Local scan history cleared.", "success");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-300">Scan history</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Your previous scans</h1>
          <p className="mt-2 text-sm text-slate-400">
            History is stored locally in your browser for demo/guest mode. Signed-in cloud sync can be enabled with Supabase.
          </p>
        </div>
        <div className="flex gap-3">
          {items.length > 0 && (
            <Button variant="secondary" onClick={handleClear}>
              <Trash2 className="h-4 w-4" /> Clear
            </Button>
          )}
          <LinkButton href="/scan">New scan</LinkButton>
        </div>
      </div>

      <Card>
        <CardContent className="p-5 sm:p-6">
          {!loaded ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-white/5" />)}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<History className="h-10 w-10" />}
              title="No scan history yet"
              description="When you scan messages, URLs, emails, or screenshots, they'll appear here."
              action={<LinkButton href="/scan"><ScanSearch className="h-4 w-4" />Scan something</LinkButton>}
            />
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                          {item.scanType}
                        </span>
                        {riskBadge(item.riskCategory)}
                        <span className="font-mono text-xs text-slate-400">Score: {item.riskScore}/100</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-100">{truncate(item.inputPreview, 160)}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-400">{truncate(item.summary, 180)}</p>
                    </div>
                    <div className="flex-none text-xs text-slate-500">{formatDate(item.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
