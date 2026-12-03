import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link
      to="/"
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 sm:gap-3",
        inverted ? "text-white" : "text-foreground",
      )}
      aria-label="Honda Logistics — inicio"
    >
      <img
        src={inverted ? "/brand/honda-emblem-white.svg" : "/brand/honda-uruguay-header.svg"}
        alt="Honda oficial"
        width={inverted ? 48 : 150}
        height={inverted ? 32 : 18}
        className={inverted ? "h-8 w-auto" : "h-auto w-[106px] sm:w-[145px]"}
      />
      <span className="text-base font-semibold tracking-wide sm:text-lg">Logistics</span>
    </Link>
  );
}
