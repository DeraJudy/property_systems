// Private file storage.
//
// Files used to sit in public storage, and many records still hold a public link to
// them (".../storage/v1/object/public/<bucket>/<path>"). Storage is now private, so
// those links only work once they are signed: a short-lived link that Supabase gives
// to a signed-in user who is allowed to read the file.
//
// installStorageLinks() swaps every public storage link the page uses for a signed one,
// just before the browser loads it: <img>, <video>, <iframe> and <a> links, fetch()
// (pdf.js previews, downloads) and window.open(). Records keep their stored links, so
// nothing in the database has to change. signedStorageUrl() does the same for one link.
//
// If a link cannot be signed (signed out, or no permission) the original link is used,
// which then fails exactly as it would have without this code.
import { supabase } from "@/lib/superbase/client";
const getSupabaseClient = () => supabase;
const MARK = "/storage/v1/object/public/";
const TTL_SECONDS = 6 * 60 * 60;
const RENEW_BEFORE_MS = 5 * 60 * 1000;
// Buckets that stay public (staff profile pictures).
const STAYS_PUBLIC = new Set(["avatars"]);
const URL_ATTRIBUTES = ["src", "href", "poster", "data"];
let supabaseOrigin = null;
function storageOrigin() {
    if (supabaseOrigin === null) {
        try {
            supabaseOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").origin;
        }
        catch {
            supabaseOrigin = "";
        }
    }
    return supabaseOrigin;
}
/** The bucket and path of a public storage link of this project, or null for any other link. */
export function parseStorageUrl(raw) {
    if (raw == null)
        return null;
    const text = String(raw);
    if (!text.includes(MARK))
        return null;
    let url;
    try {
        url = new URL(text, typeof window === "undefined" ? undefined : window.location.href);
    }
    catch {
        return null;
    }
    const origin = storageOrigin();
    if (origin && url.origin !== origin)
        return null;
    const at = url.pathname.indexOf(MARK);
    if (at < 0)
        return null;
    const rest = url.pathname.slice(at + MARK.length);
    const slash = rest.indexOf("/");
    if (slash <= 0)
        return null;
    let bucket;
    let path;
    try {
        bucket = decodeURIComponent(rest.slice(0, slash));
        path = rest.slice(slash + 1).split("/").map(decodeURIComponent).join("/");
    }
    catch {
        return null;
    }
    if (!path || STAYS_PUBLIC.has(bucket))
        return null;
    const download = url.searchParams.has("download") ? (url.searchParams.get("download") ?? "") : null;
    return { bucket, path, download, key: `${bucket}\u0000${path}\u0000${download ?? ""}` };
}
const signed = new Map();
const inflight = new Map();
let queue = new Map();
let flushTimer = null;
function cachedUrl(target) {
    const hit = signed.get(target.key);
    return hit && hit.expires - RENEW_BEFORE_MS > Date.now() ? hit.url : null;
}
function flush() {
    flushTimer = null;
    const batches = queue;
    queue = new Map();
    for (const [bucket, items] of batches) {
        const paths = [...new Set(items.map((item) => item.target.path))];
        getSupabaseClient()
            .storage.from(bucket)
            .createSignedUrls(paths, TTL_SECONDS)
            .then(({ data }) => {
            const byPath = new Map((data ?? []).map((row) => [row.path, row.signedUrl || null]));
            for (const item of items)
                item.resolve(byPath.get(item.target.path) ?? null);
        }, () => items.forEach((item) => item.resolve(null)));
    }
}
function sign(target) {
    const hit = cachedUrl(target);
    if (hit)
        return Promise.resolve(hit);
    const running = inflight.get(target.key);
    if (running)
        return running;
    const promise = new Promise((resolve) => {
        try {
            if (target.download !== null) {
                getSupabaseClient()
                    .storage.from(target.bucket)
                    .createSignedUrl(target.path, TTL_SECONDS, { download: target.download || true })
                    .then(({ data }) => resolve(data?.signedUrl ?? null), () => resolve(null));
                return;
            }
            const items = queue.get(target.bucket) ?? [];
            items.push({ target, resolve });
            queue.set(target.bucket, items);
            // Links that appear together (a list of files) are signed in one request per bucket.
            if (!flushTimer)
                flushTimer = setTimeout(flush, 0);
        }
        catch {
            resolve(null);
        }
    }).then((url) => {
        inflight.delete(target.key);
        if (url)
            signed.set(target.key, { url, expires: Date.now() + TTL_SECONDS * 1000 });
        return url;
    });
    inflight.set(target.key, promise);
    return promise;
}
/** A link the browser can open: signed if it is a public storage link, otherwise unchanged. */
export async function signedStorageUrl(raw) {
    const target = parseStorageUrl(raw);
    if (!target)
        return raw;
    return (await sign(target)) ?? raw;
}
// The public link each element was given, so a later click can sign it again once the
// signed link has expired, and so a slow answer never overwrites a newer link.
const wanted = new WeakMap();
function applyLink(element, attribute, raw, write) {
    const target = parseStorageUrl(raw);
    const links = wanted.get(element);
    if (!target) {
        links?.delete(attribute);
        write(raw);
        return;
    }
    if (links)
        links.set(attribute, raw);
    else
        wanted.set(element, new Map([[attribute, raw]]));
    const hit = cachedUrl(target);
    if (hit) {
        write(hit);
        return;
    }
    // A link stays clickable meanwhile (the click handler signs it); media waits, so the
    // browser does not request a link that would fail.
    if (attribute === "href")
        write(raw);
    void sign(target).then((url) => {
        if (wanted.get(element)?.get(attribute) === raw)
            write(url ?? raw);
    });
}
function patchProperty(proto, property, attribute) {
    if (!proto)
        return;
    const descriptor = Object.getOwnPropertyDescriptor(proto, property);
    const set = descriptor?.set;
    if (!descriptor || !set)
        return;
    Object.defineProperty(proto, property, {
        ...descriptor,
        set(value) {
            const text = value == null ? "" : String(value);
            if (text.includes(MARK)) {
                try {
                    applyLink(this, attribute, text, (next) => set.call(this, next));
                    return;
                }
                catch { }
            }
            set.call(this, value);
        },
    });
}
function openSigned(raw, target, name, features, nativeOpen) {
    const hit = cachedUrl(target);
    if (hit)
        return nativeOpen(hit, name, features);
    if (name === "_self" || name === "_top" || name === "_parent") {
        void sign(target).then((url) => window.location.assign(url ?? raw));
        return null;
    }
    // Open the tab now (browsers block tabs opened later), then point it at the signed link.
    const noOpener = /noopener|noreferrer/i.test(features ?? "");
    const cleaned = noOpener ? (features ?? "").replace(/,?\s*(noopener|noreferrer)\s*/gi, "") : features;
    const tab = nativeOpen("about:blank", name ?? "_blank", cleaned);
    void sign(target).then((url) => {
        if (!tab)
            return;
        try {
            if (noOpener)
                tab.opener = null;
            tab.location.href = url ?? raw;
        }
        catch { }
    });
    return noOpener ? null : tab;
}
let installed = false;
export function installStorageLinks() {
    if (installed || typeof window === "undefined")
        return;
    installed = true;
    try {
        const nativeSetAttribute = Element.prototype.setAttribute;
        Element.prototype.setAttribute = function (name, value) {
            const lower = String(name).toLowerCase();
            if (URL_ATTRIBUTES.includes(lower) && value != null && String(value).includes(MARK)) {
                try {
                    applyLink(this, lower, String(value), (next) => nativeSetAttribute.call(this, name, next));
                    return;
                }
                catch { }
            }
            nativeSetAttribute.call(this, name, value);
        };
        patchProperty(window.HTMLImageElement?.prototype, "src", "src");
        patchProperty(window.HTMLMediaElement?.prototype, "src", "src");
        patchProperty(window.HTMLSourceElement?.prototype, "src", "src");
        patchProperty(window.HTMLIFrameElement?.prototype, "src", "src");
        patchProperty(window.HTMLEmbedElement?.prototype, "src", "src");
        patchProperty(window.HTMLVideoElement?.prototype, "poster", "poster");
        patchProperty(window.HTMLObjectElement?.prototype, "data", "data");
        patchProperty(window.HTMLAnchorElement?.prototype, "href", "href");
        const nativeFetch = window.fetch.bind(window);
        window.fetch = async (input, init) => {
            try {
                const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input instanceof Request ? input.url : "";
                const target = raw ? parseStorageUrl(raw) : null;
                if (target) {
                    const url = await sign(target);
                    if (url)
                        input = input instanceof Request ? new Request(url, input) : url;
                }
            }
            catch { }
            return nativeFetch(input, init);
        };
        const nativeOpen = window.open.bind(window);
        window.open = (url, name, features) => {
            const raw = url == null ? "" : String(url);
            const target = raw ? parseStorageUrl(raw) : null;
            if (!target)
                return nativeOpen(url, name, features);
            return openSigned(raw, target, name, features, nativeOpen);
        };
        // A link clicked before it was signed, or after its signed link expired.
        document.addEventListener("click", (event) => {
            if (event.defaultPrevented || event.button !== 0)
                return;
            const anchor = event.target?.closest?.("a[href]");
            if (!anchor)
                return;
            const raw = wanted.get(anchor)?.get("href") ?? anchor.getAttribute("href") ?? "";
            const target = parseStorageUrl(raw);
            if (!target)
                return;
            const fresh = cachedUrl(target);
            if (fresh) {
                if (anchor.getAttribute("href") !== fresh)
                    nativeSetAttribute.call(anchor, "href", fresh);
                return;
            }
            event.preventDefault();
            const newTab = anchor.target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey;
            openSigned(raw, target, newTab ? "_blank" : "_self", newTab ? "noopener" : undefined, nativeOpen);
        }, true);
        // Links in HTML that was not built through setAttribute (for example innerHTML).
        const selector = URL_ATTRIBUTES.map((attribute) => `[${attribute}*="${MARK}"]`).join(",");
        const fix = (element) => {
            for (const attribute of URL_ATTRIBUTES) {
                const value = element.getAttribute(attribute);
                if (value && value.includes(MARK))
                    element.setAttribute(attribute, value);
            }
        };
        const scan = (root) => {
            if (root.matches(selector))
                fix(root);
            root.querySelectorAll(selector).forEach(fix);
        };
        scan(document.documentElement);
        new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1)
                        scan(node);
                });
            }
        }).observe(document.documentElement, { childList: true, subtree: true });
    }
    catch (error) {
        console.error("Private file links could not be set up:", error);
    }
}
