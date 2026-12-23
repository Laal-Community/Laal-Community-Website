import { SectionHeading } from "@/components/section-heading";
import { BgScene } from "@/components/bg-scene";
import type { Dictionary } from "@/dictionaries/fa";


export function BuildApproach({ t }: { t: Dictionary }) {
  const a = t.approach;
  const steps = a.steps.map((s, i) => ({ ...s, n: `0${i + 1}` }));
  return (
    <section id="approach" className="relative isolate overflow-hidden">
      <BgScene variant="wave" className="dc-wave-mask -z-10 opacity-80" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#090506] via-transparent to-[#090506]" />
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32 lg:px-10">
      <div className="grid gap-14 lg:grid-cols-[.8fr_1.2fr] lg:gap-24">
        <div>
          <SectionHeading eyebrow="04 / HOW WE BUILD" title={a.title} description={a.description} />
          <div className="mt-8 rounded-2xl border border-[#C8102E]/20 bg-gradient-to-br from-[#C8102E]/10 to-[#7D0A24]/[.06] p-5 backdrop-blur-md">
            <p className="text-xs leading-8 text-[#E8D7DA]">{a.note}</p>
          </div>
        </div>
        <div className="dc-steps relative space-y-0">
          <div className="absolute bottom-8 start-[17px] top-8 w-px bg-white/10" />
          <div className="dc-steps-fill absolute bottom-8 start-[17px] top-8 w-px origin-top bg-gradient-to-b from-[#FF3B5C] via-[#fa3958] to-[#7D0A24] shadow-[0_0_12px_#FF3B5C]" />
          {steps.map((step, i) => (
            <div key={step.n} className="relative flex gap-6 pb-9 last:pb-0">
              <div className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#FF3B5C]/40 bg-[#160B0D] font-mono text-[10px] font-bold text-[#FB6671] shadow-[0_0_22px_rgba(255,59,92,.12)]">{step.n}</div>
              <div className="flex-1 border-b border-white/[.08] pb-7 last:border-0">
                <p className="text-[9px] font-bold tracking-[.2em] text-[#8F777C]" dir="ltr">STEP 0{i + 1}</p>
                <h3 className="mt-2 text-lg font-extrabold">{step.title}</h3>
                <p className="mt-2 text-xs leading-8 text-[#AA9297]">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}
