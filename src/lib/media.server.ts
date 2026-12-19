import { bindings, requireBindings, type Images } from "./storage.server";

export const imageLimit = 8 * 1024 * 1024;
const mime = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
export function extension(bytes: ArrayBuffer) {
  if (bytes.byteLength < 16 || bytes.byteLength > imageLimit)
    throw new Error("Use a JPEG, PNG or WebP up to 8 MB.");
  const b = new Uint8Array(bytes);
  if (b[0] === 255 && b[1] === 216 && b[2] === 255) return "jpg";
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => b[i] === v)) return "png";
  const header = String.fromCharCode(...b.slice(0, 12));
  if (header.startsWith("RIFF") && header.endsWith("WEBP")) return "webp";
  throw new Error("Invalid photo. Choose a JPEG, PNG or WebP.");
}
export async function imageKey(bytes: ArrayBuffer, preview = false) {
  const ext = extension(bytes);
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
  return "shop/" + (preview ? "preview-" : "") + hash + "." + ext;
}
export async function saveImage(bucket: Images, bytes: ArrayBuffer, preview = false) {
  const key = await imageKey(bytes, preview);
  const ext = extension(bytes);
  await bucket.put(key, bytes, { httpMetadata: { contentType: mime[ext] } });
  return "/media/" + key;
}
export async function serveImage(request: Request) {
  const path = new URL(request.url).pathname;
  const match = path.match(/^\/media\/shop\/(?:preview-)?[a-f0-9]{64}\.(jpg|png|webp)$/);
  if (!match || !["GET", "HEAD"].includes(request.method))
    return new Response(null, { status: 404 });
  const { images } = requireBindings(bindings(request));
  const object = await images.get(path.slice(7));
  if (!object) return new Response(null, { status: 404 });
  return new Response(request.method === "HEAD" ? null : object.body, {
    headers: {
      "Content-Type": mime[match[1] as keyof typeof mime],
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
