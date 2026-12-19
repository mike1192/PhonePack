import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

export function Logo({
  inverse = false,
  name = "PhonePack",
}: {
  inverse?: boolean;
  name?: string;
}) {
  return (
    <Link
      to="/"
      aria-label={`${name}, accueil`}
      className={cn(
        "inline-flex items-center gap-2.5 font-extrabold tracking-tight",
        inverse ? "text-primary-foreground" : "text-foreground",
      )}
    >
      <span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-foreground">
        <img src="/phonepack-mark.svg" alt="" className="size-7" />
      </span>
      <span className="text-xl">
        {name}
        <span className="text-accent">.</span>
      </span>
    </Link>
  );
}
