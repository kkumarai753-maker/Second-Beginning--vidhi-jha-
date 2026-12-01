"use client";

import { adminApi } from "./admin-api";

export type MediaItem = { id: string; url: string; filename: string; mime: string; size: number; width?: number | null; height?: number | null };

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

/**
 * Compresses an image in the browser (max 1920px, JPEG/PNG) and uploads it to the media library.
 * PNG stays PNG so transparent logos keep their transparency; SVG is uploaded as-is.
 */
export async function uploadImage(file: File, opts: { maxSize?: number } = {}): Promise<MediaItem> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file (JPG, PNG, WebP or SVG)");
  const maxSize = opts.maxSize ?? 1920;

  if (file.type === "image/svg+xml") {
    const data = (await readAsDataUrl(file)).split(",")[1];
    return adminApi<MediaItem>("/media", { method: "POST", json: { filename: file.name, mime: file.type, data } });
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not process this image");
  ctx.drawImage(bitmap, 0, 0, w, h);
  const keepPng = file.type === "image/png" || file.type === "image/gif";
  const mime = keepPng ? "image/png" : "image/jpeg";
  let blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, mime, 0.85));
  if (!blob) throw new Error("Could not compress this image");
  // very large PNG photos: fall back to JPEG to stay under the upload limit
  if (keepPng && blob.size > 2.5 * 1024 * 1024) {
    blob = (await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85))) ?? blob;
  }
  const data = (await readAsDataUrl(blob)).split(",")[1];
  const filename = file.name.replace(/\.[^.]+$/, "") + (blob.type === "image/png" ? ".png" : ".jpg");
  return adminApi<MediaItem>("/media", { method: "POST", json: { filename, mime: blob.type, data, width: w, height: h } });
}

/** Photos that ship with the website (real event photos and press clippings). */
export const BUILTIN_IMAGES = [
  "/brand/sb-mark.svg",
  "/brand/sb-logo.svg",
  "/images/logo-mark.png",
  "/images/logo.png",
  "/images/core-committee-award.jpg",
  "/images/members-together.jpg",
  "/images/meri-kahani-gathering.jpg",
  "/images/vidhi-jha.jpg",
  "/images/lamp-lighting.jpg",
  "/images/award-moment.jpg",
  "/images/celebration-dance.jpg",
  "/images/joyful-moments.jpg",
  "/images/dance-floor.jpg",
  "/images/speaker-on-stage.jpg",
  "/images/audience-smiles.jpg",
  "/images/programme-audience.jpg",
  "/images/cooking-competition-invite.jpg",
  "/press/proud-moment-collage.jpg",
  "/press/lokmat-times-finding-her-voice.jpg",
  "/press/dainik-bhaskar-meri-kahani.jpg",
  "/press/meri-kahani-har-kahani.jpg",
  "/press/meri-kahani-aayojan.jpg",
  "/press/deshonnati-launch.jpg",
  "/press/vidarbh-ki-baat-launch.jpg",
  "/press/launch-jeevan-ko-katen-nahin.jpg",
  "/press/navarashtra-launch.jpg",
  "/press/english-daily-launch.jpg",
];
