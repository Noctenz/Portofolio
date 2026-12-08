import { NextResponse } from "next/server";
import {
  fetchB2File,
  isAllowedMediaCategory,
  isSafeRelativePath,
  verifyMediaSignature,
} from "@/lib/b2";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SAFE_RANGE_PATTERN = /^bytes=\d*-\d*(,\s*\d*-\d*)*$/i;

export async function GET(request, { params }) {
  const category = params?.category;
  if (!isAllowedMediaCategory(category)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const segments = Array.isArray(params?.path) ? params.path : [];
  const relativePath = segments.join("/");
  if (!isSafeRelativePath(relativePath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const fileName = `${category}/${relativePath}`;
  const { searchParams } = request.nextUrl;
  const exp = searchParams.get("exp");
  const sig = searchParams.get("sig");

  if (!verifyMediaSignature(fileName, exp, sig)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rawRange = request.headers.get("range");
  const rangeHeader = rawRange && SAFE_RANGE_PATTERN.test(rawRange) ? rawRange : undefined;

  try {
    const b2Res = await fetchB2File(fileName, { rangeHeader });

    if (!b2Res.ok && b2Res.status !== 206) {
      if (b2Res.status === 404) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      console.error(`B2 proxy error for ${fileName}: status ${b2Res.status}`);
      return NextResponse.json({ error: "Unable to load media" }, { status: 502 });
    }

    const headers = new Headers();
    headers.set("Content-Type", b2Res.headers.get("content-type") || "application/octet-stream");
    headers.set("Cache-Control", "private, max-age=300, must-revalidate");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Content-Disposition", "inline");
    headers.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox");

    for (const headerName of [
      "content-length",
      "content-range",
      "accept-ranges",
      "etag",
      "last-modified",
    ]) {
      const value = b2Res.headers.get(headerName);
      if (value) {
        headers.set(headerName, value);
      }
    }

    return new Response(b2Res.body, {
      status: b2Res.status,
      headers,
    });
  } catch (err) {
    console.error(`B2 proxy request failed for ${fileName}:`, err);
    return NextResponse.json({ error: "Unable to load media" }, { status: 502 });
  }
}
