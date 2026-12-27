"use client";

import Image from "next/image";
import { storedPhoto } from "@/lib/room-photos";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState } from "react";

export function RoomGallery({ photos, name, cover, compact = false }: {
  photos: string[]; name: string; cover: string; compact?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<number | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const images = photos.length ? photos : [cover];
  const count = images.length;
  const move = (by: number) => setActive(i => ((i ?? 0) + by + count) % count);

  function tile(i: number, style: string) {
    const more = i === 7 && count > 8;
    return (
      <button type="button" key={images[i]} disabled={!photos.length}
        aria-label={"Open " + name + " photo " + (i + 1) + " of " + count}
        onClick={() => { setActive(i); dialog.current?.showModal(); }}
        className={"group relative overflow-hidden bg-neutral-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600 " + style}>
        <Image src={images[i]} unoptimized={storedPhoto.test(images[i])} alt={name + " photo " + (i + 1)} fill
          sizes={i === 0 ? "(max-width: 768px) 100vw, 44vw" : "(max-width: 768px) 32vw, 18vw"}
          className="object-cover transition-transform duration-300 group-hover:scale-105" />
        {more && <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-xs font-bold text-white underline sm:text-sm">+{count - 8} photos</span>}
      </button>
    );
  }

  return (
    <div className={"flex flex-col " + (compact ? "h-full gap-1" : "gap-2")}>
      <div className={"grid flex-1 " + (compact ? "gap-1 " : "gap-2 ") +
        (count > 1 ? "grid-cols-3 " : "grid-cols-1 ") +
        (compact ? "min-h-44" : "aspect-[2.3/1] min-h-48")}>
        {tile(0, count > 1 ? "col-span-2 row-span-2" : "")}
        {count > 1 && tile(1, count === 2 ? "row-span-2" : "")}
        {count > 2 && tile(2, "")}
      </div>
      {count > 3 && <div className={"grid " + (compact ? "gap-1 " : "gap-2 ") +
        (count === 4 ? "grid-cols-1" : count === 5 ? "grid-cols-2" : count === 6 ? "grid-cols-3" : count === 7 ? "grid-cols-4" : "grid-cols-5")}>
        {images.slice(3, 8).map((_, i) => tile(i + 3, compact ? "h-16" : "h-16 sm:h-24"))}
      </div>}
      <dialog ref={dialog} aria-label={name + " photo viewer"} onClose={() => setActive(null)}
        onKeyDown={e => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
        className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none bg-black/95 text-white backdrop:bg-black">
        {active !== null && <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 p-4">
            <strong className="truncate">{name}</strong>
            <span aria-live="polite" className="ml-auto whitespace-nowrap">{active + 1} / {count}</span>
            <button type="button" aria-label="Close gallery" onClick={() => dialog.current?.close()} className="rounded-full bg-white/15 p-3"><X /></button>
          </div>
          <div className="relative flex-1 touch-pan-y"
            onTouchStart={e => { start.current = e.touches[0].clientX; }}
            onTouchEnd={e => {
              const delta = e.changedTouches[0].clientX - (start.current ?? e.changedTouches[0].clientX);
              if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1);
              start.current = null;
            }}>
            <Image src={images[active]} unoptimized={storedPhoto.test(images[active])} alt={name + " photo " + (active + 1)} fill sizes="100vw" className="object-contain" />
            {count > 1 && <>
              <button type="button" aria-label="Previous photo" onClick={() => move(-1)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3"><ChevronLeft /></button>
              <button type="button" aria-label="Next photo" onClick={() => move(1)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3"><ChevronRight /></button>
            </>}
          </div>
        </div>}
      </dialog>
    </div>
  );
}
