"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { createClient } from "@/lib/superbase/clientUtils";
import {
  Edit,
  Trash2,
  Eye,
  Search,
  Loader2,
  UserCircle,
  UserPlus,
  LayoutGrid,
  List,
  Folder,
  MoreVertical,
  FileText,
  ArrowLeft,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageBanner from "@/components/dashboard/PageBanner";
import { usePermissions } from "@/context/PermissionsContext";

// Importing Select components for the new dropdown filter
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const supabase = createClient();

export default function ServiceUserList() {
  const router = useRouter();
  const { hasPermission, loading: permissionsLoading } = usePermissions();
  const canView = hasPermission("service_users.view");
  const canCreate = hasPermission("service_users.create");
  const canEdit = hasPermission("service_users.edit");
  const canDelete = hasPermission("service_users.delete");

  // --- State Management ---
  const [serviceUsers, setServiceUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All"); // Defaults to "All"
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // --- Pagination State ---
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;

  // --- State Initialization with sessionStorage fallback ---
  const [viewMode, setViewMode] = useState(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("fromMode") || "folder";
    }
    return "folder";
  });

  const [currentGovBody, setCurrentGovBody] = useState(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("fromGov") || null;
    }
    return null;
  });

  const [currentProperty, setCurrentProperty] = useState(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("fromProp") || null;
    }
    return null;
  });

  // --- Keep sessionStorage in sync whenever states change ---
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (viewMode) sessionStorage.setItem("fromMode", viewMode);
      else sessionStorage.removeItem("fromMode");

      if (currentGovBody) sessionStorage.setItem("fromGov", currentGovBody);
      else sessionStorage.removeItem("fromGov");

      if (currentProperty) sessionStorage.setItem("fromProp", currentProperty);
      else sessionStorage.removeItem("fromProp");
    }
  }, [viewMode, currentGovBody, currentProperty]);

  // --- Deep Nested Grouping Hierarchy for Folder View ---
  const groupedHierarchy = useMemo(() => {
    const hierarchy = {};

    serviceUsers.forEach((user) => {
      const rawGov = user.governing_body
        ? String(user.governing_body).trim()
        : "";
      const isUnassignedGov =
        !rawGov ||
        rawGov.toLowerCase() === "unassigned" ||
        rawGov.toLowerCase() === "null";
      // Keep the UUID as the internal folder key so navigation/session state
      // remains stable, but display the organisation's name to the user.
      const govBody = isUnassignedGov ? "__unassigned__" : rawGov;

      const canonicalPropertyName = user.assigned_property?.property_name || "";
      const rawProp = canonicalPropertyName
        ? String(canonicalPropertyName).trim()
        : "";
      const isUnassignedProp =
        !user.property_id ||
        !rawProp ||
        rawProp.toLowerCase() === "unassigned" ||
        rawProp.toLowerCase() === "null";
      const propName = isUnassignedProp
        ? "Unassigned Property"
        : canonicalPropertyName;

      if (!hierarchy[govBody]) {
        hierarchy[govBody] = {};
      }
      if (!hierarchy[govBody][propName]) {
        hierarchy[govBody][propName] = [];
      }
      hierarchy[govBody][propName].push(user);
    });

    return hierarchy;
  }, [serviceUsers]);

  const getGoverningBodyName = useCallback(
    (governingBodyId) => {
      if (governingBodyId === "__unassigned__")
        return "UNASSIGNED GOVERNING BODY";

      const userWithOrganisation = serviceUsers.find(
        (user) => String(user.governing_body || "") === String(governingBodyId),
      );

      return (
        userWithOrganisation?.governing_body_org?.name ||
        governingBodyId ||
        "UNASSIGNED GOVERNING BODY"
      );
    },
    [serviceUsers],
  );

  // --- Fetch Logic ---
  const fetchServiceUsers = useCallback(async () => {
    setLoading(true);
    try {
      const isFolder = viewMode === "folder" || viewMode === "grid";
      const from = isFolder ? 0 : (currentPage - 1) * itemsPerPage;
      const to = isFolder ? 2000 : from + itemsPerPage - 1;

      let query = supabase
        .from("service_user_intake")
        .select(
          "*, governing_body_org:organisations!service_user_intake_governing_body_fkey(id, name), assigned_property:properties!service_user_intake_property_id_fkey(id, property_name, organisation_id)",
          { count: "exact" },
        );

      if (searchTerm) {
        query = query.ilike("service_user_name", `%${searchTerm}%`);
      }

      if (statusFilter !== "All") {
        query = query.eq("status", statusFilter);
      }

      const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;

      setServiceUsers(data || []);
      setTotalCount(count || 0);
    } catch (error) {
      console.error("Error fetching service users:", error.message);
      toast.error("Failed to load service users");
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, viewMode, statusFilter]);

  useEffect(() => {
    if (!permissionsLoading && !canView) {
      toast.error("You do not have permission to view service users.");
      router.replace("/");
    }
  }, [permissionsLoading, canView, router]);

  useEffect(() => {
    if (!permissionsLoading && canView) {
      fetchServiceUsers();
    }
  }, [permissionsLoading, canView, fetchServiceUsers]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  // --- Delete Logic ---
  const confirmDelete = async () => {
    if (deleteConfirmText !== "DELETE") {
      return toast.error("Please type DELETE to confirm");
    }

    setIsDeleting(true);
    try {
      const pathsToDelete = [];
      const bucketName = "service-user-intake-docs";

      const extractPath = (pathOrUrl) => {
        if (!pathOrUrl || typeof pathOrUrl !== "string") return null;
        if (pathOrUrl.includes(`/storage/v1/object/public/${bucketName}/`)) {
          return pathOrUrl.split(`${bucketName}/`)[1];
        }
        return pathOrUrl;
      };

      const profilePath =
        userToDelete.profile_image || userToDelete.profile_image_path;
      if (profilePath) pathsToDelete.push(extractPath(profilePath));

      if (userToDelete.about_file_path) {
        pathsToDelete.push(extractPath(userToDelete.about_file_path));
      }

      [
        ...(userToDelete.onboarding_documents || []),
        ...(userToDelete.additional_documents || []),
      ].forEach((doc) => {
        if (doc.file_path) pathsToDelete.push(extractPath(doc.file_path));
      });

      const cleanPaths = [...new Set(pathsToDelete)].filter(Boolean);

      if (cleanPaths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from(bucketName)
          .remove(cleanPaths);

        if (storageError) console.error("Storage cleanup error:", storageError);
      }

      const { error: dbError } = await supabase
        .from("service_user_intake")
        .delete()
        .eq("id", userToDelete.id);

      if (dbError) throw dbError;

      toast.success(`${userToDelete.service_user_name} and files deleted.`);
      setUserToDelete(null);
      setDeleteConfirmText("");
      fetchServiceUsers();
    } catch (err) {
      console.error(err);
      toast.error("Deletion failed");
    } finally {
      setIsDeleting(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "??";
    const parts = name.split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return parts[0][0].toUpperCase();
  };

  const getFileCount = (user) => {
    return (
      (user.about_file_path ? 1 : 0) +
      (user.onboarding_documents?.length || 0) +
      (user.additional_documents?.length || 0) +
      (user.Independence_passport?.length || 0)
    );
  };

  // 1) Status style badge generator mapping background and text variations
  const getStatusBadgeClass = (status) => {
    const normalStatus = status ? status.toLowerCase() : "unassigned";
    switch (normalStatus) {
      case "active":
        return "bg-emerald-600 text-white hover:bg-emerald-700 border-none";
      case "inactive":
        return "bg-rose-600 text-white hover:bg-rose-700 border-none";
      case "pending":
        return "bg-amber-500 text-black hover:bg-amber-600 border-none";
      default:
        return "bg-gray-500 text-white hover:bg-gray-600 border-none";
    }
  };

  // --- Grid Item Layout ---
  const UserCard = ({ user }) => (
    <Card className="border-black/10 bg-[#FFFDD0] hover:border-black/30 transition-all group relative overflow-hidden shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-full bg-black text-[#FFFDD0] flex items-center justify-center 
            text-xs font-bold shrink-0 overflow-hidden border border-black/10"
            >
              {user.profile_image_url ? (
                <img
                  src={user.profile_image_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(user.service_user_name)
              )}
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-tight text-black line-clamp-1">
                {user.service_user_name}
              </p>
              <p className="text-[10px] text-black/50 font-bold uppercase flex items-center gap-1">
                <FileText size={10} /> {getFileCount(user)} Files
              </p>
            </div>
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full text-black hover:bg-black/5"
              >
                <MoreVertical size={16} />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-40 p-1 bg-white border-black/10 shadow-xl"
              align="end"
            >
              <div className="flex flex-col">
                <Button
                  variant="ghost"
                  className="justify-start text-xs font-bold uppercase h-9 gap-2
                 text-black hover:bg-black/5"
                  onClick={() => {
                    const params = new URLSearchParams();
                    if (viewMode) params.append("fromMode", viewMode);
                    if (currentGovBody)
                      params.append("fromGov", currentGovBody);
                    if (currentProperty)
                      params.append("fromProp", currentProperty);

                    router.push(
                      `/service-users/${user.id}?${params.toString()}`,
                    );
                  }}
                >
                  <Eye size={14} /> View
                </Button>
                {canEdit && (
                  <Button
                    variant="ghost"
                    className="justify-start text-xs font-bold uppercase h-9 gap-2 text-black hover:bg-black/5"
                    onClick={() =>
                      router.push(`/service-users/${user.id}/edit`)
                    }
                  >
                    <Edit size={14} /> Edit
                  </Button>
                )}
                {canDelete && (
                  <Button
                    variant="ghost"
                    className="justify-start text-xs font-bold uppercase h-9 gap-2 text-black hover:bg-black/5"
                    onClick={() => setUserToDelete(user)}
                  >
                    <Trash2 size={14} /> Delete
                  </Button>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <div className="mt-3 flex gap-2">
          <Badge
            className={`text-[9px] font-black uppercase rounded-none tracking-wider ${getStatusBadgeClass(user.status)}`}
          >
            {user.status || "Unassigned"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6 mx-auto py-10 px-7 min-h-screen">
      <PageBanner
        title="Service Users"
        subtitle="Manage resident profiles and documents"
        category="people"
      />

      {/* --- TOOLBAR --- */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 min-w-50 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-black/10 bg-white focus:ring-black"
            />
          </div>

          {/* New Status Filter Dropdown */}
          <div className="w-full sm:w-auto min-w-35">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full bg-white border-black/10 text-black font-bold text-xs uppercase h-10 rounded-lg">
                <div className="flex items-center gap-2">
                  <Filter size={14} className="text-black/50" />
                  <SelectValue placeholder="Filter Status" />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-white border-black/10">
                <SelectItem value="All" className="text-xs font-bold uppercase">
                  All Users
                </SelectItem>
                <SelectItem
                  value="Active"
                  className="text-xs font-bold uppercase"
                >
                  Active Users
                </SelectItem>
                <SelectItem
                  value="Inactive"
                  className="text-xs font-bold uppercase"
                >
                  Inactive Users
                </SelectItem>
                <SelectItem
                  value="Pending"
                  className="text-xs font-bold uppercase"
                >
                  Pending Users
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex border border-black/10 rounded-lg overflow-hidden bg-white shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode("folder")}
              className={`rounded-none h-10 w-10 ${viewMode === "folder" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
            >
              <Folder size={18} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode("grid")}
              className={`rounded-none h-10 w-10 border-x border-black/5 ${viewMode === "grid" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
            >
              <LayoutGrid size={18} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode("list")}
              className={`rounded-none h-10 w-10 ${viewMode === "list" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
            >
              <List size={18} />
            </Button>
          </div>
        </div>

        {canCreate && (
          <Link href="/addServiceUser" className="w-full md:w-auto">
            <Button className="bg-black text-[#FFFDD0] hover:bg-black/80 w-full font-black uppercase tracking-widest text-xs h-10">
              <UserPlus className="mr-2 h-4 w-4" /> Add New User
            </Button>
          </Link>
        )}
      </div>

      {/* --- STATUS COLOR LEGEND KEY --- */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2 bg-white/60 border border-black/5 rounded-lg text-[11px] font-bold uppercase tracking-wider text-black/60">
        <span className="text-black/40 font-black">Status Indicator Key:</span>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-sm" />
          <span>Active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-sm" />
          <span>Inactive</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-sm" />
          <span>Pending</span>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin h-8 w-8 text-black" />
        </div>
      ) : serviceUsers.length === 0 ? (
        <Card className="border-dashed border-black/20 bg-transparent py-20 text-center text-black/40 font-bold uppercase tracking-wider text-xs">
          No records found.
        </Card>
      ) : (
        <>
          {/* --- NESTED 3-TIER FOLDER VIEW --- */}
          {viewMode === "folder" && (
            <div className="space-y-6">
              {/* Folder Breadcrumb Toolbar */}
              <div className="flex items-center gap-2">
                {currentGovBody && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (currentProperty) {
                        setCurrentProperty(null);
                      } else {
                        setCurrentGovBody(null);
                      }
                    }}
                    className="flex items-center gap-2 border-black/20 text-black font-black text-xs uppercase hover:bg-black hover:text-[#FFFDD0] transition-colors"
                  >
                    <ArrowLeft size={14} /> Back
                  </Button>
                )}

                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-black/40 ml-2">
                  <span
                    className={
                      !currentGovBody ? "text-black font-extrabold" : ""
                    }
                  >
                    Root
                  </span>
                  {currentGovBody && (
                    <>
                      <span>/</span>
                      <span
                        className={
                          !currentProperty ? "text-black font-extrabold" : ""
                        }
                      >
                        {getGoverningBodyName(currentGovBody)}
                      </span>
                    </>
                  )}
                  {currentProperty && (
                    <>
                      <span>/</span>
                      <span className="text-black font-extrabold">
                        {currentProperty}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8 pt-2">
                {/* LEVEL 1: Render Governing Bodies Folders */}
                {!currentGovBody &&
                  !currentProperty &&
                  Object.entries(groupedHierarchy).map(
                    ([govBody, propertiesObj]) => (
                      <div
                        key={govBody}
                        onClick={() => setCurrentGovBody(govBody)}
                        className="group cursor-pointer flex flex-col items-center gap-3 transition-transform hover:scale-105"
                      >
                        <div className="relative">
                          <Folder className="h-20 w-24 text-black fill-black group-hover:fill-black transition-colors drop-shadow-sm" />
                        </div>
                        <p className="text-[11px] font-black uppercase text-center max-w-32.5 line-clamp-2 tracking-tight text-black">
                          {getGoverningBodyName(govBody)}
                        </p>
                      </div>
                    ),
                  )}

                {/* LEVEL 2: Render Properties Folders */}
                {currentGovBody &&
                  !currentProperty &&
                  Object.entries(groupedHierarchy[currentGovBody] || {}).map(
                    ([property, users]) => (
                      <div
                        key={property}
                        onClick={() => setCurrentProperty(property)}
                        className="group cursor-pointer flex flex-col items-center gap-3 transition-transform hover:scale-105"
                      >
                        <div className="relative">
                          <Folder className="h-20 w-24 text-black fill-black group-hover:fill-black transition-colors drop-shadow-sm" />
                          <div className="absolute inset-0 flex items-center justify-center pt-2">
                            <span className="text-[10px] font-black text-black bg-[#FFFDD0] px-1.5 py-0.5 rounded-none border border-black/20 shadow-sm">
                              {users.length} Users
                            </span>
                          </div>
                        </div>
                        <p
                          className="text-[11px] font-black uppercase text-center 
                      max-w-32.5 line-clamp-2 text-black"
                        >
                          {property}
                        </p>
                      </div>
                    ),
                  )}

                {/* LEVEL 3: Render Specific Service Users */}
                {currentGovBody &&
                  currentProperty &&
                  (
                    groupedHierarchy[currentGovBody]?.[currentProperty] || []
                  ).map((user) => (
                    <div
                      key={user.id}
                      className="group relative flex flex-col items-center gap-3 transition-transform hover:scale-105"
                    >
                      <div className="absolute top-0 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="secondary"
                              size="icon"
                              className="h-7 w-7 rounded-full border border-black/20 shadow-sm bg-white hover:bg-gray-50"
                            >
                              <MoreVertical size={14} />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-36 p-1 bg-white border-black/10 shadow-xl"
                            align="start"
                          >
                            <div className="flex flex-col">
                              <Button
                                variant="ghost"
                                className="justify-start text-[10px] font-black 
                              uppercase h-9 gap-2 text-black hover:bg-black/5"
                                onClick={() => {
                                  const params = new URLSearchParams();
                                  if (viewMode)
                                    params.append("fromMode", viewMode);
                                  if (currentGovBody)
                                    params.append("fromGov", currentGovBody);
                                  if (currentProperty)
                                    params.append("fromProp", currentProperty);

                                  router.push(
                                    `/service-users/${user.id}?${params.toString()}`,
                                  );
                                }}
                              >
                                <Eye size={14} /> View Profile
                              </Button>
                              {canEdit && (
                                <Button
                                  variant="ghost"
                                  className="justify-start text-[10px] font-black uppercase h-9 gap-2 text-black hover:bg-black/5"
                                  onClick={() =>
                                    router.push(
                                      `/service-users/${user.id}/edit`,
                                    )
                                  }
                                >
                                  <Edit size={14} /> Edit Details
                                </Button>
                              )}
                              {canDelete && (
                                <Button
                                  variant="ghost"
                                  className="justify-start text-[10px] font-black uppercase h-9 gap-2 text-black hover:bg-black/5"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setUserToDelete(user);
                                  }}
                                >
                                  <Trash2 size={14} /> Delete
                                </Button>
                              )}
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>

                      {/* Folder Avatar UI Unit */}
                      <div
                        onClick={() => {
                          const params = new URLSearchParams();
                          if (viewMode) params.append("fromMode", viewMode);
                          if (currentGovBody)
                            params.append("fromGov", currentGovBody);
                          if (currentProperty)
                            params.append("fromProp", currentProperty);

                          router.push(
                            `/service-users/${user.id}?${params.toString()}`,
                          );
                        }}
                        className="cursor-pointer flex flex-col items-center gap-3 w-full"
                      >
                        <div
                          className="h-20 w-24 relative bg-[#FFFDD0] rounded-none flex items-center justify-center border 
                        border-black/20 group-hover:border-black transition-all shadow-sm"
                        >
                          <div className="absolute -top-1.25 left-0 w-8 h-1.5 bg-[#FFFDD0] border-t border-l border-r border-black/20 group-hover:border-black" />
                          {user.profile_image_url ? (
                            <img
                              src={user.profile_image_url}
                              className="h-12 w-12 rounded-full object-cover border border-black/10 shadow-sm"
                              alt=""
                            />
                          ) : (
                            <div
                              className="h-12 w-12 rounded-full bg-black text-[#FFFDD0] flex items-center justify-center 
                            font-bold text-xs shadow-sm border border-black/10"
                            >
                              {getInitials(user.service_user_name)}
                            </div>
                          )}

                          {/* Mini dynamic colored indicator badge on folders */}
                          <div
                            className={`absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border border-white shadow-sm ${
                              user.status?.toLowerCase() === "active"
                                ? "bg-emerald-500"
                                : user.status?.toLowerCase() === "inactive"
                                  ? "bg-rose-500"
                                  : "bg-amber-400"
                            }`}
                            title={`Status: ${user.status || "Active"}`}
                          />
                        </div>
                        <p className="text-[10px] font-black uppercase text-center line-clamp-1 px-1 text-black">
                          {user.service_user_name}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* --- GRID VIEW --- */}
          {viewMode === "grid" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {serviceUsers.map((u) => (
                <UserCard key={u.id} user={u} />
              ))}
            </div>
          )}

          {/* --- LIST VIEW --- */}
          {viewMode === "list" && (
            <Card className="border-black/10 bg-[#FFFDD0] shadow-sm overflow-hidden rounded-none">
              <CardHeader className="border-b border-black/5">
                <CardTitle className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2">
                  <UserCircle size={18} /> Service Directory
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-black/5 text-lg">
                      <TableHead className="text-black font-black">
                        Name
                      </TableHead>
                      <TableHead className="text-black font-black">
                        Total Documents
                      </TableHead>
                      <TableHead className="text-black font-black">
                        Property
                      </TableHead>
                      <TableHead className="text-black font-black">
                        Status
                      </TableHead>
                      <TableHead className="text-right text-black font-black">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-20">
                          <Loader2 className="animate-spin mx-auto mb-2" />
                          <span className="text-xs text-gray-400">
                            Loading data...
                          </span>
                        </TableCell>
                      </TableRow>
                    ) : serviceUsers.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="text-center py-10 text-black/40 italic"
                        >
                          No records found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      serviceUsers.map((user) => (
                        <TableRow
                          key={user.id}
                          className="border-black/5 hover:bg-[#fdfbf7] transition-colors"
                        >
                          <TableCell
                            className="py-4 cursor-pointer group"
                            onClick={() => {
                              const params = new URLSearchParams();
                              if (viewMode) params.append("fromMode", viewMode);
                              if (currentGovBody)
                                params.append("fromGov", currentGovBody);
                              if (currentProperty)
                                params.append("fromProp", currentProperty);

                              router.push(
                                `/service-users/${user.id}?${params.toString()}`,
                              );
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className="h-10 w-10 rounded-full border border-black/5 overflow-hidden flex items-center 
                        justify-center bg-white shrink-0"
                              >
                                {user.profile_image_url ? (
                                  <img
                                    src={user.profile_image_url}
                                    alt={user.service_user_name}
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                      e.target.style.display = "none";
                                      e.target.nextSibling.style.display =
                                        "flex";
                                    }}
                                  />
                                ) : null}

                                <div
                                  className={`${user.profile_image_url ? "hidden" : "flex"} h-full w-full items-center
                            justify-center bg-black text-[#FFFDD0] text-xs font-bold`}
                                >
                                  {getInitials(user.service_user_name)}
                                </div>
                              </div>

                              <div className="flex flex-col">
                                <span className="font-bold text-black uppercase tracking-tight leading-none mb-1">
                                  {user.service_user_name}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="bg-gray-100 px-2.5 py-0.5 rounded-full text-xs font-medium text-gray-600">
                              {(user.about_file_path ? 1 : 0) +
                                (user.onboarding_documents?.length || 0) +
                                (user.additional_documents?.length || 0) +
                                (user.Independence_passport?.length || 0)}{" "}
                              files
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className="bg-slate-50 font-medium"
                            >
                              {user.assigned_property?.property_name ||
                                "Unassigned"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border-none tracking-wider ${getStatusBadgeClass(user.status)}`}
                            >
                              {user.status || "Unassigned"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  router.push(`/service-users/${user.id}`)
                                }
                                className="hover:bg-black hover:text-[#fdfbf7]"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Link href={`/service-users/${user.id}/edit`}>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="hover:bg-black hover:text-[#fdfbf7]"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="hover:bg-red-50"
                                onClick={() => setUserToDelete(user)}
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>

                {/* Pagination Toolbar */}
                <div className="flex items-center justify-between px-6 py-4 border-t border border-black/10 bg-white">
                  <div className="text-xs font-bold text-black/50 uppercase tracking-wider">
                    Showing{" "}
                    <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> to{" "}
                    <strong>
                      {Math.min(currentPage * itemsPerPage, totalCount)}
                    </strong>{" "}
                    of <strong>{totalCount}</strong> users
                  </div>
                  <div className="flex items-center gap-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={currentPage === 1 || loading}
                      className="h-8 text-xs border border-black/20 font-black uppercase tracking-widest text-black rounded-none"
                    >
                      Previous
                    </Button>
                    <span className="text-xs font-black text-black uppercase tracking-widest">
                      Page {currentPage} of{" "}
                      {Math.ceil(totalCount / itemsPerPage) || 1}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((prev) => prev + 1)}
                      disabled={
                        currentPage >= Math.ceil(totalCount / itemsPerPage) ||
                        loading
                      }
                      className="h-8 text-xs border border-black/20 font-black uppercase tracking-widest text-black rounded-none"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!userToDelete}
        onOpenChange={(open) => !open && setUserToDelete(null)}
      >
        <AlertDialogContent className="bg-[#FFFDD0] border-black/20 rounded-none">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-black font-black uppercase tracking-wider text-sm flex items-center gap-2">
              <Trash2 size={18} /> Confirm Permanent Deletion
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="text-black/70 space-y-4">
                <p className="text-xs font-medium">
                  This operation will permanently delete profile data for{" "}
                  <strong>{userToDelete?.service_user_name}</strong> along with
                  all system documentation attachments.
                </p>
                <div className="p-4 bg-white border border-black/10 rounded-none">
                  <p className="text-black text-xs font-black uppercase tracking-wider mb-2">
                    Type <span className="underline font-black">DELETE</span> to
                    authorize:
                  </p>
                  <Input
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="Type DELETE"
                    className="border-black/20 focus:ring-black bg-white text-black font-black rounded-none text-center tracking-widest uppercase"
                  />
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              className="rounded-none font-black uppercase tracking-widest text-xs border-black/20"
              onClick={() => {
                setUserToDelete(null);
                setDeleteConfirmText("");
              }}
            >
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={deleteConfirmText !== "DELETE" || isDeleting}
              onClick={confirmDelete}
              className="bg-black text-[#FFFDD0] hover:bg-black/80 rounded-none font-black uppercase tracking-widest text-xs"
            >
              {isDeleting ? (
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
              ) : (
                "Confirm Action"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
