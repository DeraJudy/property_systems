import { createHmac, timingSafeEqual } from "node:crypto";
// Same as the new Regwell's app/lib/fileLinks.ts: keep the two alike.
// Shareable file links on Regwell's own address: <origin>/files/<pass>/<file name>.
//
// Storage is private and people outside Regwell (a PA, an auditor) don't sign in, so a
// link carries a pass: the file's bucket and path plus an expiry, signed with a key only
// the server knows, so it can't be guessed or changed. When the link is opened, src/proxy.js
// checks the pass and shows the file from storage, so the address bar stays on Regwell.
export const FILE_LINK_DAYS = 7;
function secret() {
    const key = process.env.FILE_LINK_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!key)
        throw new Error("File links need SUPABASE_SERVICE_ROLE_KEY on the server.");
    // A key of its own, derived so the service key itself is never used to sign.
    return createHmac("sha256", key).update("regwell-file-links-v1").digest();
}
function sign(payload) {
    return createHmac("sha256", secret()).update(payload).digest("base64url");
}
/** A link to a stored file that works for `days` days, for anyone who has it. */
export function makeFileLink(origin, bucket, path, name, days = FILE_LINK_DAYS) {
    const pass = { b: bucket, p: path, e: Math.floor(Date.now() / 1000) + days * 24 * 60 * 60 };
    const payload = Buffer.from(JSON.stringify(pass)).toString("base64url");
    const safeName = encodeURIComponent(name.replace(/[\\/]/g, "_") || "file");
    return `${origin.replace(/\/$/, "")}/files/${payload}.${sign(payload)}/${safeName}`;
}
/** The file a pass opens, or why it doesn't. */
export function readFilePass(token) {
    const dot = token.lastIndexOf(".");
    if (dot <= 0)
        return null;
    const payload = token.slice(0, dot);
    const given = Buffer.from(token.slice(dot + 1));
    const expected = Buffer.from(sign(payload));
    if (given.length !== expected.length || !timingSafeEqual(given, expected))
        return null;
    try {
        const pass = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
        if (typeof pass.b !== "string" || typeof pass.p !== "string" || typeof pass.e !== "number")
            return null;
        if (pass.e < Date.now() / 1000)
            return "expired";
        return { bucket: pass.b, path: pass.p };
    }
    catch {
        return null;
    }
}
/** Where a stored link points: { bucket, path }, or null for links that aren't storage links. */
export function storageLocation(raw) {
    const match = raw.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^?#]+)/);
    if (!match)
        return null;
    const slash = match[1].indexOf("/");
    if (slash <= 0)
        return null;
    try {
        return {
            bucket: decodeURIComponent(match[1].slice(0, slash)),
            path: match[1].slice(slash + 1).split("/").map(decodeURIComponent).join("/"),
        };
    }
    catch {
        return null;
    }
}
