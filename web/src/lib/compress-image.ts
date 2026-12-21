// Reduce una foto en el navegador antes de subirla.
//
// Una foto de móvil pesa 4-8 MB y mide 4000-6000 px. Para la web basta con
// 2000 px de lado largo, y en WebP de calidad 0,82 queda en unos 300-600 KB
// sin diferencia visible. Además, al volver a dibujarla se pierden los datos
// EXIF (incluida la ubicación GPS de dónde se hizo la foto).

export const MAX_ORIGINAL_BYTES = 15 * 1024 * 1024; // 15 MB antes de reducir
const MAX_SIDE = 2000;
const QUALITY = 0.82;

export type CompressedImage = {
  blob: Blob;
  ext: "webp" | "jpg";
  width: number;
  height: number;
};

export async function compressImage(file: File): Promise<CompressedImage> {
  if (!file.type.startsWith("image/")) throw new Error("No es una imagen.");
  if (file.size > MAX_ORIGINAL_BYTES) throw new Error("Pesa más de 15 MB.");

  let bitmap: ImageBitmap;
  try {
    // "from-image" respeta la orientación con la que se hizo la foto.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Este formato no se puede leer (si es HEIC del iPhone, compártela como JPG).");
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("El navegador no permite procesar la imagen.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));

  // WebP si el navegador sabe generarlo; si no (Safari antiguo), JPEG.
  const webp = await toBlob("image/webp");
  if (webp && webp.type === "image/webp") return { blob: webp, ext: "webp", width, height };
  const jpeg = await toBlob("image/jpeg");
  if (!jpeg) throw new Error("No se ha podido comprimir la imagen.");
  return { blob: jpeg, ext: "jpg", width, height };
}

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}
