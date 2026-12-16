import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { readFilePass } from "@/lib/fileLinks";

const protectedPaths = [
  // Dashboard routes (including nested pages).
  "/dashboard",
  "/users",
  "/properties",
  "/addProperties",
  "/service-users",
  "/addServiceUser",
  "/addSupportLogs",
  "/hrList",
  "/repository",
  "/pre-migration",
  "/core-documents",
  "/permissions",
  "/links",
  "/ceoTab",
  "/compliance-audit",
  "/compliance",
  "/yp-central",
  "/service-desk",
  "/quality-assurance",
  "/serious-incidents",
  "/risk-assessment",
  "/audit-log",
  "/expenses",
  "/finance",
  "/reports",
  "/approvals",
  "/cases",
  "/documents",
  "/employee-inbox",
  "/features",
  "/inbox",
  "/profile",
  "/dashboardRegister",
  "/organisations",
];

function isProtectedRoute(path) {
  return protectedPaths.some(
    (route) => path === route || path.startsWith(`${route}/`),
  );
}

// Shareable file links: /files/<pass>/<file name> (made by src/lib/fileLinks.js). Opened by
// people who don't sign in (a PA, an auditor), so this runs before the sign-in check. The
// pass is checked, then the file is shown from storage through a short-lived signed
// address, rewritten so the browser's address bar stays on Regwell.
function fileMessage(status, title, text) {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Regwell</title></head>
<body style="margin:0;background:#F2EFE7;font-family:Arial,Helvetica,sans-serif;color:#151412;">
<div style="background:#151412;color:#F2EFE7;padding:22px 32px;font-family:Georgia,serif;font-size:24px;">Regwell</div>
<div style="max-width:560px;margin:48px auto;padding:0 24px;">
<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:28px;margin:0 0 12px;">${title}</h1>
<p style="font-size:16px;line-height:1.6;color:#5F5A52;margin:0;">${text}</p></div></body></html>`;
  return new NextResponse(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

async function serveFileLink(request) {
  const token = request.nextUrl.pathname.split("/")[2] ?? "";
  const pass = token ? readFilePass(token) : null;
  if (pass === "expired") {
    return fileMessage(410, "This link has expired", "File links work for 7 days. Please ask the person who sent it for a new link.");
  }
  if (!pass) return fileMessage(404, "Link not found", "This file link isn't valid. Please check it was copied in full.");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return fileMessage(500, "File unavailable", "Regwell couldn't open this file just now. Please try again later.");
  const admin = createSupabaseAdmin(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data } = await admin.storage.from(pass.bucket).createSignedUrl(pass.path, 60);
  if (!data?.signedUrl) return fileMessage(404, "File not found", "This file is no longer available. It may have been removed.");
  return NextResponse.rewrite(new URL(data.signedUrl));
}

export async function proxy(request) {
  if (request.nextUrl.pathname.startsWith("/files/")) return serveFileLink(request);

  // Keep the request and response cookies in sync. Supabase SSR can refresh
  // an access token while processing this request; the refreshed cookies must
  // be available to both the remainder of this request and the browser.
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const path = new URL(request.url).pathname;
  const isProtected = isProtectedRoute(path);

  // getClaims() is the recommended server-side identity check for current
  // Supabase projects. Its `data` can legitimately be null when there is no
  // valid session, so do NOT destructure data.claims directly.
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError) {
    console.error("Supabase auth claim lookup failed:", claimsError);

    if (isProtected) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", path);
      const redirectResponse = NextResponse.redirect(loginUrl);
      response.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
      });
      return redirectResponse;
    }

    return response;
  }

  const userId = claimsData?.claims?.sub ?? null;

  if (!userId && isProtected) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", path);
    const redirectResponse = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
    });
    return redirectResponse;
  }

  if (!userId) return response;

  // An admin set a temporary password: the person must choose their own before
  // using anything else. The mark is cleared by /api/account/password.
  if (isProtected && claimsData?.claims?.app_metadata?.must_change_password === true) {
    const changeUrl = new URL("/reset-password", request.url);
    changeUrl.searchParams.set("required", "1");
    const redirectResponse = NextResponse.redirect(changeUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
    });
    return redirectResponse;
  }

  if (path === "/login") {
    const redirectResponse = NextResponse.redirect(
      new URL("/dashboard", request.url),
    );
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
    });
    return redirectResponse;
  }

  // Profile status is an authentication/account-state guard. Do not read
  // profiles directly here: tenant RLS intentionally protects that table.
  // The narrowly scoped get_my_account_details() RPC returns only the
  // currently authenticated user's own account record.
  if (isProtected) {
    const { data: accountRows, error: accountError } = await supabase.rpc(
      "get_my_account_details",
    );

    const profile = Array.isArray(accountRows)
      ? accountRows[0] ?? null
      : accountRows ?? null;

    if (accountError || !profile) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set(
        "error",
        accountError ? "account_unavailable" : "account_inactive",
      );

      const redirectResponse = NextResponse.redirect(loginUrl);

      // Preserve any refreshed Supabase cookies on the redirect while also
      // clearing the browser session when the account is no longer usable.
      response.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
      });
      request.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.delete(cookie.name);
      });

      return redirectResponse;
    }

    // A signed-in user's own profile is an account/self-service route, not a
    // module permission. Every active authenticated account must be able to
    // open it regardless of the role's application route grants. The account
    // status check above still applies, and the profile page/RLS still limits
    // data access to what the user is allowed to read.
    const isSelfServiceAccountRoute =
      path === "/profile" || path.startsWith("/profile/");

    if (isSelfServiceAccountRoute) {
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }

    // Route authorization is database-backed. Authorization is permission-based;
    // there is no role-name bypass here. RLS remains the final enforcement layer.
    const { data: allowedRoutes, error: routeError } = await supabase.rpc(
      "get_my_route_permissions",
    );

    if (routeError) {
      console.error("Middleware authorization lookup failed:", routeError);
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    const routePermissions = Array.isArray(allowedRoutes)
      ? allowedRoutes
      : [];

    // Mutation-route protection is permission-derived. A role with view-only
    // grants cannot reach create/edit screens, regardless of its role name.
    const { data: permissionRows, error: permissionsError } = await supabase.rpc("get_my_permissions");
    if (permissionsError) {
      console.error("Middleware permission lookup failed:", permissionsError);
      return NextResponse.redirect(new URL("/403", request.url));
    }
    const mutationActions = new Set(["create", "edit", "update", "delete", "manage", "assign", "approve", "send"]);
    const hasAnyMutationPermission = (Array.isArray(permissionRows) ? permissionRows : [])
      .map((row) => typeof row === "string" ? row : row?.permission_key)
      .filter(Boolean)
      .some((key) => mutationActions.has(String(key).split(".").pop()));
    const mutationRoute =
      path === "/addProperties" ||
      path === "/addServiceUser" ||
      path === "/addSupportLogs" ||
      /\/(add|new|create|edit|update)(?:\/|$)/i.test(path) ||
      /\/edit[A-Z0-9_-]*/i.test(path);

    if (!hasAnyMutationPermission && mutationRoute) {
      return NextResponse.redirect(new URL("/403", request.url));
    }

    // Create screens are children of their main resource route. Some older
    // databases contain permissions for /properties and /service-users but
    // not separate rows for /addProperties and /addServiceUser. Treat those
    // create routes as aliases while keeping authorization database-backed.
    const routeAliases = {
      "/addProperties": ["/addProperties", "/properties"],
      "/addServiceUser": ["/addServiceUser", "/service-users"],
      "/addSupportLogs": ["/addSupportLogs", "/support-logs"],
    };

    const requestedRoutes = routeAliases[path] ?? [path];

    const canAccess = routePermissions.some((permission) => {
      const route =
        typeof permission === "string" ? permission : permission?.route;

      return Boolean(
        route &&
          requestedRoutes.some(
            (requestedRoute) =>
              route === requestedRoute ||
              requestedRoute.startsWith(`${route}/`),
          ),
      );
    });

    if (!canAccess) {
      console.warn(
        `Middleware blocked unauthorized route: ${path} for user ${userId}`,
      );
      return NextResponse.redirect(new URL("/403", request.url));
    }
  }

  // Authenticated SSR responses should not be cached. This also prevents a
  // response generated for one authenticated state from being reused after
  // a background-tab/session refresh.
  response.headers.set("Cache-Control", "private, no-store");

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public|api/auth).*)"],
};
