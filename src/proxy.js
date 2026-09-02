import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

const protectedPaths = [
  "/dashboard",
  "/users",
  "/properties",
  "/service-users",
  "/hrList",
  "/repository",
  "/pre-migration",
  "/core-documents",
  "/permissions",
  "/links",
  "/ceoTab",
  "/compliance-audit",
  "/yp-central",
  "/service-desk",
  "/quality-assurance",
  "/serious-incidents",
  "/risk-assessment",
  "/audit-log",
  "/expenses",
  "/reports",
];

function isProtectedRoute(path) {
  return protectedPaths.some(
    (route) => path === route || path.startsWith(`${route}/`),
  );
}

export async function proxy(request) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const path = new URL(request.url).pathname;
  const isProtected = isProtectedRoute(path);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtected) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", path);
    return NextResponse.redirect(loginUrl);
  }

  if (!user) return response;

  if (path === "/login")
    return NextResponse.redirect(new URL("/dashboard", request.url));

  // Profile status is an authentication/account-state guard. Missing profile/status fails closed.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.status?.toLowerCase() !== "active") {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "error",
      profileError ? "account_unavailable" : "account_inactive",
    );
    const redirectResponse = NextResponse.redirect(loginUrl);
    request.cookies
      .getAll()
      .forEach((cookie) => redirectResponse.cookies.delete(cookie.name));
    return redirectResponse;
  }

  // Route authorization is database-backed. There is deliberately no admin/cys_admin bypass.
  // RLS remains the final enforcement layer for data mutations and reads.
  if (isProtected) {
    const { data: allowedRoutes, error: routeError } = await supabase.rpc(
      "get_my_route_permissions",
    );
    if (routeError) {
      console.error("Middleware authorization lookup failed:", routeError);
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    const routePermissions = Array.isArray(allowedRoutes) ? allowedRoutes : [];
    const canAccess = routePermissions.some((permission) => {
      const route =
        typeof permission === "string" ? permission : permission?.route;
      return Boolean(route && (path === route || path.startsWith(`${route}/`)));
    });
    if (!canAccess) {
      console.warn(
        `Middleware blocked unauthorized route: ${path} for user ${user.id}`,
      );
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public|api/auth).*)"],
};
