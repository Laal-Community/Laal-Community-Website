// Shown while a page's content streams in (app/[lang]/loading.tsx and friends): the page's shape in soft blocks,
// so a slow connection sees where things will be instead of a blank screen. Pure CSS, no JavaScript.
type Kind = "page" | "list" | "barfi";

const Bar = ({ className = "" }: { className?: string }) => <span className={`lc-sk block rounded-lg ${className}`} />;

export function PageSkeleton({ kind = "page", label }: { kind?: Kind; label: string }) {
  return (
    <div className="dc-site min-h-screen bg-[#090506]" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div className="px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/[.09] bg-[#160b0d] px-4 py-3">
          <div className="flex items-center gap-3"><Bar className="h-10 w-10 rounded-xl" /><Bar className="h-4 w-28" /></div>
          <Bar className="h-9 w-9 rounded-xl" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-5 pt-14 sm:px-8 lg:px-10">
        <Bar className="h-7 w-36 rounded-full" />
        <Bar className="mt-6 h-12 w-[80%] max-w-xl" />
        <Bar className="mt-3 h-12 w-[55%] max-w-md" />
        <Bar className="mt-6 h-4 w-[90%] max-w-2xl" />
        <Bar className="mt-3 h-4 w-[70%] max-w-xl" />
        {kind === "barfi" && <Bar className="mx-auto mt-10 aspect-[4/5] w-full max-w-[420px] rounded-3xl" />}
        {kind === "list" ? (
          <div className="mt-12 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 rounded-2xl border border-white/[.06] bg-[#120809] p-4">
                <Bar className="h-12 w-12 shrink-0 rounded-xl" />
                <div className="flex-1"><Bar className="h-4 w-1/2" /><Bar className="mt-2.5 h-3 w-4/5" /></div>
                <Bar className="h-9 w-16 rounded-xl" />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-2xl border border-white/[.06] bg-[#120809] p-6">
                <Bar className="h-11 w-11 rounded-xl" /><Bar className="mt-5 h-5 w-2/3" /><Bar className="mt-3 h-3 w-full" /><Bar className="mt-2 h-3 w-4/5" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
