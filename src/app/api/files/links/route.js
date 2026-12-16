import { NextResponse } from "next/server";
import { createClient } from "@/lib/superbase/server";
import { FILE_LINK_DAYS, makeFileLink, storageLocation } from "@/lib/fileLinks";

// POST /api/files/links { files: { url, name }[] } -> { links: { [url]: link }, days }
// Shareable 7-day links on Regwell's own address, e.g. for exported PDFs. A link is only
// made for a file the signed-in person can open themselves (checked as them).
// Same as the new Regwell's app/api/files/links/route.ts.

const MAX_FILES = 2000;

export async function POST(request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  let files;
  try {
    const body = await request.json();
    files = (Array.isArray(body?.files) ? body.files : [])
      .map((file) => ({ url: String(file?.url ?? ""), name: String(file?.name ?? "") }))
      .filter((file) => file.url)
      .slice(0, MAX_FILES);
  } catch {
    return NextResponse.json({ error: "The request couldn't be read." }, { status: 400 });
  }

  const byBucket = new Map();
  for (const file of files) {
    const where = storageLocation(file.url);
    if (!where) continue;
    const paths = byBucket.get(where.bucket) ?? new Map();
    paths.set(where.path, [...(paths.get(where.path) ?? []), file]);
    byBucket.set(where.bucket, paths);
  }

  const origin = new URL(request.url).origin;
  const links = {};
  for (const [bucket, paths] of byBucket) {
    const all = [...paths.keys()];
    for (let i = 0; i < all.length; i += 100) {
      // Signing as the caller only succeeds for files they're allowed to read.
      const { data } = await supabase.storage.from(bucket).createSignedUrls(all.slice(i, i + 100), 60);
      for (const row of data ?? []) {
        if (row.error || !row.signedUrl || !row.path) continue;
        for (const file of paths.get(row.path) ?? []) {
          links[file.url] = makeFileLink(origin, bucket, row.path, file.name || row.path.split("/").pop() || "file");
        }
      }
    }
  }
  return NextResponse.json({ links, days: FILE_LINK_DAYS });
}
