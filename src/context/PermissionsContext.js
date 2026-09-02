"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { supabase } from "@/lib/supabase";

const PermissionsContext = createContext({
  userRole: null,
  userId: null,
  permissionKeys: [],
  routePermissions: [],
  hasPermission: () => false,
  hasAccess: () => false,
  loading: true,
});

export function PermissionsProvider({ children }) {
  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [permissionKeys, setPermissionKeys] = useState([]);
  const [routePermissions, setRoutePermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const loadingRef = useRef(false);
  const mountedRef = useRef(true);
  const userIdRef = useRef(null);

  const clearAuthorization = useCallback(() => {
    if (!mountedRef.current) return;
    userIdRef.current = null;
    setUserId(null);
    setUserRole(null);
    setPermissionKeys([]);
    setRoutePermissions([]);
  }, []);

  const loadAuthorization = useCallback(async ({ showLoading = false } = {}) => {
    // Do not run overlapping authorization loads. In particular, a browser
    // tab becoming visible can make Supabase re-confirm/refresh a session.
    // That is an auth event, not a reason to blank the application shell.
    if (loadingRef.current) return;
    loadingRef.current = true;

    if (showLoading && mountedRef.current) setLoading(true);

    try {
      // getSession() reads the browser's persisted session. It avoids an
      // unnecessary Auth network round-trip during normal UI initialization.
      // The actual authorization checks remain database/RLS/RPC backed.
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const user = sessionData?.session?.user ?? null;

      if (!user) {
        clearAuthorization();
        return;
      }

      const [
        { data: profile, error: profileError },
        { data: roles, error: rolesError },
        { data: keys, error: permissionError },
        { data: routes, error: routeError },
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("status")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("user_roles")
          .select("roles(key,name,is_active)")
          .eq("user_id", user.id),
        supabase.rpc("get_my_permissions"),
        supabase.rpc("get_my_route_permissions"),
      ]);

      if (profileError) throw profileError;
      if (rolesError) throw rolesError;
      if (permissionError) throw permissionError;
      if (routeError) throw routeError;

      if (profile?.status && profile.status.toLowerCase() !== "active") {
        clearAuthorization();
        return;
      }

      const activeRoles = (roles || [])
        .map((row) => row?.roles)
        .filter((role) => role?.is_active !== false && role?.key);

      const nextRole =
        activeRoles[0]?.key?.toString().toLowerCase().trim() || null;
      const nextPermissions = (Array.isArray(keys) ? keys : [])
        .map((row) =>
          typeof row === "string" ? row : row?.permission_key,
        )
        .filter(Boolean);
      const nextRoutes = (Array.isArray(routes) ? routes : [])
        .map((row) => (typeof row === "string" ? row : row?.route))
        .filter(Boolean);

      if (!mountedRef.current) return;

      userIdRef.current = user.id;
      setUserId(user.id);
      setUserRole(nextRole);
      setPermissionKeys(nextPermissions);
      setRoutePermissions(nextRoutes);
    } catch (error) {
      console.error("Error loading authorization:", error);
      // Fail closed. A permission lookup failure must never grant access.
      clearAuthorization();
    } finally {
      loadingRef.current = false;
      if (showLoading && mountedRef.current) setLoading(false);
    }
  }, [clearAuthorization]);

  useEffect(() => {
    mountedRef.current = true;

    // Only the initial load controls the shell's loading state. Subsequent
    // auth lifecycle events must not cause the entire dashboard to disappear.
    void loadAuthorization({ showLoading: true });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_OUT") {
          clearAuthorization();
          return;
        }

        // A token refresh / visibility change is expected Supabase behaviour.
        // Do not re-fetch permissions or set loading=true for it.
        if (event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") return;

        // USER_UPDATED can legitimately change profile/user state, so refresh
        // authorization without blanking the dashboard. The next navigation
        // or explicit sign-in mounts a fresh provider and performs the initial
        // load, so SIGNED_IN itself does not need to trigger a second fetch.
        if (event === "USER_UPDATED") {
          setTimeout(() => {
            void loadAuthorization({ showLoading: false });
          }, 0);
          return;
        }

        // SIGNED_IN may also be emitted when an existing session is
        // re-established. Only reload if this provider does not currently
        // represent that user.
        if (event === "SIGNED_IN" && session?.user?.id) {
          setTimeout(() => {
            if (session.user.id !== userIdRef.current) {
              void loadAuthorization({ showLoading: false });
            }
          }, 0);
        }
      },
    );

    return () => {
      mountedRef.current = false;
      subscription?.unsubscribe();
    };
  }, [clearAuthorization, loadAuthorization]);

  const permissionSet = useMemo(
    () => new Set(permissionKeys),
    [permissionKeys],
  );

  const hasPermission = useCallback(
    (permission) => Boolean(permission && permissionSet.has(permission)),
    [permissionSet],
  );

  const hasAccess = useCallback(
    (path) => {
      if (!path) return false;
      return routePermissions.some(
        (route) => path === route || path.startsWith(`${route}/`),
      );
    },
    [routePermissions],
  );

  return (
    <PermissionsContext.Provider
      value={{
        userRole,
        userId,
        permissionKeys,
        routePermissions,
        hasPermission,
        hasAccess,
        loading,
      }}
    >
      {children}
    </PermissionsContext.Provider>
  );
}

export const usePermissions = () => useContext(PermissionsContext);
