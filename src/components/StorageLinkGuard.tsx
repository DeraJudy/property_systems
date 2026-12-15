"use client";

import { installStorageLinks } from "@/lib/storageLinks";

// Runs as soon as the app's code loads, before any page shows a file, so every public
// storage link is swapped for a signed one (see src/lib/storageLinks.ts).
installStorageLinks();

export default function StorageLinkGuard() {
  return null;
}
