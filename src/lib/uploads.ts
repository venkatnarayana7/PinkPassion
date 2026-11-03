import { supabase } from "./supabase";
export const storagePattern =
  /^storage:(gallery|site-assets)\/([a-zA-Z0-9/_-]+\.webp)$/;
export async function imageUrl(value: string) {
  const match = value.match(storagePattern);
  if (!match || !supabase) return value;
  const { data, error } = await supabase.storage
    .from(match[1])
    .createSignedUrl(match[2], 3600);
  if (error) throw error;
  return data.signedUrl;
}
export async function removeUpload(value: string) {
  const m = value.match(storagePattern);
  if (!m || !supabase) return;
  const { error } = await supabase.storage.from(m[1]).remove([m[2]]);
  if (error) throw error;
}
export async function uploadImage(
  file: File,
  bucket: "gallery" | "site-assets",
  progress: (n: number) => void,
) {
  if (!supabase) throw Error("Connect Supabase before uploading.");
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
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw Error("Your session expired. Sign in again.");
  const path = `${session.user.id}/${crypto.randomUUID()}.webp`;
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/${bucket}/${path}`,
    );
    xhr.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
    xhr.setRequestHeader("apikey", import.meta.env.VITE_SUPABASE_ANON_KEY);
    xhr.setRequestHeader("Content-Type", "image/webp");
    xhr.setRequestHeader("Cache-Control", "max-age=3600");
    xhr.timeout = 120000;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable)
        progress(Math.round(15 + (e.loaded / e.total) * 80));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(
            Error(
              "Upload failed. Confirm your admin access and storage policies.",
            ),
          );
    xhr.onerror = () =>
      reject(Error("Upload interrupted. Check your connection and try again."));
    xhr.ontimeout = () =>
      reject(Error("Upload timed out. Please try a smaller image."));
    xhr.send(blob);
  });
  progress(100);
  return `storage:${bucket}/${path}`;
}
