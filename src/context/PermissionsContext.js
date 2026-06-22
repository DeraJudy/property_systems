"use client"

import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

// 1. Create the empty container (the context)
const PermissionsContext = createContext(null);

export function PermissionsProvider({ children }) {
  const [userRole, setUserRole] = useState(null);
  const [matrix, setMatrix] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAuthAndPermissions() {
      try {
        // A. Get the logged-in user from Supabase Auth
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
  // Fetch from your profiles database table instead of metadata
  const { data: profile } = await supabase
    .from("profiles") 
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role) {
    setUserRole(profile.role); // e.g., "admin"
  }
}

        // B. Download the exact matrix you saved from your Permissions Page
        const { data } = await supabase
          .from("system_permissions")
          .select("matrix")
          .eq("id", 1)
          .maybeSingle();

        if (data?.matrix) {
          setMatrix(data.matrix);
        }
      } catch (err) {
        console.error("Error loading permissions:", err);
      } finally {
        setLoading(false);
      }
    }

    loadAuthAndPermissions();
  }, []);

  // C. This is the golden function. It checks if a role is allowed on a specific path.
  // Inside PermissionsContext.js
const hasAccess = (path) => {
  // .toLowerCase() removes case sensitivity issues (e.g., "Admin" vs "admin")
  if (userRole?.toLowerCase() === "admin") return true; 
  
  const allowedPaths = matrix[userRole] || [];
  return allowedPaths.includes(path);
};

  // 2. Share these variables and functions with the rest of your app
  return (
    <PermissionsContext.Provider value={{ userRole, matrix, hasAccess, loading }}>
      {children}
    </PermissionsContext.Provider>
  );
}

// 3. Create a quick shortcut hook so other files can use this easily
export const usePermissions = () => useContext(PermissionsContext);