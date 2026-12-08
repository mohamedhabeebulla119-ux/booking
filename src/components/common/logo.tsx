import Link from "next/link";
import { siteConfig } from "@/config/site.config";

/** The one HotellBos wordmark used everywhere (site header, footer, auth, admin, guest portal). */
export function Logo({
  href = "/",
  tone = "dark",
  subtitle = siteConfig.location.city,
}: {
  href?: string;
  /** "dark" = pink/ink text for white backgrounds, "light" = white text over photos */
  tone?: "dark" | "light";
  subtitle?: string;
}) {
  return (
    <Link href={href} className="inline-flex flex-col leading-none focus:outline-none">
      <span className={`text-xl font-bold tracking-wide ${tone === "light" ? "text-white" : "text-brand-600"}`}>
        {siteConfig.name.toUpperCase()}
      </span>
      <span className={`text-[11px] mt-1 ${tone === "light" ? "text-white/90" : "text-neutral-500"}`}>{subtitle}</span>
    </Link>
  );
}
