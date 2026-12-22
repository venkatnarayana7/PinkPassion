import { api } from "./api";
export const storagePattern =
  /^storage:(gallery|site-assets)\/([a-zA-Z0-9/_-]+\.webp)$/;
export async function imageUrl(value: string) {
  const match = value.match(storagePattern);
  return match ? `/api/media/${match[1]}/${match[2]}` : value;
}
export async function removeUpload(value: string) {
  const match = value.match(storagePattern);
  if (match) await api(`admin/media/${match[1]}/${match[2]}`, "DELETE");
}
export async function uploadImage(
  file: File,
  bucket: "gallery" | "site-assets",
  progress: (n: number) => void,
) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw Error("Choose a JPEG, PNG or WebP image.");
  if (file.size > 12 * 1024 * 1024)
    throw Error("Choose an image smaller than 12 MB.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
    png =
      bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71,
    webp =
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (!jpeg && !png && !webp)
    throw Error("This file is not a supported image.");
  progress(5);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw Error("The image could not be decoded. Please choose another file.");
  }
  if (bitmap.width * bitmap.height > 40_000_000) {
    bitmap.close();
    throw Error(
      "Image dimensions are too large. Use an image under 40 megapixels.",
    );
  }
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error("Could not optimize image."))),
      "image/webp",
      0.84,
    ),
  );
  progress(15);
  const path = await new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/admin/media/${bucket}`);
    xhr.responseType = "json";
    xhr.setRequestHeader("Content-Type", "image/webp");
    xhr.timeout = 120000;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable)
        progress(Math.round(15 + (e.loaded / e.total) * 80));
    };
    xhr.onload = () =>
      xhr.status === 200 && xhr.response?.path
        ? resolve(xhr.response.path)
        : reject(Error(xhr.response?.error || "Upload failed. Please try again."));
    xhr.onerror = () =>
      reject(Error("Upload interrupted. Check your connection and try again."));
    xhr.ontimeout = () =>
      reject(Error("Upload timed out. Please try a smaller image."));
    xhr.send(blob);
  });
  progress(100);
  return path;
}
