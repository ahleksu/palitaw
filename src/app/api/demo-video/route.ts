import { getCloudflareContext } from "@opennextjs/cloudflare";

// Workers static assets ignore Range headers, and Safari will not play a video without 206 responses.
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const assets = (env as unknown as { ASSETS: { fetch: (url: URL) => Promise<Response> } }).ASSETS;
  const asset = await assets.fetch(new URL("/demo/palitaw-pitch.mp4", request.url));
  if (!asset.ok) return new Response("Not found", { status: 404 });
  const body = await asset.arrayBuffer();
  const size = body.byteLength;
  const headers = { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=3600" };
  const range = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (!range || (!range[1] && !range[2])) {
    return new Response(body, { headers: { ...headers, "Content-Length": String(size) } });
  }
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
  });
}
