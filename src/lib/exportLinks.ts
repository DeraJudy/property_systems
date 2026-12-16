// Links for exported PDFs. Storage is private and a PDF can be opened outside Regwell,
// so each stored file link is swapped for a 7-day link on Regwell's own address
// (see src/lib/fileLinks.js). The new Regwell's support log export does the same.

import { readableFileName } from "@/lib/fileNames";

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
 * 7-day links on Regwell's own address for every storage link in `urls`. Returns a lookup
 * that gives the shareable link for a stored one, or the stored link unchanged when it
 * isn't a storage file or the person can't open it.
 */
export async function signExportLinks(urls: unknown[]): Promise<(url: string) => string> {
  const files = [...new Set(urls.filter(Boolean).map(String))].map((url) => ({ url, name: readableFileName(url) }));
  let links: Record<string, string> = {};
  if (files.length) {
    try {
      const response = await fetch("/api/files/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files }),
      });
      if (response.ok) links = ((await response.json()) as { links?: Record<string, string> }).links ?? {};
    } catch {
      // Links stay as they were.
    }
  }
  return (url: string) => links[url] ?? url;
}

/** The first file of a support log: older logs use file_url, newer ones file_urls. */
export function firstLogFile(log: { file_url?: unknown; file_urls?: unknown }): string {
  if (typeof log.file_url === "string" && log.file_url && log.file_url !== "null") return log.file_url;
  const list = Array.isArray(log.file_urls) ? log.file_urls : [];
  return list.length ? String(list[0]) : "";
}
