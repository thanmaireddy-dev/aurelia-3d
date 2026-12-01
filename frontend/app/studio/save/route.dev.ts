import { writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/** Receives a render from the photo studio and stores it as WebP. Excluded from production builds. */
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name") ?? "";
  const width = Number(searchParams.get("width"));
  if (!/^[a-z0-9-]+$/.test(name) || !(width > 0 && width <= 2400)) return new Response("Bad request", { status: 400 });

  const image = await sharp(Buffer.from(await request.arrayBuffer())).resize({ width }).webp({ quality: 88 }).toBuffer();
  await writeFile(path.join(process.cwd(), "public/renders", `${name}.webp`), image);
  return Response.json({ bytes: image.length });
}
