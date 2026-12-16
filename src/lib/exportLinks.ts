// Links for exported PDFs. Storage is private and a PDF can be opened outside Regwell,
// so each stored file link is swapped for a signed one that works for EXPORT_LINK_DAYS.
// The new Regwell signs its support log exports the same way (7 days).

import { supabase } from "@/lib/superbase/client";
import { parseStorageUrl } from "@/lib/storageLinks";

export const EXPORT_LINK_DAYS = 7;

/** "23 December 2026": when links made now stop working. */
export function exportLinksUntil() {
  return new Date(Date.now() + EXPORT_LINK_DAYS * 24 * 60 * 60 * 1000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * Signs every storage link in `urls`. Returns a lookup that gives the signed link for a
 * stored one, or the stored link unchanged when it isn't a storage link or can't be signed.
 */
export async function signExportLinks(urls: unknown[]): Promise<(url: string) => string> {
  const byBucket = new Map<string, Map<string, string[]>>();
  for (const raw of urls) {
    if (!raw) continue;
    const text = String(raw);
    const target = parseStorageUrl(text);
    if (!target) continue;
    const paths = byBucket.get(target.bucket) ?? new Map<string, string[]>();
    paths.set(target.path, [...(paths.get(target.path) ?? []), text]);
    byBucket.set(target.bucket, paths);
  }
  const links = new Map<string, string>();
  for (const [bucket, paths] of byBucket) {
    const all = [...paths.keys()];
    for (let i = 0; i < all.length; i += 100) {
      try {
        const { data } = await supabase.storage
          .from(bucket)
          .createSignedUrls(all.slice(i, i + 100), EXPORT_LINK_DAYS * 24 * 60 * 60);
        for (const row of data ?? []) {
          if (!row.signedUrl || !row.path) continue;
          for (const url of paths.get(row.path) ?? []) links.set(url, row.signedUrl);
        }
      } catch {
        // Unsigned links stay as they were.
      }
    }
  }
  return (url: string) => links.get(url) ?? url;
}

/** The first file of a support log: older logs use file_url, newer ones file_urls. */
export function firstLogFile(log: { file_url?: unknown; file_urls?: unknown }): string {
  if (typeof log.file_url === "string" && log.file_url && log.file_url !== "null") return log.file_url;
  const list = Array.isArray(log.file_urls) ? log.file_urls : [];
  return list.length ? String(list[0]) : "";
}
