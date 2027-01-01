'use client'

import { useState } from "react";

/** A live text box drawn in one of Laal's fonts. */
export function FontTester({ family, sample, size, label }: { family: string; sample: string; size: number; label: string }) {
  const [text, setText] = useState(sample);
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        dir="auto"
        rows={3}
        spellCheck={false}
        className="w-full resize-y rounded-2xl border border-white/[.08] bg-[#0b0506] p-5 text-white outline-none focus:border-[#fa2d49]/50"
        style={{ fontFamily: `"${family}", sans-serif`, fontSize: size, lineHeight: 2.2 }}
      />
    </label>
  );
}
