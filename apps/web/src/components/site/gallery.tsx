"use client";

import * as React from "react";
import Image from "@/components/site/smart-image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "@/lib/api";

/** Gallery items can be photos or videos (.mp4 / .webm / .mov links). */
export const isVideo = (url: string) => /\.(mp4|webm|mov)(?:[?#]|$)/i.test(url);

export function Gallery({ images, layout = "mosaic" }: { images: GalleryImage[]; layout?: "mosaic" | "grid" }) {
  const [open, setOpen] = React.useState<number | null>(null);
  const close = () => setOpen(null);
  const step = (d: number) => setOpen((i) => (i === null ? i : (i + d + images.length) % images.length));

  React.useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  });

  return (
    <>
      <div className={cn("grid gap-4", layout === "mosaic" ? "grid-cols-2 md:grid-cols-4 md:auto-rows-[15rem]" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3")}>
        {images.map((img, i) => (
          <motion.button
            key={img.id}
            type="button"
            onClick={() => setOpen(i)}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            className={cn(
              "group relative overflow-hidden rounded-3xl bg-lavender-100 text-left cursor-zoom-in",
              layout === "mosaic" ? (i === 0 ? "col-span-2 row-span-2 aspect-[4/3] md:aspect-auto" : "aspect-[4/3] md:aspect-auto") : "aspect-[4/3]",
              layout === "mosaic" && i === 3 && "col-span-2",
            )}
          >
            {isVideo(img.url) ? (
              <>
                <video
                  src={img.url}
                  muted
                  loop
                  autoPlay
                  playsInline
                  preload="metadata"
                  aria-label={img.caption}
                  className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span aria-hidden className="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-white/90 text-primary shadow">
                  <Play className="size-4 fill-current" />
                </span>
              </>
            ) : (
              <Image src={img.url} alt={img.caption} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
            )}
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-plum-950/80 to-transparent p-4 pt-12 font-bold text-white">{img.caption}</span>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={images[open].caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-plum-950/90 p-4"
            onClick={close}
          >
            <motion.figure
              key={open}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative flex max-h-full w-full max-w-4xl flex-col gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
                {isVideo(images[open].url) ? (
                  <video src={images[open].url} controls autoPlay playsInline className="absolute inset-0 size-full bg-black object-contain" />
                ) : (
                  <Image src={images[open].url} alt={images[open].caption} fill sizes="90vw" className="object-contain" />
                )}
              </div>
              <figcaption className="text-center text-lg font-bold text-white">{images[open].caption}</figcaption>
            </motion.figure>
            <button type="button" onClick={close} aria-label="Close" className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer">
              <X />
            </button>
            {images.length > 1 && (
              <>
                <button type="button" onClick={(e) => (e.stopPropagation(), step(-1))} aria-label="Previous photo" className="absolute left-3 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer">
                  <ChevronLeft />
                </button>
                <button type="button" onClick={(e) => (e.stopPropagation(), step(1))} aria-label="Next photo" className="absolute right-3 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer">
                  <ChevronRight />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
