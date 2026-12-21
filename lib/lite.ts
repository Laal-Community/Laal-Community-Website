// "Lite" mode for weak connections and small devices: no three.js scenes or 3D models (each is hundreds of KB
// to over a megabyte), so the page is readable sooner and uses less data. The layout's head script sets
// <html data-lite="1"> before first paint (CSS also turns off costly effects); scenes check liteMode() before loading.

type Conn = { saveData?: boolean; effectiveType?: string; downlink?: number };

/** The same test the head script runs, kept in one place. */
export const LITE_TEST = `(function(){try{var n=navigator,c=n.connection||{};return !!(c.saveData||/(^|-)2g|3g/.test(c.effectiveType||"")||(c.downlink&&c.downlink<1.2)||(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2))}catch(e){return false}})()`;

export function liteMode(): boolean {
  if (typeof document === "undefined") return false;
  if (document.documentElement.dataset.lite === "1") return true;
  try {
    const n = navigator as Navigator & { connection?: Conn; deviceMemory?: number };
    const c = n.connection ?? {};
    return !!(c.saveData || /(^|-)2g|3g/.test(c.effectiveType ?? "") || (c.downlink && c.downlink < 1.2) || (n.deviceMemory && n.deviceMemory <= 2) || (n.hardwareConcurrency && n.hardwareConcurrency <= 2));
  } catch {
    return false;
  }
}
