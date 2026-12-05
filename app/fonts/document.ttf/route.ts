import { readFile } from "node:fs/promises";
import path from "node:path";
export const dynamic = "force-static";
export async function GET() {
  const font = await readFile(
    path.resolve(
      "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf",
    ),
  );
  return new Response(new Uint8Array(font), {
    headers: { "Content-Type": "font/ttf" },
  });
}
