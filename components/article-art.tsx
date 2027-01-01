import type { ArticleScene } from "@/lib/articles";

// CSS-only 3D art for each article scene. Used on article cards, and as the stand-in for the three.js scene
// while it loads, in lite mode (Data Saver, weak connection) and without WebGL. No JavaScript.

/** Heights of a 4×4 block "city", tallest in the middle: the infrastructure being built. */
const CITY = [1, 2, 1, 1, 2, 4, 3, 1, 1, 3, 5, 2, 1, 1, 2, 1];

export function ArticleArt({ scene, className = "" }: { scene: ArticleScene; className?: string }) {
  if (scene === "gem") {
    return (
      <div className={`lc-art lc-art-gem ${className}`} aria-hidden="true">
        <span className="lc-art-gem-core" />
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className="lc-art-page" style={{ ["--i" as string]: i }} />)}
      </div>
    );
  }
  return (
    <div className={`lc-art lc-art-city ${className}`} aria-hidden="true">
      <div className="lc-art-city-plane">
        {CITY.map((h, i) => (
          <span key={i} className="lc-art-block" style={{ ["--h" as string]: h, ["--x" as string]: i % 4, ["--y" as string]: Math.floor(i / 4), ["--d" as string]: `${(i % 4 + Math.floor(i / 4)) * 90}ms` }}>
            <i /><i /><i />
          </span>
        ))}
      </div>
    </div>
  );
}
