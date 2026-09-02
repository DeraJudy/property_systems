"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  User,
  X,
  LockKeyhole,
} from "lucide-react";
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

function actionFromKey(key) {
  const parts = key?.split(".");
  return parts?.length === 2 ? parts[1] : "";
}

export default function PermissionsPage() {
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

  const togglePermission = async (permissionId) => {
    if (
      !selectedRole ||
      !canManageRolePermissions ||
      selectedRole.key === "admin"
    ) {
      if (selectedRole?.key === "admin")
        toast.info(
          "Admin keeps the full permission set to prevent administrative lockout.",
        );
      return;
    }

    const next = new Set(rolePermissions);
    if (next.has(permissionId)) next.delete(permissionId);
    else next.add(permissionId);
    setRolePermissions(next);
  };

  const saveRoleAccess = async () => {
    if (!selectedRole || selectedRole.key === "admin") return;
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#121212]/40" />
      </div>
    );
  }

  if (!myPermissionSet.size) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] p-8">
        <div className="max-w-xl mx-auto mt-20 bg-white border border-[#121212]/10 rounded-xl p-8 text-center">
          <LockKeyhole className="h-8 w-8 mx-auto mb-4 text-[#121212]/50" />
          <h1 className="font-serif text-2xl">Access Restricted</h1>
          <p className="text-sm text-[#121212]/60 mt-2">
            You do not have permission to manage system roles and permissions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#121212] p-6 md:p-12 font-sans antialiased">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#121212]/10 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="h-5 w-5 text-[#121212]/70" />
              <span className="text-xs uppercase tracking-widest font-semibold text-[#121212]/60">
                System Security
              </span>
            </div>
            <h1 className="text-3xl font-serif font-normal tracking-tight">
              Roles & Permissions
            </h1>
            <p className="text-sm text-[#121212]/60 mt-1">
              Manage roles, permission definitions, and role-to-permission
              access without hardcoded role rules.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#F5F2EB] border border-[#121212]/10 rounded hover:bg-[#121212]/5 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Refresh
            </button>
            {mode === "roles" && canCreateRole && (
              <button
                onClick={beginNewRole}
                className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded"
              >
                <Plus className="h-3.5 w-3.5" /> New Role
              </button>
            )}
            {mode === "pages" && canCreatePage && (
              <button
                onClick={beginNewPage}
                className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded"
              >
                <Plus className="h-3.5 w-3.5" /> New Page
              </button>
            )}
            {mode === "permissions" && canCreatePermission && (
              <button
                onClick={beginNewPermission}
                className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded"
              >
                <Plus className="h-3.5 w-3.5" /> New Permission
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-2 border-b border-[#121212]/10 pb-2">
          {[
            ["access", "Role Access"],
            ["roles", "Roles"],
            ["permissions", "Permissions"],
            ["pages", "Pages & Access"],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-colors ${mode === id ? "bg-[#121212] text-[#FAF9F6]" : "text-[#121212]/60 hover:bg-[#F5F2EB]"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "access" && can("role_permissions.view") && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50">
                  User Roles
                </span>
                <span className="text-[10px] text-[#121212]/40">
                  {roles.length} roles
                </span>
              </div>
              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm">
                {roles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRoleId(role.id)}
                    className={`w-full text-left p-4 flex items-center justify-between transition-colors ${selectedRoleId === role.id ? "bg-[#121212] text-[#FAF9F6]" : "hover:bg-[#F5F2EB]/60"}`}
                  >
                    <div>
                      <div className="text-sm font-medium">{role.name}</div>
                      <div
                        className={`text-xs mt-0.5 ${selectedRoleId === role.id ? "text-[#FAF9F6]/60" : "text-[#121212]/50"}`}
                      >
                        {role.description || role.key}
                      </div>
                    </div>
                    <User className="h-4 w-4 opacity-40" />
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#F5F2EB] border border-[#121212]/10 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50 block">
                    Modifying Access For
                  </span>
                  <span className="text-base font-serif font-medium">
                    {selectedRole?.name || "Select a role"}
                  </span>
                </div>
                <div className="text-xs bg-[#121212]/5 px-3 py-1.5 rounded-md font-mono text-[#121212]/70">
                  {rolePermissions.size} permissions enabled
                </div>
              </div>
              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 space-y-6 shadow-sm">
                {groupedPermissions.map(([category, categoryPermissions]) => {
                  const resourceGroups = Object.values(
                    categoryPermissions.reduce((groups, permission) => {
                      if (!groups[permission.resource])
                        groups[permission.resource] = {
                          resource: permission.resource,
                          name: permission.name.replace(/\s+—\s+.*$/, ""),
                          permissions: [],
                        };
                      groups[permission.resource].permissions.push(permission);
                      return groups;
                    }, {}),
                  );
                  return (
                    <div key={category} className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#121212]/40 border-b border-[#121212]/5 pb-1">
                        {category}
                      </h3>
                      <div className="grid grid-cols-[minmax(180px,1fr)_repeat(8,56px)] items-center gap-2 pb-2 text-[10px] uppercase tracking-wider text-[#121212]/40">
                        <span>Permission</span>
                        {ACTIONS.map((action) => (
                          <span key={action} className="text-center">
                            {ACTION_LABELS[action]}
                          </span>
                        ))}
                      </div>
                      <div className="divide-y divide-[#121212]/5">
                        {resourceGroups.map((group) => (
                          <div
                            key={group.resource}
                            className="py-3 grid grid-cols-[minmax(180px,1fr)_repeat(8,56px)] items-center gap-2"
                          >
                            <div>
                              <span className="text-sm font-medium block">
                                {group.name}
                              </span>
                              <span className="text-[11px] font-mono text-[#121212]/40">
                                {group.resource}
                              </span>
                            </div>
                            {ACTIONS.map((action) => {
                              const actionPermission = group.permissions.find(
                                (p) => p.action === action,
                              );
                              if (!actionPermission)
                                return <span key={action} />;
                              const checked = isGranted(actionPermission.id);
                              return (
                                <button
                                  key={action}
                                  type="button"
                                  aria-label={`${actionPermission.name}: ${checked ? "enabled" : "disabled"}`}
                                  onClick={() =>
                                    togglePermission(actionPermission.id)
                                  }
                                  disabled={
                                    isSaving || selectedRole?.key === "admin"
                                  }
                                  className={`mx-auto h-7 w-7 rounded border flex items-center justify-center transition-colors ${checked ? "bg-[#121212] text-[#FAF9F6] border-[#121212]" : "bg-transparent border-[#121212]/15 text-transparent hover:border-[#121212]/40"} disabled:opacity-50`}
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-end">
                {canManageRolePermissions && (
                  <button
                    onClick={saveRoleAccess}
                    disabled={
                      isSaving || !selectedRole || selectedRole.key === "admin"
                    }
                    className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold text-[#FAF9F6] bg-[#121212] rounded shadow-sm disabled:opacity-50"
                  >
                    {isSaving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    {isSaving ? "Saving..." : "Save Role Access"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {mode === "roles" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50 block px-1 mb-3">
                Roles
              </span>
              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm">
                {roles.map((role) => (
                  <button
                    key={role.id}
                    onClick={() => {
                      setSelectedRoleId(role.id);
                      setIsRoleEditing(canEditRole);
                    }}
                    className={`w-full text-left p-4 flex items-center justify-between ${selectedRoleId === role.id ? "bg-[#121212] text-[#FAF9F6]" : "hover:bg-[#F5F2EB]/60"}`}
                  >
                    <div>
                      <div className="text-sm font-medium">{role.name}</div>
                      <div
                        className={`text-xs mt-0.5 ${selectedRoleId === role.id ? "text-[#FAF9F6]/60" : "text-[#121212]/50"}`}
                      >
                        {role.key}
                      </div>
                    </div>
                    <Pencil className="h-3.5 w-3.5 opacity-40" />
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2 bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50">
                    Role Definition
                  </span>
                  <h2 className="text-xl font-serif mt-1">
                    {selectedRole ? selectedRole.name : "New Role"}
                  </h2>
                </div>
                {selectedRole?.is_system && (
                  <span className="text-[10px] uppercase tracking-wider bg-[#F5F2EB] px-2 py-1 rounded">
                    System role
                  </span>
                )}
              </div>
              <RoleForm
                canEdit={canEditRole}
                canDelete={canDeleteRole}
                form={roleForm}
                setForm={setRoleForm}
                editing={isRoleEditing}
                setEditing={setIsRoleEditing}
                selected={selectedRole}
                onSave={saveRole}
                onDelete={deleteRole}
                isSaving={isSaving}
              />
            </div>
          </div>
        )}

        {mode === "permissions" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50 block px-1 mb-3">
                Permission Catalogue
              </span>
              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm max-h-[620px] overflow-y-auto">
                {permissions.map((permission) => (
                  <button
                    key={permission.id}
                    onClick={() => {
                      setSelectedPermissionId(permission.id);
                      setIsPermissionEditing(canEditPermission);
                    }}
                    className={`w-full text-left p-4 flex items-center justify-between ${selectedPermissionId === permission.id ? "bg-[#121212] text-[#FAF9F6]" : "hover:bg-[#F5F2EB]/60"}`}
                  >
                    <div>
                      <div className="text-sm font-medium">
                        {permission.name}
                      </div>
                      <div
                        className={`text-xs mt-0.5 font-mono ${selectedPermissionId === permission.id ? "text-[#FAF9F6]/60" : "text-[#121212]/50"}`}
                      >
                        {permission.key}
                      </div>
                    </div>
                    <Pencil className="h-3.5 w-3.5 opacity-40" />
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2 bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50">
                    Permission Definition
                  </span>
                  <h2 className="text-xl font-serif mt-1">
                    {selectedPermission
                      ? selectedPermission.name
                      : "New Permission"}
                  </h2>
                </div>
                {selectedPermission?.is_system && (
                  <span className="text-[10px] uppercase tracking-wider bg-[#F5F2EB] px-2 py-1 rounded">
                    System permission
                  </span>
                )}
              </div>
              <PermissionForm
                canEdit={canEditPermission}
                canDelete={canDeletePermission}
                form={permissionForm}
                setForm={setPermissionForm}
                editing={isPermissionEditing}
                setEditing={setIsPermissionEditing}
                selected={selectedPermission}
                onSave={savePermission}
                onDelete={deletePermission}
                isSaving={isSaving}
              />
            </div>
          </div>
        )}

        {mode === "pages" && canViewPages && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50">
                  Application Pages
                </span>
                <span className="text-[10px] text-[#121212]/40">
                  {pages.length} pages
                </span>
              </div>
              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm max-h-[620px] overflow-y-auto">
                {pages.length === 0 ? (
                  <div className="p-6 text-sm text-[#121212]/50">
                    No application pages are available to you.
                  </div>
                ) : (
                  pages.map((page) => (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => {
                        setSelectedPageId(page.id);
                        setIsPageEditing(false);
                      }}
                      className={`w-full text-left p-4 flex items-center justify-between transition-colors ${selectedPageId === page.id ? "bg-[#121212] text-[#FAF9F6]" : "hover:bg-[#F5F2EB]/60"}`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">
                          {page.name}
                        </div>
                        <div
                          className={`text-xs mt-0.5 font-mono truncate ${selectedPageId === page.id ? "text-[#FAF9F6]/60" : "text-[#121212]/50"}`}
                        >
                          {page.route}
                        </div>
                      </div>
                      {page.is_system && (
                        <LockKeyhole className="h-3.5 w-3.5 opacity-40 shrink-0 ml-3" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50">
                      Page Definition
                    </span>
                    <h2 className="text-xl font-serif mt-1">
                      {selectedPage
                        ? selectedPage.name
                        : isPageEditing
                          ? "New Page"
                          : "Select a page"}
                    </h2>
                  </div>
                  {selectedPage?.is_system && (
                    <span className="text-[10px] uppercase tracking-wider bg-[#F5F2EB] px-2 py-1 rounded">
                      System page
                    </span>
                  )}
                </div>

                {!selectedPage && !isPageEditing ? (
                  <div className="rounded-lg border border-dashed border-[#121212]/10 p-10 text-center text-sm text-[#121212]/50">
                    Select an application page to inspect its access
                    requirements and actions.
                  </div>
                ) : (
                  <PageForm
                    canEdit={canEditPage}
                    canDelete={canDeletePage}
                    form={pageForm}
                    setForm={setPageForm}
                    editing={isPageEditing}
                    setEditing={setIsPageEditing}
                    selected={selectedPage}
                    onSave={savePage}
                    onDelete={deletePage}
                    isSaving={isSaving}
                  />
                )}
              </div>

              {selectedPage && canViewPagePermissions && (
                <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50">
                        Page Access
                      </span>
                      <h3 className="text-lg font-serif mt-1">
                        Permissions required for {selectedPage.name}
                      </h3>
                    </div>
                    <span className="text-xs bg-[#F5F2EB] px-3 py-1.5 rounded-md font-mono text-[#121212]/70">
                      {pagePermissions.size} assigned
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
                    {permissions.map((permission) => {
                      const checked = pagePermissions.has(permission.id);
                      return (
                        <button
                          key={permission.id}
                          type="button"
                          disabled={!canManagePagePermissions || isSaving}
                          onClick={() => togglePagePermission(permission.id)}
                          className={`text-left p-3 rounded-lg border transition-colors ${checked ? "border-[#121212] bg-[#F5F2EB]" : "border-[#121212]/10 hover:bg-[#F5F2EB]/50"} disabled:opacity-50`}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 h-5 w-5 rounded border flex items-center justify-center shrink-0 ${checked ? "bg-[#121212] text-[#FAF9F6] border-[#121212]" : "border-[#121212]/20"}`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-sm font-medium truncate">
                                {permission.name}
                              </span>
                              <span className="block text-[11px] font-mono text-[#121212]/40 truncate">
                                {permission.key}
                              </span>
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {canManagePagePermissions && (
                    <div className="flex justify-end mt-5">
                      <button
                        onClick={savePageAccess}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold text-[#FAF9F6] bg-[#121212] rounded shadow-sm disabled:opacity-50"
                      >
                        {isSaving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}
                        {isSaving ? "Saving..." : "Save Page Access"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-6 p-5 bg-[#F5F2EB] border border-[#121212]/10 rounded-lg text-xs text-[#121212]/70">
          <div className="flex items-start gap-2.5 flex-1">
            <ShieldCheck className="h-4 w-4 text-[#121212]/50 mt-0.5 shrink-0" />
            <p>
              <strong className="text-[#121212]">Security boundary:</strong>{" "}
              this page manages database-backed roles and permissions. Frontend
              visibility is only a convenience; Supabase RLS must remain the
              enforcement layer.
            </p>
          </div>
          <div className="hidden sm:block w-px bg-[#121212]/10 self-stretch" />
          <div className="flex items-start gap-2.5 flex-1">
            <LockKeyhole className="h-4 w-4 text-[#121212]/50 mt-0.5 shrink-0" />
            <p>
              <strong className="text-[#121212]">Administrator:</strong> Admin
              is a normal database role with an explicit full permission set.
              Cys Admin is intentionally not a second role.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[10px] uppercase tracking-wider font-bold text-[#121212]/50">
        {label}
      </span>
      {children}
      {hint && (
        <span className="block text-[11px] text-[#121212]/40">{hint}</span>
      )}
    </label>
  );
}

function RoleForm({
  form,
  setForm,
  editing,
  setEditing,
  selected,
  onSave,
  onDelete,
  isSaving,
  canEdit,
  canDelete,
}) {
  if (!editing && selected)
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Role Key">
            <div className="font-mono text-sm bg-[#F5F2EB] rounded px-3 py-2">
              {selected.key}
            </div>
          </Field>
          <Field label="Status">
            <div className="text-sm">
              {selected.is_active ? "Active" : "Inactive"}
            </div>
          </Field>
        </div>
        <Field label="Description">
          <div className="text-sm text-[#121212]/70">
            {selected.description || "No description"}
          </div>
        </Field>
        <div className="flex justify-end gap-2">
          {canEdit && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
          )}
          {canDelete && !selected.is_system && (
            <button
              onClick={onDelete}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold border border-red-200 text-red-700 rounded"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          )}
        </div>
      </div>
    );
  return (
    <div className="space-y-5">
      <Field
        label="Role Key"
        hint="Lowercase letters, numbers and underscores only."
      >
        <input
          value={form.key}
          onChange={(e) => setForm({ ...form, key: e.target.value })}
          disabled={!!selected?.is_system}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white disabled:bg-[#F5F2EB]"
          placeholder="support_worker"
        />
      </Field>
      <Field label="Name">
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
          placeholder="Support Worker"
        />
      </Field>
      <Field label="Description">
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
          placeholder="What this role is for"
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
        />
        <span>Role is active</span>
      </label>
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setEditing(false)}
          className="px-4 py-2 text-xs uppercase tracking-wider font-semibold border border-[#121212]/10 rounded"
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}{" "}
          Save Role
        </button>
      </div>
    </div>
  );
}

function PageForm({
  form,
  setForm,
  editing,
  setEditing,
  selected,
  onSave,
  onDelete,
  isSaving,
  canEdit,
  canDelete,
}) {
  if (!editing && selected)
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Page Key">
            <div className="font-mono text-sm bg-[#F5F2EB] rounded px-3 py-2">
              {selected.key}
            </div>
          </Field>
          <Field label="Route">
            <div className="font-mono text-sm bg-[#F5F2EB] rounded px-3 py-2">
              {selected.route}
            </div>
          </Field>
          <Field label="Category">
            <div className="text-sm">{selected.category}</div>
          </Field>
          <Field label="Status">
            <div className="text-sm">
              {selected.is_active ? "Active" : "Inactive"}
            </div>
          </Field>
        </div>
        <Field label="Description">
          <div className="text-sm text-[#121212]/70">
            {selected.description || "No description"}
          </div>
        </Field>
        <div className="flex justify-end gap-2">
          {canEdit && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
          )}
          {canDelete && !selected.is_system && (
            <button
              onClick={onDelete}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold border border-red-200 text-red-700 rounded"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          )}
        </div>
      </div>
    );
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Field label="Page Key">
          <input
            value={form.key}
            onChange={(e) => setForm({ ...form, key: e.target.value })}
            disabled={!!selected?.is_system}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white disabled:bg-[#F5F2EB]"
            placeholder="service_users"
          />
        </Field>
        <Field label="Route">
          <input
            value={form.route}
            onChange={(e) => setForm({ ...form, route: e.target.value })}
            disabled={!!selected?.is_system}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm font-mono bg-white disabled:bg-[#F5F2EB]"
            placeholder="/service-users"
          />
        </Field>
      </div>
      <Field label="Page Name">
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
          placeholder="Service Users"
        />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Field label="Category">
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
            placeholder="Operations"
          />
        </Field>
        <Field label="Status">
          <label className="flex items-center gap-2 text-sm h-10">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) =>
                setForm({ ...form, is_active: e.target.checked })
              }
            />
            <span>Page is active</span>
          </label>
        </Field>
      </div>
      <Field label="Description">
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
          placeholder="What this page is for"
        />
      </Field>
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setEditing(false)}
          className="px-4 py-2 text-xs uppercase tracking-wider font-semibold border border-[#121212]/10 rounded"
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}{" "}
          Save Page
        </button>
      </div>
    </div>
  );
}

function PermissionForm({
  form,
  setForm,
  editing,
  setEditing,
  selected,
  onSave,
  onDelete,
  isSaving,
  canEdit,
  canDelete,
}) {
  if (!editing && selected)
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Permission Key">
            <div className="font-mono text-sm bg-[#F5F2EB] rounded px-3 py-2">
              {selected.key}
            </div>
          </Field>
          <Field label="Action">
            <div className="text-sm">{selected.action}</div>
          </Field>
          <Field label="Resource">
            <div className="text-sm">{selected.resource}</div>
          </Field>
          <Field label="Category">
            <div className="text-sm">{selected.category}</div>
          </Field>
          <Field label="Route">
            <div className="font-mono text-sm">{selected.route || "—"}</div>
          </Field>
          <Field label="Status">
            <div className="text-sm">
              {selected.is_active ? "Active" : "Inactive"}
            </div>
          </Field>
        </div>
        <Field label="Description">
          <div className="text-sm text-[#121212]/70">
            {selected.description || "No description"}
          </div>
        </Field>
        <div className="flex justify-end gap-2">
          {canEdit && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
          )}
          {canDelete && !selected.is_system && (
            <button
              onClick={onDelete}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold border border-red-200 text-red-700 rounded"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          )}
        </div>
      </div>
    );
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Field label="Resource">
          <input
            value={form.resource}
            onChange={(e) => setForm({ ...form, resource: e.target.value })}
            disabled={!!selected?.is_system}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white disabled:bg-[#F5F2EB]"
            placeholder="service_users"
          />
        </Field>
        <Field label="Action">
          <select
            value={form.action}
            onChange={(e) => setForm({ ...form, action: e.target.value })}
            disabled={!!selected?.is_system}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white disabled:bg-[#F5F2EB]"
          >
            <option value="view">View</option>
            <option value="create">Create</option>
            <option value="edit">Edit</option>
            <option value="delete">Delete</option>
            <option value="export">Export</option>
            <option value="approve">Approve</option>
            <option value="assign">Assign</option>
            <option value="manage">Manage</option>
          </select>
        </Field>
      </div>
      <Field label="Permission Name">
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
          placeholder="Service Users — View"
        />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Field label="Category">
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
            placeholder="Operations"
          />
        </Field>
        <Field
          label="Route"
          hint="Optional. Used by route authorization where applicable."
        >
          <input
            value={form.route}
            onChange={(e) => setForm({ ...form, route: e.target.value })}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm font-mono bg-white"
            placeholder="/service-users"
          />
        </Field>
      </div>
      <Field label="Description">
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
          placeholder="What this permission allows"
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
        />
        <span>Permission is active</span>
      </label>
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setEditing(false)}
          className="px-4 py-2 text-xs uppercase tracking-wider font-semibold border border-[#121212]/10 rounded"
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}{" "}
          Save Permission
        </button>
      </div>
    </div>
  );
}
