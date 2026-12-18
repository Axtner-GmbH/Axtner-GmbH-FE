"use client";

import Link from "next/link";
import { iconButton } from "@/components/ui/Button";
import { MerkIcon, MerklisteLink } from "@/components/products/MerkButton";
import { useMerkliste } from "@/lib/produkte/merkliste";
import { cn } from "@/lib/utils";

/**
 * The Merkliste in the header, only while something is on it. It sits at the end of the left half, where every width
 * has free room: the list is known only in the browser, and nothing beside it may move when it appears.
 * From xl with its name, like a menu entry; below that the icon with the number.
 */
export function KopfMerkliste() {
  const n = useMerkliste().length;
  if (!n) return null;
  return (
    <>
      <MerklisteLink className="hidden whitespace-nowrap px-3 text-sm underline-offset-[6px] hover:underline xl:inline-flex" />
      <Link href="/produkte/merkliste" aria-label={`Merkliste, ${n === 1 ? "1 Produkt" : `${n} Produkte`}`} className={cn(iconButton, "relative max-[359px]:hidden xl:hidden")}>
        <MerkIcon voll className="size-6" />
        <span aria-hidden className="absolute right-0 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-signal px-1 text-xs font-bold leading-none tabular-nums text-white">
          {n}
        </span>
      </Link>
    </>
  );
}
