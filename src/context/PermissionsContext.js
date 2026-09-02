"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

const PermissionsContext = createContext({
  userRole: null,
  permissionKeys: [],
  routePermissions: [],
  hasPermission: () => false,
  hasAccess: () => false,
  loading: true,
});

export function PermissionsProvider({ children }) {
  const [userRole, setUserRole] = useState(null);
  const [permissionKeys, setPermissionKeys] = useState([]);
  const [routePermissions, setRoutePermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAuthorization = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setUserRole(null);
        setPermissionKeys([]);
        setRoutePermissions([]);
        return;
      }

      const [
        { data: profile, error: profileError },
        { data: roles, error: rolesError },
        { data: keys, error: permissionError },
        { data: routes, error: routeError },
      ] = await Promise.all([
        supabase.from("profiles").select("status").eq("id", user.id).maybeSingle(),
        supabase.from("user_roles").select("roles(key,name,is_active)").eq("user_id", user.id),
        supabase.rpc("get_my_permissions"),
        supabase.rpc("get_my_route_permissions"),
      ]);

      if (profileError) throw profileError;
      if (rolesError) throw rolesError;

      if (permissionError) throw permissionError;
      if (routeError) throw routeError;

      if (profile?.status && profile.status.toLowerCase() !== "active") {
        setUserRole(null);
        setPermissionKeys([]);
        setRoutePermissions([]);
        return;
      }

      const activeRoles = (roles || [])
        .map((row) => row?.roles)
        .filter((role) => role?.is_active !== false && role?.key);

      setUserRole(activeRoles[0]?.key?.toString().toLowerCase().trim() || null);

      // RPCs return rows, not raw strings. Normalize them once at the boundary.
      setPermissionKeys(
        (Array.isArray(keys) ? keys : [])
          .map((row) => typeof row === "string" ? row : row?.permission_key)
          .filter(Boolean)
      );
      setRoutePermissions(
        (Array.isArray(routes) ? routes : [])
          .map((row) => typeof row === "string" ? row : row?.route)
          .filter(Boolean)
      );
    } catch (error) {
      console.error("Error loading authorization:", error);
      // Fail closed. A permission lookup failure must never grant access.
      setPermissionKeys([]);
      setRoutePermissions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuthorization();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        loadAuthorization();
      }
    });
    return () => subscription?.unsubscribe();
  }, []);

  const permissionSet = useMemo(() => new Set(permissionKeys), [permissionKeys]);

  const hasPermission = useCallback(
    (permission) => Boolean(permission && permissionSet.has(permission)),
    [permissionSet],
  );

  const hasAccess = useCallback((path) => {
    if (!path) return false;
    return routePermissions.some(
      (route) => path === route || path.startsWith(`${route}/`),
    );
  }, [routePermissions, userRole]);

  return (
    <PermissionsContext.Provider
      value={{ userRole, permissionKeys, routePermissions, hasPermission, hasAccess, loading }}
    >
      {children}
    </PermissionsContext.Provider>
  );
}

export const usePermissions = () => useContext(PermissionsContext);
