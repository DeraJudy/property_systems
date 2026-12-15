import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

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

export async function proxy(request) {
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
