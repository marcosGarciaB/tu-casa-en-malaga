"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Loader2, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  addPropertyImages,
  deletePropertyImage,
  reorderImages,
  setCoverImage,
  type AdminImage,
  type ImagesResult,
} from "@/actions/images";
import { compressImage, formatBytes } from "@/lib/compress-image";
import { MAX_PHOTOS } from "@/lib/photos";
import { createSupabaseBrowser, PHOTOS_BUCKET } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";
import { Section } from "./form-parts";

type Upload = {
  key: string;
  name: string;
  state: "compressing" | "uploading" | "done" | "error";
  before?: number;
  after?: number;
  error?: string;
};

const CONCURRENCY = 3;

export function PhotoManager({
  propertyId,
  initialImages,
}: {
  propertyId: string;
  initialImages: AdminImage[];
}) {
  const [images, setImages] = useState(initialImages);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busy, startBusy] = useTransition();
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploading = uploads.some((u) => u.state === "compressing" || u.state === "uploading");
  const left = MAX_PHOTOS - images.length;

  const apply = (result: ImagesResult) => {
    if (result.ok) setImages(result.images);
    else toast.error(result.message);
    return result.ok;
  };

  const patch = (key: string, data: Partial<Upload>) =>
    setUploads((list) => list.map((u) => (u.key === key ? { ...u, ...data } : u)));

  async function handleFiles(fileList: FileList | File[]) {
    let files = Array.from(fileList).filter((f) => f.type.startsWith("image/") || f.name.match(/\.(heic|heif)$/i));
    if (files.length === 0) return;
    if (files.length > left) {
      toast.error(`Solo caben ${left} fotos más (máximo ${MAX_PHOTOS} por casa). Se subirán las primeras.`);
      files = files.slice(0, Math.max(0, left));
      if (files.length === 0) return;
    }

    const batch: Upload[] = files.map((f, i) => ({
      key: `${Date.now()}-${i}-${f.name}`,
      name: f.name,
      state: "compressing",
      before: f.size,
    }));
    setUploads((list) => [...list.filter((u) => u.state !== "done"), ...batch]);

    const supabase = createSupabaseBrowser();
    const uploadedPaths: string[] = [];
    let next = 0;

    // Se procesan de 3 en 3 para no saturar el móvil ni la conexión.
    async function worker() {
      while (next < files.length) {
        const i = next++;
        const file = files[i];
        const { key } = batch[i];
        try {
          const compressed = await compressImage(file);
          patch(key, { state: "uploading", after: compressed.blob.size });
          const path = `${propertyId}/${crypto.randomUUID()}.${compressed.ext}`;
          const { error } = await supabase.storage.from(PHOTOS_BUCKET).upload(path, compressed.blob, {
            contentType: compressed.blob.type,
            cacheControl: "31536000",
            upsert: false,
          });
          if (error) throw new Error(error.message);
          uploadedPaths[i] = path; // se respeta el orden en que se eligieron
          patch(key, { state: "done" });
        } catch (e) {
          patch(key, { state: "error", error: e instanceof Error ? e.message : "Error al subir." });
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, files.length) }, worker));

    const ok = uploadedPaths.filter(Boolean);
    if (ok.length > 0) {
      const result = await addPropertyImages(propertyId, ok);
      if (apply(result)) toast.success(ok.length === 1 ? "Foto añadida." : `${ok.length} fotos añadidas.`);
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= images.length) return;
    const ordered = [...images];
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
    setImages(ordered); // se ve al momento; el servidor confirma después
    startBusy(async () => {
      apply(await reorderImages(propertyId, ordered.map((i) => i.id)));
    });
  };

  return (
    <Section
      title="Fotos"
      description={`${images.length} de ${MAX_PHOTOS}. La portada es la que sale en el listado. Se reducen solas antes de subirse.`}
    >
      {/* Zona para elegir o arrastrar fotos */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (!uploading && left > 0) void handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors",
          dragOver ? "border-primary bg-accent" : "border-border",
        )}
      >
        <ImagePlus className="size-8 text-muted-foreground" strokeWidth={1.5} aria-hidden />
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="hidden sm:inline">Arrastra las fotos aquí o </span>
          elige varias a la vez desde el móvil o el ordenador.
        </p>
        <button
          type="button"
          disabled={uploading || left <= 0}
          onClick={() => inputRef.current?.click()}
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {uploading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ImagePlus className="size-4" aria-hidden />}
          {uploading ? "Subiendo…" : left <= 0 ? "Máximo alcanzado" : "Añadir fotos"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => e.target.files && void handleFiles(e.target.files)}
        />
      </div>

      {/* Progreso de la subida */}
      {uploads.length > 0 && (
        <ul className="flex flex-col gap-1.5 text-sm">
          {uploads.map((u) => (
            <li key={u.key} className="flex items-center gap-2 rounded-xl bg-secondary/60 px-3 py-2">
              {u.state === "done" ? (
                <Check className="size-4 shrink-0 text-emerald-600" aria-hidden />
              ) : u.state === "error" ? (
                <X className="size-4 shrink-0 text-destructive" aria-hidden />
              ) : (
                <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden />
              )}
              <span className="min-w-0 flex-1 truncate">{u.name}</span>
              <span className={cn("shrink-0 text-xs", u.state === "error" ? "text-destructive" : "text-muted-foreground")}>
                {u.state === "compressing" && "Reduciendo…"}
                {u.state === "uploading" && "Subiendo…"}
                {u.state === "done" && u.before && u.after && `${formatBytes(u.before)} → ${formatBytes(u.after)}`}
                {u.state === "error" && u.error}
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* Fotos ya subidas */}
      {images.length > 0 && (
        <ul className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3", busy && "opacity-80")}>
          {images.map((img, i) => (
            <li key={img.id} className="group relative overflow-hidden rounded-2xl bg-muted">
              <div className="relative aspect-4/3">
                <Image src={img.url} alt={`Foto ${i + 1}`} fill sizes="(min-width: 640px) 220px, 50vw" className="object-cover" />
              </div>

              <span className="absolute top-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-xs font-medium text-white tabular-nums">
                {i + 1}
              </span>
              {img.isCover && (
                <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
                  <Star className="size-3 fill-current" aria-hidden /> Portada
                </span>
              )}

              {confirmId === img.id ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/95 p-3 text-center">
                  <p className="text-sm font-medium">¿Quitar esta foto?</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setConfirmId(null)} className="h-10 rounded-full border border-border bg-card px-4 text-sm">
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmId(null);
                        startBusy(async () => {
                          if (apply(await deletePropertyImage(img.id))) toast.success("Foto quitada.");
                        });
                      }}
                      className="h-10 rounded-full bg-destructive px-4 text-sm font-medium text-white"
                    >
                      Sí, quitar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-1 border-t border-border/60 bg-card p-1">
                  <div className="flex">
                    <IconButton label="Mover a la izquierda" disabled={i === 0 || busy} onClick={() => move(i, -1)}>
                      <ArrowLeft className="size-4" />
                    </IconButton>
                    <IconButton label="Mover a la derecha" disabled={i === images.length - 1 || busy} onClick={() => move(i, 1)}>
                      <ArrowRight className="size-4" />
                    </IconButton>
                  </div>
                  <div className="flex">
                    <IconButton
                      label={img.isCover ? "Es la portada" : "Usar como portada"}
                      disabled={img.isCover || busy}
                      onClick={() => startBusy(async () => void apply(await setCoverImage(img.id)))}
                    >
                      <Star className={cn("size-4", img.isCover && "fill-primary text-primary")} />
                    </IconButton>
                    <IconButton label="Quitar foto" disabled={busy} onClick={() => setConfirmId(img.id)} danger>
                      <Trash2 className="size-4" />
                    </IconButton>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-10 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-35 disabled:hover:bg-transparent",
        danger && "hover:bg-destructive/10 hover:text-destructive",
      )}
    >
      {children}
    </button>
  );
}
