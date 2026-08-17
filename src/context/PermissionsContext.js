// "use client"

// import React, { createContext, useContext, useState, useEffect } from "react";
// import { supabase } from "@/lib/supabase";

// // 1. Create the empty container (the context)
// const PermissionsContext = createContext(null);

// export function PermissionsProvider({ children }) {
//   const [userRole, setUserRole] = useState(null);
//   const [matrix, setMatrix] = useState({});
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     async function loadAuthAndPermissions() {
//       try {
//         // A. Get the logged-in user from Supabase Auth
//         const { data: { user } } = await supabase.auth.getUser();
        
//         if (user) {
//   // Fetch from your profiles database table instead of metadata
//   const { data: profile } = await supabase
//     .from("profiles") 
//     .select("role")
//     .eq("id", user.id)
//     .single();

//   if (profile?.role) {
//     setUserRole(profile.role); // e.g., "admin"
//   }
// }

//         // B. Download the exact matrix you saved from your Permissions Page
//         const { data } = await supabase
//           .from("system_permissions")
//           .select("matrix")
//           .eq("id", 1)
//           .maybeSingle();

//         if (data?.matrix) {
//           setMatrix(data.matrix);
//         }
//       } catch (err) {
//         console.error("Error loading permissions:", err);
//       } finally {
//         setLoading(false);
//       }
//     }

//     loadAuthAndPermissions();
//   }, []);

//   // C. This is the golden function. It checks if a role is allowed on a specific path.
//   // Inside PermissionsContext.js
// const hasAccess = (path) => {
//   // .toLowerCase() removes case sensitivity issues (e.g., "Admin" vs "admin")
//   if (userRole?.toLowerCase() === "admin") return true; 
  
//   const allowedPaths = matrix[userRole] || [];
//   return allowedPaths.includes(path);
// };

//   // 2. Share these variables and functions with the rest of your app
//   return (
//     <PermissionsContext.Provider value={{ userRole, matrix, hasAccess, loading }}>
//       {children}
//     </PermissionsContext.Provider>
//   );
// }

// // 3. Create a quick shortcut hook so other files can use this easily
// export const usePermissions = () => useContext(PermissionsContext);


















"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

const PermissionsContext = createContext({
  userRole: null,
  matrix: {},
  hasAccess: () => false,
  loading: true,
});

export function PermissionsProvider({ children }) {
  const [userRole, setUserRole] = useState(null);
  const [matrix, setMatrix] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  async function loadAuthAndPermissions(isInitialLoad = false) {
    try {
      // Only show global loading state on initial app mount
      if (isInitialLoad) {
        setLoading(true);
      }

      // A. Fetch current logged-in user
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // Fetch user role from profiles table
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (profile?.role) {
          setUserRole(profile.role.toString().toLowerCase().trim());
        }
      } else {
        setUserRole(null);
      }

      // B. Load permissions matrix from DB
      const { data } = await supabase
        .from("system_permissions")
        .select("matrix")
        .eq("id", 1)
        .maybeSingle();

      if (data?.matrix && typeof data.matrix === "object") {
        setMatrix(data.matrix);
      } else {
        setMatrix({});
      }
    } catch (err) {
      console.error("Error loading permissions:", err);
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
    }
  }

  // Initial Load
  loadAuthAndPermissions(true);

  // Listen for explicit auth changes (Ignore focus/token refresh events)
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
      loadAuthAndPermissions(false);
    }
  });

  return () => {
    subscription?.unsubscribe();
  };
}, []);

  // C. Guarded access control function
  const hasAccess = (path) => {
    if (!path) return false;

    // Standardize role name for comparison
    const normalizedRole = userRole
      ? userRole.toString().toLowerCase().trim()
      : "";

    // 1. Admin roles bypass all restrictions
    if (normalizedRole === "admin" || normalizedRole === "cys_admin") {
      return true;
    }

    // 2. Dashboard is always accessible to logged-in users
    if (path === "/dashboard") return true;

    // 3. Extract path array safely from matrix
    const rawPaths = matrix?.[normalizedRole];

    // Guarantee that allowedPaths is ALWAYS a valid Array
    const allowedPaths = Array.isArray(rawPaths) ? rawPaths : [];

    // 4. Perform match check against exact route or base route
    return allowedPaths.some(
      (allowed) => path === allowed || path.startsWith(`${allowed}/`)
    );
  };

  return (
    <PermissionsContext.Provider
      value={{ userRole, matrix, hasAccess, loading }}
    >
      {children}
    </PermissionsContext.Provider>
  );
}

export const usePermissions = () => {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error("usePermissions must be used within a PermissionsProvider");
  }
  return context;
};