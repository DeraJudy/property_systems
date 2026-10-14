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
import AuditorReadOnlyGuard from "@/components/AuditorReadOnlyGuard";

const PermissionsContext = createContext({
  userRole: null,
  userId: null,
  permissionKeys: [],
  routePermissions: [],
  navigationPages: [],
  hasPermission: () => false,
  hasAccess: () => false,
  loading: true,
});

export function PermissionsProvider({ children }) {
  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [permissionKeys, setPermissionKeys] = useState([]);
  const [routePermissions, setRoutePermissions] = useState([]);
  const [navigationPages, setNavigationPages] = useState([]);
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
    setNavigationPages([]);
  }, []);

  const loadAuthorization = useCallback(async ({ showLoading = false } = {}) => {
    if (loadingRef.current) return;
    loadingRef.current = true;

    if (showLoading && mountedRef.current) setLoading(true);

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const user = sessionData?.session?.user ?? null;

      if (!user) {
        clearAuthorization();
        return;
      }

      const [
        { data: accountRows, error: accountError },
        { data: roles, error: rolesError },
        { data: keys, error: permissionError },
        { data: routes, error: routeError },
        { data: navigation, error: navigationError },
      ] = await Promise.all([
        supabase.rpc("get_my_account_details"),
        supabase.rpc("get_my_roles"),
        supabase.rpc("get_my_permissions"),
        supabase.rpc("get_my_route_permissions"),
        supabase.rpc("get_my_navigation_pages"),
      ]);

      if (accountError) throw accountError;
      if (rolesError) throw rolesError;
      if (permissionError) throw permissionError;
      if (routeError) throw routeError;
      if (navigationError) throw navigationError;

      const profile = Array.isArray(accountRows)
        ? accountRows[0] ?? null
        : accountRows ?? null;

      if (!profile) {
        throw new Error("Authenticated user account details could not be loaded");
      }

      if (profile.status && profile.status.toLowerCase() !== "active") {
        clearAuthorization();
        return;
      }

      const activeRoles = (roles || [])
        .map((row) => row?.roles ?? row)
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

      const nextNavigation = (Array.isArray(navigation) ? navigation : [])
        .filter((page) => page?.route && page?.name && page?.is_active !== false)
        .map((page) => ({
          id: page.id,
          key: page.key,
          name: page.name,
          route: page.route,
          description: page.description || null,
          category: page.category || "General",
          icon: page.icon || "LayoutDashboard",
          is_system: page.is_system === true,
          is_active: page.is_active !== false,
          sort_order: Number(page.sort_order ?? 0),
        }));

      if (!mountedRef.current) return;

      userIdRef.current = user.id;
      setUserId(user.id);
      setUserRole(nextRole);
      setPermissionKeys(nextPermissions);
      setRoutePermissions(nextRoutes);
      setNavigationPages(nextNavigation);
    } catch (error) {
      console.error("Error loading authorization:", error);
      clearAuthorization();
    } finally {
      loadingRef.current = false;
      if (showLoading && mountedRef.current) setLoading(false);
    }
  }, [clearAuthorization]);

  useEffect(() => {
    mountedRef.current = true;
    void loadAuthorization({ showLoading: true });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        clearAuthorization();
        return;
      }

      if (event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") return;

      if (event === "USER_UPDATED") {
        setTimeout(() => {
          void loadAuthorization({ showLoading: false });
        }, 0);
        return;
      }

      if (event === "SIGNED_IN" && session?.user?.id) {
        setTimeout(() => {
          if (session.user.id !== userIdRef.current) {
            void loadAuthorization({ showLoading: false });
          }
        }, 0);
      }
    });

    return () => {
      mountedRef.current = false;
      subscription?.unsubscribe();
    };
  }, [clearAuthorization, loadAuthorization]);

  // Refresh permissions when users return to the app. Role access may have
  // changed while their existing session remained active.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") {
        void loadAuthorization({ showLoading: false });
      }
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [loadAuthorization]);

  const permissionSet = useMemo(
    () => new Set(permissionKeys),
    [permissionKeys],
  );

  // Read-only status is derived entirely from the permission matrix. No role
  // name is special-cased here: the Permissions module is the source of truth.
  const MUTATION_ACTIONS = new Set([
    "create", "edit", "update", "delete", "manage", "assign", "approve", "send"
  ]);
  const isReadOnlyUser = useMemo(
    () => !permissionKeys.some((key) => MUTATION_ACTIONS.has(String(key).split(".").pop())),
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
        navigationPages,
        hasPermission,
        hasAccess,
        isReadOnlyUser,
        // Backwards-compatible alias while components are migrated. This is
        // permission-derived, not role-derived.
        isReadOnlyAuditor: isReadOnlyUser,
        loading,
      }}
    >
      <AuditorReadOnlyGuard />
      {children}
    </PermissionsContext.Provider>
  );
}

export const usePermissions = () => useContext(PermissionsContext);
