'use client'

import { useState } from "react";
import { Icon } from "@/components/icon";

/** Shares the article with the phone's share sheet, or copies its link where that isn't available. */
export function ArticleShare({ title, label, copied, className = "" }: { title: string; label: string; copied: string; className?: string }) {
  const [done, setDone] = useState(false);
  const share = async () => {
    const url = window.location.href.split("#")[0];
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return;
      try { await navigator.clipboard.writeText(url); } catch { return; }
    }
    setDone(true);
    window.setTimeout(() => setDone(false), 1800);
  };
  return (
    <button type="button" onClick={share} data-done={done ? "1" : "0"}
      className={`dc-button lc-share inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-5 py-3 text-sm font-bold text-[#F5E8EA] hover:bg-white/[.08] ${className}`}>
      <Icon name={done ? "check" : "arrow-up-right"} /> <span aria-live="polite">{done ? copied : label}</span>
    </button>
  );
}
