"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/superbase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Loader2,
  Plus,
  DoorClosed,
  UserCheck,
  UserX,
  Pencil,
  Trash2,
  Check,
  X,
  AlertTriangle,
  UserMinus,
} from "lucide-react";
import { toast } from "sonner";

export default function PropertyRoomsTab({ property, onPropertyUpdate }) {
  const [addingRoom, setAddingRoom] = useState(false);
  const [roomsList, setRoomsList] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [editingRowId, setEditingRowId] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // Service users fetched from service_user_intake table
  const [serviceUsersOptions, setServiceUsersOptions] = useState([]);
  const [loadingServiceUsers, setLoadingServiceUsers] = useState(false);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedRoomForDelete, setSelectedRoomForDelete] = useState(null);
  const [deleteActionType, setDeleteActionType] = useState("unassign"); // "unassign" | "delete_room"
  const [confirmationInput, setConfirmationInput] = useState("");
  const [isProcessingDelete, setIsProcessingDelete] = useState(false);

  const roomCount = property?.rooms || 0;
  const propertyName = property?.name || property?.property_name || "";

  // Fetch service users from Supabase filtered by property_name
  const fetchPropertyServiceUsers = useCallback(async () => {
    if (!propertyName) return;
    setLoadingServiceUsers(true);

    try {
      const { data, error } = await supabase
        .from("service_user_intake")
        .select("id, service_user_name, status")
        .eq("property_name", propertyName);

      if (error) throw error;

      setServiceUsersOptions(data || []);
    } catch (err) {
      console.error("Failed to fetch property service users:", err);
      toast.error("Could not load service users for this property.");
    } finally {
      setLoadingServiceUsers(false);
    }
  }, [propertyName]);

  // Fetch property rooms and pad up to total allocated roomCount
  const fetchPropertyRooms = useCallback(async () => {
    if (!property?.id) return;
    setLoadingRooms(true);

    try {
      const { data: dbRooms, error } = await supabase
        .from("property_rooms")
        .select("*")
        .eq("property_id", property.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      const savedRoomsMap = new Map();
      (dbRooms || []).forEach((r) => {
        savedRoomsMap.set(r.room_name, r);
      });

      const fullRoomsList = Array.from({ length: roomCount }, (_, index) => {
        const roomNumber = index + 1;
        const expectedName = `Room ${roomNumber}`;

        const saved = savedRoomsMap.get(expectedName);

        if (saved) {
          return {
            id: saved.id,
            name: saved.room_name,
            serviceUserId: saved.service_user_id,
            serviceUser: saved.service_user_name || "Unassigned",
            status: saved.status || "Vacant",
            isOccupied: saved.status === "Occupied",
          };
        }

        return {
          id: `temp-room-${roomNumber}`,
          name: expectedName,
          serviceUserId: null,
          serviceUser: "Unassigned",
          status: "Vacant",
          isOccupied: false,
        };
      });

      setRoomsList(fullRoomsList);
    } catch (err) {
      console.error("Failed to fetch property rooms:", err);
      toast.error("Could not load allocated room list.");
    } finally {
      setLoadingRooms(false);
    }
  }, [property?.id, roomCount]);

  useEffect(() => {
    fetchPropertyServiceUsers();
    fetchPropertyRooms();
  }, [fetchPropertyServiceUsers, fetchPropertyRooms]);

  // Add room handler
  async function handleAddRoom() {
    if (!property?.id) return;
    setAddingRoom(true);

    const nextRoomCount = roomCount + 1;

    try {
      const { error } = await supabase
        .from("properties")
        .update({ rooms: nextRoomCount })
        .eq("id", property.id);

      if (error) throw error;

      if (onPropertyUpdate) {
        onPropertyUpdate((prev) => ({
          ...prev,
          rooms: nextRoomCount,
        }));
      }

      toast.success(`Room added. Total rooms allocated: ${nextRoomCount}`);
      fetchPropertyRooms();
    } catch (err) {
      console.error("Failed to add room:", err);
      toast.error(`Failed to add room: ${err.message}`);
    } finally {
      setAddingRoom(false);
    }
  }

  // Open the modal when clicking the delete icon
  function openDeleteDialog(room) {
    setSelectedRoomForDelete(room);
    setDeleteActionType(room.isOccupied ? "unassign" : "delete_room");
    setConfirmationInput("");
    setDeleteModalOpen(true);
  }

  // Execute confirmed deletion action
  async function handleConfirmDelete() {
    if (confirmationInput.trim() !== "DELETE" || !selectedRoomForDelete) return;

    setIsProcessingDelete(true);
    const roomId = selectedRoomForDelete.id;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(roomId);

    try {
      if (deleteActionType === "unassign") {
        // Clear assigned user, setting room to Vacant
        if (isUuid) {
          const { error } = await supabase
            .from("property_rooms")
            .update({
              service_user_id: null,
              service_user_name: "Unassigned",
              status: "Vacant",
            })
            .eq("id", roomId);

          if (error) throw error;
        }

        setRoomsList((prev) =>
          prev.map((r) =>
            r.id === roomId
              ? {
                  ...r,
                  serviceUserId: null,
                  serviceUser: "Unassigned",
                  status: "Vacant",
                  isOccupied: false,
                }
              : r
          )
        );

        toast.success(`Removed service user from ${selectedRoomForDelete.name}.`);
      } else {
        // Delete room entirely and decrement total count
        if (roomCount <= 0) return;
        const nextRoomCount = roomCount - 1;

        if (isUuid) {
          await supabase.from("property_rooms").delete().eq("id", roomId);
        }

        const { error } = await supabase
          .from("properties")
          .update({ rooms: nextRoomCount })
          .eq("id", property.id);

        if (error) throw error;

        if (onPropertyUpdate) {
          onPropertyUpdate((prev) => ({
            ...prev,
            rooms: nextRoomCount,
          }));
        }

        toast.success(`${selectedRoomForDelete.name} deleted successfully.`);
        fetchPropertyRooms();
      }

      setDeleteModalOpen(false);
      setSelectedRoomForDelete(null);
      setConfirmationInput("");
    } catch (err) {
      console.error("Failed to execute action:", err);
      toast.error(`Action failed: ${err.message}`);
    } finally {
      setIsProcessingDelete(false);
    }
  }

  // Inline edit functions
  function startEditing(room) {
    setEditingRowId(room.id);
    setEditFormData({
      name: room.name,
      serviceUserId: room.serviceUserId || null,
      serviceUser: room.serviceUser || "Unassigned",
      status: room.status || "Vacant",
    });
  }

  function cancelEditing() {
    setEditingRowId(null);
    setEditFormData({});
  }

  function handleServiceUserChange(val) {
    const isUnassigned = val === "unassigned";
    const selectedUser = serviceUsersOptions.find((su) => su.id === val);

    setEditFormData((prev) => ({
      ...prev,
      serviceUserId: isUnassigned ? null : val,
      serviceUser: isUnassigned ? "Unassigned" : selectedUser?.service_user_name || "Unassigned",
      status: isUnassigned ? "Vacant" : "Occupied",
    }));
  }

  async function saveEditing(roomId) {
    const isOccupied = editFormData.status === "Occupied";
    const serviceUserId = isOccupied && editFormData.serviceUserId ? editFormData.serviceUserId : null;
    const serviceUserName = isOccupied && editFormData.serviceUser ? editFormData.serviceUser : "Unassigned";
    const updatedRoomName = editFormData.name ? editFormData.name.trim() : "Room";

    const isExistingUuid =
      roomId &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(roomId);

    const payload = {
      property_id: property.id,
      room_name: updatedRoomName,
      service_user_id: serviceUserId,
      service_user_name: serviceUserName,
      status: editFormData.status || "Vacant",
    };

    if (isExistingUuid) {
      payload.id = roomId;
    }

    try {
      const { data, error } = await supabase
        .from("property_rooms")
        .upsert(payload, { onConflict: "property_id, room_name" })
        .select()
        .single();

      if (error) throw error;

      setRoomsList((prev) =>
        prev.map((room) =>
          room.id === roomId
            ? {
                ...room,
                id: data.id,
                name: data.room_name,
                serviceUserId: data.service_user_id,
                serviceUser: data.service_user_name,
                status: data.status,
                isOccupied: data.status === "Occupied",
              }
            : room
        )
      );

      setEditingRowId(null);
      setEditFormData({});
      toast.success("Room saved successfully.");
    } catch (err) {
      console.error("Failed to save room:", err);
      toast.error(`Failed to save: ${err.message}`);
    }
  }

  return (
    <Card className="p-6 space-y-6 border-border bg-card">
      {/* Tab Header & Action Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h3 className="font-bold text-foreground flex items-center gap-2 text-lg">
            <DoorClosed className="h-5 w-5 text-primary" /> Allocated Rooms
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Overview of room allocations, occupancy status, and service users.
          </p>
        </div>

        <Button
          onClick={handleAddRoom}
          disabled={addingRoom}
          className="flex items-center gap-2 font-bold bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {addingRoom ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Add Room
        </Button>
      </div>

      {/* Summary Banner */}
      <div className="bg-muted/40 p-5 rounded-xl border border-border flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Total Allocated Rooms
          </p>
          <p className="text-3xl font-extrabold text-foreground">{roomCount}</p>
        </div>
        <div className="p-3 bg-card rounded-lg border border-border shadow-sm">
          <DoorClosed className="h-6 w-6 text-muted-foreground opacity-70" />
        </div>
      </div>

      {/* Interactive Table Display */}
      {loadingRooms ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : roomCount > 0 ? (
        <div className="rounded-xl border border-border overflow-hidden bg-card shadow-sm">
          <Table>
            <TableHeader className="bg-muted/60">
              <TableRow>
                <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground">
                  Room Name
                </TableHead>
                <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground">
                  Service User Name
                </TableHead>
                <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground">
                  Occupancy
                </TableHead>
                <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roomsList.map((room) => {
                const isEditing = editingRowId === room.id;

                return (
                  <TableRow
                    key={room.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    {/* Room Name Column */}
                    <TableCell className="font-semibold text-foreground">
                      {isEditing ? (
                        <Input
                          value={editFormData.name || ""}
                          onChange={(e) =>
                            setEditFormData((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          className="h-8 max-w-32.5"
                        />
                      ) : (
                        room.name
                      )}
                    </TableCell>

                    {/* Service User Name Dropdown Column */}
                    <TableCell className="text-foreground">
                      {isEditing ? (
                        <Select
                          value={editFormData.serviceUserId || "unassigned"}
                          onValueChange={handleServiceUserChange}
                          disabled={loadingServiceUsers}
                        >
                          <SelectTrigger className="h-8 min-w-50">
                            <SelectValue placeholder="Select service user..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="unassigned">
                              <span className="italic text-muted-foreground">
                                Unassigned
                              </span>
                            </SelectItem>
                            {serviceUsersOptions.map((su) => (
                              <SelectItem key={su.id} value={su.id}>
                                {su.service_user_name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : room.serviceUser !== "Unassigned" ? (
                        <span className="font-medium text-foreground">
                          {room.serviceUser}
                        </span>
                      ) : (
                        <span className="text-muted-foreground italic text-xs">
                          Unassigned
                        </span>
                      )}
                    </TableCell>

                    {/* Status Column */}
                    <TableCell>
                      {isEditing ? (
                        <Select
                          value={editFormData.status || "Vacant"}
                          onValueChange={(val) =>
                            setEditFormData((prev) => ({
                              ...prev,
                              status: val,
                              serviceUserId:
                                val === "Vacant" ? null : prev.serviceUserId,
                              serviceUser:
                                val === "Vacant" ? "Unassigned" : prev.serviceUser,
                            }))
                          }
                        >
                          <SelectTrigger className="h-8 w-30">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Occupied">Occupied</SelectItem>
                            <SelectItem value="Vacant">Vacant</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge
                          variant={room.isOccupied ? "default" : "secondary"}
                          className={
                            room.isOccupied
                              ? "bg-emerald-600/10 text-emerald-600 border-emerald-600/20 dark:bg-emerald-500/20 dark:text-emerald-400"
                              : "bg-muted text-muted-foreground"
                          }
                        >
                          {room.status}
                        </Badge>
                      )}
                    </TableCell>

                    {/* Occupancy Indicator Column */}
                    <TableCell>
                      {(
                        isEditing
                          ? editFormData.status === "Occupied"
                          : room.isOccupied
                      ) ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <UserCheck className="h-4 w-4" /> Occupied
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <UserX className="h-4 w-4" /> Vacant
                        </span>
                      )}
                    </TableCell>

                    {/* Actions Column */}
                    <TableCell className="text-right">
                      {isEditing ? (
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => saveEditing(room.id)}
                            className="h-8 w-8 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={cancelEditing}
                            className="h-8 w-8 p-0 text-muted-foreground hover:bg-muted"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => startEditing(room)}
                            className="h-8 w-8 p-0 text-foreground hover:bg-accent"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openDeleteDialog(room)}
                            className="h-8 w-8 p-0 text-red-500 hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="text-center py-12 border-2 border-dashed border-border rounded-2xl bg-card/50">
          <DoorClosed className="mx-auto h-10 w-10 text-foreground opacity-20 mb-3" />
          <p className="text-sm font-medium text-muted-foreground">
            No rooms have been allocated to this property yet.
          </p>
        </div>
      )}

      {/* Delete / Unassign Confirmation Modal Dialog */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-md border-destructive/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-500 font-bold text-lg">
              <AlertTriangle className="h-5 w-5 text-red-500" /> Confirm Action
            </DialogTitle>
            <DialogDescription className="text-muted-foreground pt-1">
              Select an action for{" "}
              <strong className="text-red-500 font-bold underline">
                {selectedRoomForDelete?.name}
              </strong>
              .
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Select Action Radio Option */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-red-500">
                Select Desired Action
              </label>
              <div className="grid grid-cols-2 gap-3">
                {selectedRoomForDelete?.isOccupied && (
                  <button
                    type="button"
                    onClick={() => setDeleteActionType("unassign")}
                    className={`p-3 rounded-lg border text-left flex flex-col gap-1 transition-all ${
                      deleteActionType === "unassign"
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border hover:bg-muted/50"
                    }`}
                  >
                    <UserMinus className="h-4 w-4 text-primary mb-1" />
                    <span className="text-xs font-bold">Unassign User</span>
                    <span className="text-[11px] text-muted-foreground">
                      Remove service user and mark room as vacant.
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setDeleteActionType("delete_room")}
                  className={`p-3 rounded-lg border text-left flex flex-col gap-1 transition-all ${
                    !selectedRoomForDelete?.isOccupied ? "col-span-2" : ""
                  } ${
                    deleteActionType === "delete_room"
                      ? "border-destructive bg-destructive/10 ring-1 ring-destructive"
                      : "border-border hover:bg-muted/50"
                  }`}
                >
                  <Trash2 className="h-4 w-4 text-red-500 mb-1" />
                  <span className="text-xs font-bold text-red-500">
                    Delete Room
                  </span>
                  <span className="text-[11px] text-red-500/80 font-medium">
                    Completely remove this room and reduce total rooms count.
                  </span>
                </button>
              </div>
            </div>

            {/* Warning Callout & Confirmation Input */}
            <div className="space-y-3 pt-3 border-t border-border">
              <div className="bg-destructive/10 border border-destructive/20 p-3 rounded-lg">
                <p className="text-xs text-red-500 font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {deleteActionType === "unassign"
                    ? `Warning: This will unassign ${selectedRoomForDelete?.serviceUser || "the resident"} from this room.`
                    : `Warning: This will permanently remove ${selectedRoomForDelete?.name} and decrease total room allocations.`}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs text-red-500 font-medium">
                  Type <span className="font-mono font-bold underline">DELETE</span> below to confirm:
                </p>
                <Input
                  placeholder="Type DELETE to confirm"
                  value={confirmationInput}
                  onChange={(e) => setConfirmationInput(e.target.value)}
                  className="font-mono border-destructive/40 focus-visible:ring-destructive text-red-500 font-bold placeholder:text-muted-foreground/60"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={
                confirmationInput.trim() !== "DELETE" || isProcessingDelete
              }
              onClick={handleConfirmDelete}
              className="bg-red-700 text-white ml-5 hover:bg-destructive/90 font-bold"
            >
              {isProcessingDelete ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Confirm Action
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}