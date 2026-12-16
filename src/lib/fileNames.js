// Readable names for stored files.
//
// Files are stored as `<folder>/<timestamp>_<name>` (or `-<name>`). The old Regwell gave
// support log uploads a random name instead of the real one ("1797367048414_s9fcdwc2ni.pdf"),
// and the real name wasn't kept anywhere, so those show as "Attachment.pdf".
// The new Regwell has the same rule in app/lib/fileNames.ts: keep the two alike.
/** True for a random code like "s9fcdwc2ni": letters and digits only, with both. */
function looksRandom(base) {
    return /^[a-z0-9]{5,13}$/.test(base) && /\d/.test(base) && /[a-z]/.test(base);
}
/**
 * The name to show for a stored file, from its path or link.
 * `index` numbers unnamed files on one record: "Attachment.pdf", "Attachment 2.pdf"…
 */
export function readableFileName(pathOrUrl, index = 0) {
    let last = String(pathOrUrl ?? "").split("?")[0].split("#")[0].split("/").pop() ?? "";
    try {
        last = decodeURIComponent(last);
    }
    catch { }
    const stamped = last.match(/^\d{10,}[_-](.+)$/);
    const name = stamped?.[1] ?? last;
    const dot = name.lastIndexOf(".");
    const base = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : "";
    if (!base || (stamped && looksRandom(base)))
        return `Attachment${index > 0 ? ` ${index + 1}` : ""}${ext.toLowerCase()}`;
    return name;
}
