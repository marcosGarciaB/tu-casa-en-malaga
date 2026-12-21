"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { PropertyImage } from "./property-image";

type Img = { id: string; url: string };
type Props = { images: Img[]; title: string };

// Móvil: fotos a lo ancho que se deslizan con el dedo.
// Ordenador: rejilla con una foto grande y cuatro pequeñas.
// Al tocar cualquier foto se abre a pantalla completa con todas.
// Solo se descargan las fotos que se van viendo (carga diferida de Next).
export function PropertyGallery({ images, title }: Props) {
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const t = useTranslations("property");

  if (images.length === 0) {
    return (
      <div className="relative aspect-4/3 overflow-hidden rounded-3xl sm:aspect-16/9">
        <PropertyImage src={null} alt={title} sizes="100vw" />
      </div>
    );
  }

  return (
    <>
      {/* Móvil */}
      <div className="relative -mx-4 sm:hidden">
        <div
          onScroll={(e) => {
            const el = e.currentTarget;
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
        >
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setViewer(i)}
              aria-label={t("openPhoto", { n: i + 1 })}
              className="relative aspect-4/3 w-full shrink-0 snap-center"
            >
              <Image
                src={img.url}
                alt={t("photo", { title, n: i + 1 })}
                fill
                sizes="100vw"
                priority={i === 0}
                className="object-cover"
              />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <span className="pointer-events-none absolute right-4 bottom-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white tabular-nums">
            {index + 1} / {images.length}
          </span>
        )}
      </div>

      {/* Ordenador */}
      <div className="relative hidden h-[480px] gap-2 overflow-hidden rounded-3xl sm:grid sm:grid-cols-4 sm:grid-rows-2">
        {images.slice(0, 5).map((img, i) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setViewer(i)}
            aria-label={t("openPhoto", { n: i + 1 })}
            className={"group relative overflow-hidden " + tileClass(images.length, i)}
          >
            <Image
              src={img.url}
              alt={t("photo", { title, n: i + 1 })}
              fill
              sizes={i === 0 ? "(min-width: 1024px) 560px, 100vw" : "280px"}
              priority={i === 0}
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </button>
        ))}
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => setViewer(0)}
            className="absolute right-4 bottom-4 inline-flex h-11 items-center gap-2 rounded-full bg-background/95 px-5 text-sm font-medium shadow-md backdrop-blur hover:bg-background"
          >
            <Images className="size-4" aria-hidden />
            {t("allPhotos", { count: images.length })}
          </button>
        )}
      </div>

      {viewer !== null && (
        <Lightbox images={images} title={title} start={viewer} onClose={() => setViewer(null)} />
      )}
    </>
  );
}

// Reparto de la rejilla de ordenador (4 columnas x 2 filas) según cuántas
// fotos hay, para que nunca queden huecos. En tablet solo se ve la primera.
function tileClass(count: number, i: number) {
  const first = "col-span-4 row-span-2";
  if (count === 1) return first;
  if (i === 0) return `${first} lg:col-span-2`;
  const side = "hidden lg:block";
  if (count === 2) return `${side} lg:col-span-2 lg:row-span-2`;
  if (count === 3) return `${side} lg:col-span-2`;
  if (count === 4) return i === 1 ? `${side} lg:col-span-2` : side;
  return side; // 5 o más: una grande y cuatro pequeñas
}

function Lightbox({
  images,
  title,
  start,
  onClose,
}: {
  images: Img[];
  title: string;
  start: number;
  onClose: () => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(start);
  const t = useTranslations("property");

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const target = Math.max(0, Math.min(images.length - 1, i));
      el.scrollTo({ left: target * el.clientWidth, behavior: "smooth" });
    },
    [images.length],
  );

  useEffect(() => {
    // Abre en la foto pulsada, sin animación.
    const el = track.current;
    if (el) el.scrollLeft = start * el.clientWidth;
    // Bloquea el scroll de la página de fondo mientras está abierto.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [start]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(current + 1);
      if (e.key === "ArrowLeft") go(current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, go, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("photosOf", { title })}
      className="fixed inset-0 z-50 flex flex-col bg-[oklch(0.16_0.02_260)] text-white"
    >
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-sm tabular-nums text-white/80">
          {current + 1} / {images.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          aria-label={t("close")}
          className="grid size-11 place-items-center rounded-full hover:bg-white/10"
        >
          <X className="size-5" />
        </button>
      </div>

      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setCurrent(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="flex flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
      >
        {images.map((img, i) => (
          <div key={img.id} className="relative h-full w-full shrink-0 snap-center">
            <Image
              src={img.url}
              alt={t("photo", { title, n: i + 1 })}
              fill
              sizes="100vw"
              // Solo se cargan con prioridad la actual y sus vecinas.
              loading={Math.abs(i - start) <= 1 ? "eager" : "lazy"}
              className="object-contain p-2 sm:p-8"
            />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(current - 1)}
            disabled={current === 0}
            aria-label={t("prevPhoto")}
            className="absolute top-1/2 left-3 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 sm:grid"
          >
            <ChevronLeft className="size-6" />
          </button>
          <button
            type="button"
            onClick={() => go(current + 1)}
            disabled={current === images.length - 1}
            aria-label={t("nextPhoto")}
            className="absolute top-1/2 right-3 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 sm:grid"
          >
            <ChevronRight className="size-6" />
          </button>
        </>
      )}
    </div>
  );
}
