import { PageSkeleton } from "@/components/page-skeleton";

// Generic skeleton for every page under /[lang] while it loads. The label is in all three languages because the
// locale is not known here without awaiting params.
export default function Loading() {
  return <PageSkeleton label="در حال بارگذاری… · راپورته کېږي… · Loading…" />;
}
