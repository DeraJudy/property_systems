
// import { createServerClient } from "@supabase/ssr";
// import { NextResponse } from "next/server";

// export async function middleware(request) {
//   let response = NextResponse.next({
//     request: { headers: request.headers },
//   });

//   const supabase = createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
//     {
//       cookies: {
//         getAll() { return request.cookies.getAll(); },
//         setAll(cookiesToSet) {
//           cookiesToSet.forEach(({ name, value, options }) => {
//             response.cookies.set(name, value, options);
//           });
//         },
//       },
//     }
//   );

//   const { data: { user } } = await supabase.auth.getUser();
//   const url = new URL(request.url);
//   const path = url.pathname;

//   // 1. Protected paths list
//   const protectedPaths = [
//     "/dashboard", "/users", "/properties", "/service-users", 
//     "/hrList", "/repository", "/pre-migration", "/core-documents", 
//     "/permissions", "/links", "/ceoTab", "/compliance-audit", "/service-desk"
//   ];

//   function isProtectedRoute(currentPath) {
//     return protectedPaths.some(p => currentPath === p || currentPath.startsWith(`${p}/`));
//   }

//   function getBaseRoute(currentPath) {
//     return protectedPaths.find(p => currentPath === p || currentPath.startsWith(`${p}/`)) || null;
//   }

//   const isProtected = isProtectedRoute(path);

//   // --- AUTHENTICATION GUARD ---
//   if (!user && isProtected) {
//     const loginUrl = new URL("/login", request.url);
//     loginUrl.searchParams.set("redirect", path);
//     return NextResponse.redirect(loginUrl);
//   }

//   if (user && path === "/login") {
//     return NextResponse.redirect(new URL("/dashboard", request.url));
//   }

//   // --- AUTHORIZATION MATRIX GUARD ---
//   if (user && isProtected) {
//     let userRole = "support_worker"; // Safety default

//     try {
//       // 2. NEW: Look up the role dynamically from your public.profiles table
//       const { data: profile } = await supabase
//         .from("profiles")
//         .select("role")
//         .eq("id", user.id)
//         .maybeSingle();

//       if (profile?.role) {
//         userRole = profile.role; // This will now correctly evaluate to "admin"
//       }
//     } catch (dbError) {
//       console.error("Middleware profile lookup failed:", dbError);
//     }

//     // B. Let admins bypass all matrix checks entirely
//     if (userRole.toLowerCase() !== "admin") {
//       try {
//         // C. Fetch your saved JSON matrix from Supabase
//         const { data } = await supabase
//           .from("system_permissions")
//           .select("matrix")
//           .eq("id", 1)
//           .maybeSingle();

//         const matrix = data?.matrix || {};
//         const allowedPaths = matrix[userRole] || [];
//         const baseRoute = getBaseRoute(path);

//         // D. Block access if path is missing from their matrix permissions array
//         if (!baseRoute || !allowedPaths.includes(baseRoute)) {
//           console.warn(`Middleware Blocked: ${userRole} attempted to access unauthorized path: ${path}`);
//           return NextResponse.redirect(new URL("/dashboard", request.url));
//         }
//       } catch (error) {
//         console.error("Middleware matrix evaluation failed:", error);
//         return NextResponse.redirect(new URL("/dashboard", request.url));
//       }
//     }
//   }

//   return response;
// }

// export const config = {
//   matcher: ["/((?!_next/static|_next/image|favicon.ico|public|api/auth).*)"],
// };






// import { createServerClient } from "@supabase/ssr";
// import { NextResponse } from "next/server";

// export async function middleware(request) {
//   let response = NextResponse.next({
//     request: { headers: request.headers },
//   });

//   const supabase = createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
//     {
//       cookies: {
//         getAll() {
//           return request.cookies.getAll();
//         },
//         setAll(cookiesToSet) {
//           cookiesToSet.forEach(({ name, value, options }) => {
//             response.cookies.set(name, value, options);
//           });
//         },
//       },
//     }
//   );

//   const {
//     data: { user },
//   } = await supabase.auth.getUser();
//   const url = new URL(request.url);
//   const path = url.pathname;

//   // 1. Protected paths list
//   const protectedPaths = [
//     "/dashboard",
//     "/users",
//     "/properties",
//     "/service-users",
//     "/hrList",
//     "/repository",
//     "/pre-migration",
//     "/core-documents",
//     "/permissions",
//     "/links",
//     "/ceoTab",
//     "/compliance-audit", "/yp-central",
//     "/service-desk", "/quality-assurance", "/serious-incidents", "/risk-assessment"
//   ];

//   function isProtectedRoute(currentPath) {
//     return protectedPaths.some(
//       (p) => currentPath === p || currentPath.startsWith(`${p}/`)
//     );
//   }

//   function getBaseRoute(currentPath) {
//     return (
//       protectedPaths.find(
//         (p) => currentPath === p || currentPath.startsWith(`${p}/`)
//       ) || null
//     );
//   }

//   const isProtected = isProtectedRoute(path);

//   // --- AUTHENTICATION GUARD ---
//   if (!user && isProtected) {
//     const loginUrl = new URL("/login", request.url);
//     loginUrl.searchParams.set("redirect", path);
//     return NextResponse.redirect(loginUrl);
//   }

//   // --- DEACTIVATION & ROLE CHECK GUARD ---
//   if (user) {
//     let userRole = "support_worker"; // Safety default
//     let userStatus = "active";

//     try {
//       // Fetch both role and status from profiles table
//       const { data: profile } = await supabase
//         .from("profiles")
//         .select("role, status")
//         .eq("id", user.id)
//         .maybeSingle();

//       if (profile) {
//         if (profile.role) userRole = profile.role;
//         if (profile.status) userStatus = profile.status;
//       }
//     } catch (dbError) {
//       console.error("Middleware profile lookup failed:", dbError);
//     }

//     // Block deactivated or non-active accounts immediately
//     if (userStatus !== "active") {
//       await supabase.auth.signOut();
//       const loginUrl = new URL("/login", request.url);
//       loginUrl.searchParams.set("error", "account_deactivated");
      
//       const deactResponse = NextResponse.redirect(loginUrl);
//       // Clear cookies on redirect
//       request.cookies.getAll().forEach((cookie) => {
//         deactResponse.cookies.delete(cookie.name);
//       });
//       return deactResponse;
//     }

//     if (path === "/login") {
//       return NextResponse.redirect(new URL("/dashboard", request.url));
//     }

//     // --- AUTHORIZATION MATRIX GUARD ---
//     if (isProtected) {
//       // Let admins bypass all matrix checks entirely
//       if (userRole.toLowerCase() !== "admin") {
//         try {
//           // Fetch saved JSON matrix from Supabase
//           const { data } = await supabase
//             .from("system_permissions")
//             .select("matrix")
//             .eq("id", 1)
//             .maybeSingle();

//           const matrix = data?.matrix || {};
//           const allowedPaths = matrix[userRole] || [];
//           const baseRoute = getBaseRoute(path);

//           // Block access if path is missing from matrix permissions array
//           if (!baseRoute || !allowedPaths.includes(baseRoute)) {
//             console.warn(
//               `Middleware Blocked: ${userRole} attempted to access unauthorized path: ${path}`
//             );
//             return NextResponse.redirect(new URL("/dashboard", request.url));
//           }
//         } catch (error) {
//           console.error("Middleware matrix evaluation failed:", error);
//           return NextResponse.redirect(new URL("/dashboard", request.url));
//         }
//       }
//     }
//   }

//   return response;
// }

// export const config = {
//   matcher: ["/((?!_next/static|_next/image|favicon.ico|public|api/auth).*)"],
// };











// src/middleware.js

import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function middleware(request) {
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const url = new URL(request.url);
  const path = url.pathname;

  // Protected paths list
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
  ];

  function isProtectedRoute(currentPath) {
    return protectedPaths.some(
      (p) => currentPath === p || currentPath.startsWith(`${p}/`)
    );
  }

  function getBaseRoute(currentPath) {
    return (
      protectedPaths.find(
        (p) => currentPath === p || currentPath.startsWith(`${p}/`)
      ) || null
    );
  }

  const isProtected = isProtectedRoute(path);

  // --- AUTHENTICATION GUARD ---
  if (!user && isProtected) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", path);
    return NextResponse.redirect(loginUrl);
  }

  // --- DEACTIVATION & ROLE CHECK GUARD ---
  if (user) {
    let userRole = "support_worker"; // Safety default
    let userStatus = "active";

    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, status")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        if (profile.role) userRole = profile.role.toLowerCase().trim();
        if (profile.status) userStatus = profile.status.toLowerCase().trim();
      }
    } catch (dbError) {
      console.error("Middleware profile lookup failed:", dbError);
    }

    // Block deactivated or non-active accounts immediately
    if (userStatus !== "active") {
      await supabase.auth.signOut();
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "account_deactivated");

      const deactResponse = NextResponse.redirect(loginUrl);
      request.cookies.getAll().forEach((cookie) => {
        deactResponse.cookies.delete(cookie.name);
      });
      return deactResponse;
    }

    if (path === "/login") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // --- AUTHORIZATION MATRIX GUARD ---
    if (isProtected) {
      // Allow full bypass for admin and cys_admin roles
      if (userRole !== "admin" && userRole !== "cys_admin") {
        try {
          const { data } = await supabase
            .from("system_permissions")
            .select("matrix")
            .eq("id", 1)
            .maybeSingle();

          const matrix = data?.matrix || {};
          
          // Guarantee allowedPaths is an Array regardless of matrix structure
          const rawPermissions = matrix[userRole];
          const allowedPaths = Array.isArray(rawPermissions) ? rawPermissions : [];
          
          const baseRoute = getBaseRoute(path);

          // Always permit landing on dashboard to prevent infinite redirect loops
          if (baseRoute !== "/dashboard") {
            if (!baseRoute || !allowedPaths.includes(baseRoute)) {
              console.warn(
                `Middleware Blocked: ${userRole} attempted to access unauthorized path: ${path}`
              );
              return NextResponse.redirect(new URL("/dashboard", request.url));
            }
          }
        } catch (error) {
          console.error("Middleware matrix evaluation failed:", error);
          return NextResponse.redirect(new URL("/dashboard", request.url));
        }
      }
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public|api/auth).*)"],
};