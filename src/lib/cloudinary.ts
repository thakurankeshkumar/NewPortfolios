import { createHash } from "crypto";

function env() {
  const c = process.env.CLOUDINARY_CLOUD_NAME, k = process.env.CLOUDINARY_API_KEY, s = process.env.CLOUDINARY_API_SECRET;
  if (!c || !k || !s) {
    throw new Error("Cloudinary isn't configured. Add the three CLOUDINARY_ variables to .env.");
  }
  return { c, k, s };
}
const sign = (p: Record<string, string | number>, secret: string) =>
  createHash("sha1").update(Object.keys(p).sort().map((k) => `${k}=${p[k]}`).join("&") + secret).digest("hex");

export function signUpload(folder: string) {
  const { c, k, s } = env();
  const timestamp = Math.floor(Date.now() / 1000);
  return {
    cloudName: c,
    apiKey: k,
    timestamp,
    folder,
    signature: sign({
      folder,
      timestamp
    },
      s)
  };
}
export const cloudName = () => process.env.CLOUDINARY_CLOUD_NAME ?? "";

export async function destroyAsset(publicId: string) {
  const { c, k, s } = env();
  const timestamp = Math.floor(Date.now() / 1000);
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: k,
    signature: sign({
      public_id: publicId,
      timestamp
    },
      s)
  });
  const r = await fetch(`https://api.cloudinary.com/v1_1/${c}/image/destroy`, {
    method: "POST",
    body
  }
  );
  const d = (await r.json().catch(() => ({}))) as { result?: string };
  return d.result === "ok" || d.result === "not found";
}