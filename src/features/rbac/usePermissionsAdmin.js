"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const ACTIONS = [
  "view",
  "create",
  "edit",
  "delete",
  "export",
  "approve",
  "assign",
  "manage",
];
const ACTION_LABELS = {
  view: "View",
  create: "Create",
  edit: "Edit",
  delete: "Delete",
  export: "Export",
  approve: "Approve",
  assign: "Assign",
  manage: "Manage",
};
const emptyRole = { key: "", name: "", description: "", is_active: true };
const emptyPermission = {
  key: "",
  name: "",
  resource: "",
  action: "view",
  category: "General",
  route: "",
  description: "",
  is_active: true,
};
function formatKey(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function usePermissionsAdmin() {
  const [mode, setMode] = useState("access");
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [rolePermissions, setRolePermissions] = useState(new Set());
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [selectedPermissionId, setSelectedPermissionId] = useState(null);
  const [roleForm, setRoleForm] = useState(emptyRole);
  const [permissionForm, setPermissionForm] = useState(emptyPermission);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRoleEditing, setIsRoleEditing] = useState(false);
  const [isPermissionEditing, setIsPermissionEditing] = useState(false);
  const [myPermissionSet, setMyPermissionSet] = useState(new Set());
  const [pages, setPages] = useState([]);
  const [pagePermissions, setPagePermissions] = useState(new Set());
  const [selectedPageId, setSelectedPageId] = useState(null);
  const [pageForm, setPageForm] = useState({
    key: "",
    name: "",
    route: "",
    description: "",
    category: "General",
    icon: "LayoutDashboard",
    is_active: true,
  });
  const [isPageEditing, setIsPageEditing] = useState(false);

  const selectedRole = useMemo(
    () => roles.find((role) => role.id === selectedRoleId) || null,
    [roles, selectedRoleId],
  );

  const selectedPage = useMemo(
    () => pages.find((page) => page.id === selectedPageId) || null,
    [pages, selectedPageId],
  );

  const selectedPermission = useMemo(
    () =>
      permissions.find(
        (permission) => permission.id === selectedPermissionId,
      ) || null,
    [permissions, selectedPermissionId],
  );

  const groupedPermissions = useMemo(() => {
    const groups = {};
    permissions.forEach((permission) => {
      if (!groups[permission.category]) groups[permission.category] = [];
      groups[permission.category].push(permission);
    });
    return Object.entries(groups);
  }, [permissions]);

  const can = (permission) => myPermissionSet.has(permission);
  const canCreateRole = can("roles.create");
  const canEditRole = can("roles.edit");
  const canDeleteRole = can("roles.delete");
  const canCreatePermission = can("permissions.create");
  const canEditPermission = can("permissions.edit");
  const canDeletePermission = can("permissions.delete");
  const canManageRolePermissions = can("role_permissions.manage");
  const canViewPages = can("pages.view");
  const canCreatePage = can("pages.create");
  const canEditPage = can("pages.edit");
  const canDeletePage = can("pages.delete");
  const canViewPagePermissions = can("page_permissions.view");
  const canManagePagePermissions = can("page_permissions.manage");

  const loadData = async () => {
    setIsLoading(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth?.user) throw new Error("You must be signed in.");

      const { data: myPermissions, error: myPermissionError } =
        await supabase.rpc("get_my_permissions");
      if (myPermissionError) throw myPermissionError;

      // Use the freshly-fetched permission set for all decisions inside this
      // load operation. React state updates are asynchronous, so using
      // canViewPages/canViewPagePermissions here would read the permission
      // state from the previous render. That was the reason Pages & Access
      // appeared empty until the user manually clicked Refresh.
      const permissionSet = new Set(
        (Array.isArray(myPermissions) ? myPermissions : [])
          .map((row) => (typeof row === "string" ? row : row?.permission_key))
          .filter(Boolean),
      );
      setMyPermissionSet(permissionSet);
      const managementAllowed =
        permissionSet.has("roles.view") ||
        permissionSet.has("permissions.view") ||
        permissionSet.has("role_permissions.view") ||
        permissionSet.has("pages.view");
      if (!managementAllowed)
        throw new Error(
          "You do not have permission to view role or permission administration.",
        );

      const [
        { data: roleRows, error: rolesError },
        { data: permissionRows, error: permissionsError },
      ] = await Promise.all([
        supabase
          .from("roles")
          .select(
            "id,key,name,description,is_system,is_active,created_at,updated_at",
          )
          .order("name"),
        supabase
          .from("permissions")
          .select(
            "id,key,name,resource,action,category,route,description,is_system,is_active,created_at,updated_at",
          )
          .order("category")
          .order("resource")
          .order("action"),
      ]);

      if (rolesError) throw rolesError;
      if (permissionsError) throw permissionsError;

      setRoles(roleRows || []);
      setPermissions(permissionRows || []);

      const canLoadPages = permissionSet.has("pages.view");
      if (canLoadPages) {
        const { data: pageRows, error: pagesError } = await supabase
          .from("pages")
          .select(
            "id,key,name,route,description,category,icon,is_system,is_active,sort_order,created_at,updated_at",
          )
          .order("sort_order")
          .order("name");
        if (pagesError) throw pagesError;
        setPages(pageRows || []);
        const firstPage =
          selectedPageId && pageRows?.some((pg) => pg.id === selectedPageId)
            ? selectedPageId
            : pageRows?.[0]?.id;
        setSelectedPageId(firstPage || null);
      } else {
        setPages([]);
        setSelectedPageId(null);
      }

      const firstRole =
        selectedRoleId && roleRows?.some((r) => r.id === selectedRoleId)
          ? selectedRoleId
          : roleRows?.[0]?.id;
      setSelectedRoleId(firstRole || null);

      const firstPermission =
        selectedPermissionId &&
        permissionRows?.some((p) => p.id === selectedPermissionId)
          ? selectedPermissionId
          : permissionRows?.[0]?.id;
      setSelectedPermissionId(firstPermission || null);

      if (firstRole) await loadRolePermissions(firstRole);
    } catch (error) {
      console.error("RBAC load failed:", error);
      toast.error(error.message || "Unable to load roles and permissions.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadRolePermissions = async (roleId) => {
    if (!roleId) return;
    const { data, error } = await supabase
      .from("role_permissions")
      .select("permission_id")
      .eq("role_id", roleId);
    if (error) {
      console.error("Role permissions load failed:", error);
      toast.error("Unable to load role access.");
      return;
    }
    setRolePermissions(new Set((data || []).map((row) => row.permission_id)));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedRoleId) loadRolePermissions(selectedRoleId);
  }, [selectedRoleId]);

  useEffect(() => {
    if (!selectedPageId || !canViewPagePermissions) {
      setPagePermissions(new Set());
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from("page_permissions")
        .select("permission_id")
        .eq("page_id", selectedPageId);
      if (error) {
        console.error("Page permissions load failed:", error);
        toast.error("Unable to load page access.");
        return;
      }
      setPagePermissions(new Set((data || []).map((row) => row.permission_id)));
    })();
  }, [selectedPageId, canViewPagePermissions]);

  useEffect(() => {
    if (selectedRole) {
      setRoleForm({
        key: selectedRole.key || "",
        name: selectedRole.name || "",
        description: selectedRole.description || "",
        is_active: selectedRole.is_active !== false,
      });
    }
  }, [selectedRole]);

  useEffect(() => {
    if (selectedPage) {
      setPageForm({
        key: selectedPage.key || "",
        name: selectedPage.name || "",
        route: selectedPage.route || "",
        description: selectedPage.description || "",
        category: selectedPage.category || "General",
        icon: selectedPage.icon || "LayoutDashboard",
        is_active: selectedPage.is_active !== false,
      });
    }
  }, [selectedPage]);

  useEffect(() => {
    if (selectedPermission) {
      setPermissionForm({
        key: selectedPermission.key || "",
        name: selectedPermission.name || "",
        resource: selectedPermission.resource || "",
        action: selectedPermission.action || "view",
        category: selectedPermission.category || "General",
        route: selectedPermission.route || "",
        description: selectedPermission.description || "",
        is_active: selectedPermission.is_active !== false,
      });
    }
  }, [selectedPermission]);

  const isGranted = (permissionId) => rolePermissions.has(permissionId);

  const togglePermission = (permissionId) => {
    if (!selectedRole || !canManageRolePermissions) return;

    const next = new Set(rolePermissions);
    if (next.has(permissionId)) next.delete(permissionId);
    else next.add(permissionId);
    setRolePermissions(next);
  };

  const saveRoleAccess = async () => {
    if (!selectedRole || !canManageRolePermissions) return;
    setIsSaving(true);
    try {
      const existing = await supabase
        .from("role_permissions")
        .select("permission_id")
        .eq("role_id", selectedRole.id);
      if (existing.error) throw existing.error;
      const existingIds = new Set(
        (existing.data || []).map((row) => row.permission_id),
      );
      const inserts = [...rolePermissions]
        .filter((id) => !existingIds.has(id))
        .map((permission_id) => ({ role_id: selectedRole.id, permission_id }));
      const deletes = [...existingIds].filter((id) => !rolePermissions.has(id));

      if (inserts.length) {
        const { error } = await supabase
          .from("role_permissions")
          .insert(inserts);
        if (error) throw error;
      }
      if (deletes.length) {
        const { error } = await supabase
          .from("role_permissions")
          .delete()
          .eq("role_id", selectedRole.id)
          .in("permission_id", deletes);
        if (error) throw error;
      }
      toast.success(`${selectedRole.name} permissions updated.`);
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to save role permissions.");
    } finally {
      setIsSaving(false);
    }
  };

  const saveRole = async () => {
    if (selectedRole?.is_system)
      return toast.error(
        "The Super Admin system role is immutable. Manage its permissions from Role Access.",
      );
    if (selectedRole ? !canEditRole : !canCreateRole)
      return toast.error("You do not have permission to save roles.");
    const key = formatKey(roleForm.key);
    if (!key || !roleForm.name.trim())
      return toast.error("Role key and name are required.");
    setIsSaving(true);
    try {
      const payload = {
        key,
        name: roleForm.name.trim(),
        description: roleForm.description.trim() || null,
        is_active: roleForm.is_active,
      };
      let response;
      if (selectedRole) {
        response = await supabase
          .from("roles")
          .update(payload)
          .eq("id", selectedRole.id)
          .select()
          .single();
      } else {
        response = await supabase
          .from("roles")
          .insert(payload)
          .select()
          .single();
      }
      if (response.error) throw response.error;
      toast.success(selectedRole ? "Role updated." : "Role created.");
      setIsRoleEditing(false);
      await loadData();
      if (response.data?.id) setSelectedRoleId(response.data.id);
    } catch (error) {
      toast.error(error.message || "Unable to save role.");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteRole = async () => {
    if (!canDeleteRole || !selectedRole) return;
    if (selectedRole.is_system)
      return toast.error("System roles cannot be deleted.");
    if (!window.confirm(`Delete the role “${selectedRole.name}”?`)) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("roles")
        .delete()
        .eq("id", selectedRole.id);
      if (error) throw error;
      toast.success("Role deleted.");
      setSelectedRoleId(null);
      await loadData();
    } catch (error) {
      toast.error(error.message || "Unable to delete role.");
    } finally {
      setIsSaving(false);
    }
  };

  const savePermission = async () => {
    if (selectedPermission ? !canEditPermission : !canCreatePermission)
      return toast.error("You do not have permission to save permissions.");
    const resource = formatKey(permissionForm.resource);
    const action = permissionForm.action;
    const key = `${resource}.${action}`;
    if (!resource || !permissionForm.name.trim())
      return toast.error("Permission resource and name are required.");
    setIsSaving(true);
    try {
      const payload = {
        key,
        name: permissionForm.name.trim(),
        resource,
        action,
        category: permissionForm.category.trim() || "General",
        route: permissionForm.route.trim() || null,
        description: permissionForm.description.trim() || null,
        is_active: permissionForm.is_active,
      };
      let response;
      if (selectedPermission)
        response = await supabase
          .from("permissions")
          .update(payload)
          .eq("id", selectedPermission.id)
          .select()
          .single();
      else
        response = await supabase
          .from("permissions")
          .insert(payload)
          .select()
          .single();
      if (response.error) throw response.error;
      toast.success(
        selectedPermission ? "Permission updated." : "Permission created.",
      );
      setIsPermissionEditing(false);
      await loadData();
      if (response.data?.id) setSelectedPermissionId(response.data.id);
    } catch (error) {
      toast.error(error.message || "Unable to save permission.");
    } finally {
      setIsSaving(false);
    }
  };

  const deletePermission = async () => {
    if (!canDeletePermission || !selectedPermission) return;
    if (selectedPermission.is_system)
      return toast.error("System permissions cannot be deleted.");
    if (!window.confirm(`Delete the permission “${selectedPermission.name}”?`))
      return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("permissions")
        .delete()
        .eq("id", selectedPermission.id);
      if (error) throw error;
      toast.success("Permission deleted.");
      setSelectedPermissionId(null);
      await loadData();
    } catch (error) {
      toast.error(error.message || "Unable to delete permission.");
    } finally {
      setIsSaving(false);
    }
  };

  const togglePagePermission = (permissionId) => {
    if (!selectedPage || !canManagePagePermissions) return;
    setPagePermissions((current) => {
      const next = new Set(current);
      if (next.has(permissionId)) next.delete(permissionId);
      else next.add(permissionId);
      return next;
    });
  };

  const savePageAccess = async () => {
    if (!selectedPage || !canManagePagePermissions) return;
    setIsSaving(true);
    try {
      const { data: existing, error: existingError } = await supabase
        .from("page_permissions")
        .select("permission_id")
        .eq("page_id", selectedPage.id);
      if (existingError) throw existingError;
      const existingIds = new Set(
        (existing || []).map((row) => row.permission_id),
      );
      const inserts = [...pagePermissions]
        .filter((id) => !existingIds.has(id))
        .map((permission_id) => ({ page_id: selectedPage.id, permission_id }));
      const deletes = [...existingIds].filter((id) => !pagePermissions.has(id));
      if (inserts.length) {
        const { error } = await supabase
          .from("page_permissions")
          .insert(inserts);
        if (error) throw error;
      }
      if (deletes.length) {
        const { error } = await supabase
          .from("page_permissions")
          .delete()
          .eq("page_id", selectedPage.id)
          .in("permission_id", deletes);
        if (error) throw error;
      }
      toast.success(`${selectedPage.name} access updated.`);
    } catch (error) {
      toast.error(error.message || "Unable to save page access.");
    } finally {
      setIsSaving(false);
    }
  };

  const savePage = async () => {
    if (selectedPage ? !canEditPage : !canCreatePage)
      return toast.error("You do not have permission to save pages.");
    const key = formatKey(pageForm.key);
    if (!key || !pageForm.name.trim() || !pageForm.route.trim())
      return toast.error("Page key, name and route are required.");
    setIsSaving(true);
    try {
      const payload = {
        key,
        name: pageForm.name.trim(),
        route: pageForm.route.trim(),
        description: pageForm.description.trim() || null,
        category: pageForm.category.trim() || "General",
        icon: pageForm.icon.trim() || "LayoutDashboard",
        is_active: pageForm.is_active,
      };
      const response = selectedPage
        ? await supabase
            .from("pages")
            .update(payload)
            .eq("id", selectedPage.id)
            .select()
            .single()
        : await supabase
            .from("pages")
            .insert({ ...payload, is_system: false })
            .select()
            .single();
      if (response.error) throw response.error;
      toast.success(selectedPage ? "Page updated." : "Page created.");
      setIsPageEditing(false);
      await loadData();
      if (response.data?.id) setSelectedPageId(response.data.id);
    } catch (error) {
      toast.error(error.message || "Unable to save page.");
    } finally {
      setIsSaving(false);
    }
  };

  const deletePage = async () => {
    if (!selectedPage || !canDeletePage || selectedPage.is_system) return;
    if (!window.confirm(`Delete the page “${selectedPage.name}”?`)) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("pages")
        .delete()
        .eq("id", selectedPage.id);
      if (error) throw error;
      toast.success("Page deleted.");
      setSelectedPageId(null);
      await loadData();
    } catch (error) {
      toast.error(error.message || "Unable to delete page.");
    } finally {
      setIsSaving(false);
    }
  };

  const beginNewPage = () => {
    setSelectedPageId(null);
    setPageForm({
      key: "",
      name: "",
      route: "",
      description: "",
      category: "General",
      icon: "LayoutDashboard",
      is_active: true,
    });
    setIsPageEditing(true);
    setMode("pages");
  };

  const beginNewRole = () => {
    setSelectedRoleId(null);
    setRoleForm(emptyRole);
    setIsRoleEditing(true);
    setMode("roles");
  };

  const beginNewPermission = () => {
    setSelectedPermissionId(null);
    setPermissionForm(emptyPermission);
    setIsPermissionEditing(true);
    setMode("permissions");
  };

  return {
    ACTIONS,
    ACTION_LABELS,
    mode,
    setMode,
    roles,
    permissions,
    rolePermissions,
    selectedRoleId,
    setSelectedRoleId,
    selectedPermissionId,
    setSelectedPermissionId,
    roleForm,
    setRoleForm,
    permissionForm,
    setPermissionForm,
    isLoading,
    isSaving,
    isRoleEditing,
    setIsRoleEditing,
    isPermissionEditing,
    setIsPermissionEditing,
    myPermissionSet,
    pages,
    pagePermissions,
    selectedPageId,
    setSelectedPageId,
    pageForm,
    setPageForm,
    isPageEditing,
    setIsPageEditing,
    selectedRole,
    selectedPage,
    selectedPermission,
    groupedPermissions,
    can,
    canCreateRole,
    canEditRole,
    canDeleteRole,
    canCreatePermission,
    canEditPermission,
    canDeletePermission,
    canManageRolePermissions,
    canViewPages,
    canCreatePage,
    canEditPage,
    canDeletePage,
    canViewPagePermissions,
    canManagePagePermissions,
    loadData,
    isGranted,
    togglePermission,
    saveRoleAccess,
    saveRole,
    deleteRole,
    savePermission,
    deletePermission,
    togglePagePermission,
    savePageAccess,
    savePage,
    deletePage,
    beginNewPage,
    beginNewRole,
    beginNewPermission,
  };
}
