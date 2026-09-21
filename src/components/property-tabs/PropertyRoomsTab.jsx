// "use client";

// import { useState, useEffect, useCallback } from "react";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import { supabase } from "@/lib/superbase/client";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Input } from "@/components/ui/input";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import {
//   Loader2,
//   Plus,
//   DoorClosed,
//   UserCheck,
//   UserX,
//   Pencil,
//   Trash2,
//   Check,
//   X,
//   AlertTriangle,
//   UserMinus,
//   Calendar,
//   LogOut,
//   Building2,
//   Download,
//   FileText,
//   History,
// } from "lucide-react";
// import { toast } from "sonner";
// import { usePermissions } from "@/context/PermissionsContext";

// // Internal Download Occupancy Modal Component
// function DownloadOccupancyModal({ property, roomsList = [] }) {
//   const [open, setOpen] = useState(false);
//   const [loadingCurrent, setLoadingCurrent] = useState(false);
//   const [loadingHistory, setLoadingHistory] = useState(false);

//   const propertyName = property?.name || property?.property_name || "Property";

//   const drawKenleyHeader = (doc, titleText) => {
//     const GREEN_BG = [27, 94, 58];
//     const CREAM_BG = [253, 251, 247];
//     const TEXT_DARK = [30, 41, 59];

//     const pageWidth = doc.internal.pageSize.getWidth();
//     const pageHeight = doc.internal.pageSize.getHeight();

//     // Background Fill
//     doc.setFillColor(...CREAM_BG);
//     doc.rect(0, 0, pageWidth, pageHeight, "F");

//     // Header Banner
//     doc.setFillColor(...GREEN_BG);
//     doc.rect(0, 12, pageWidth, 18, "F");
//     doc.rect(14, 0, 48, 40, "F");

//     doc.setTextColor(255, 255, 255);
//     doc.setFont("serif", "normal");
//     doc.setFontSize(22);
//     doc.text("Kenley", 18, 16);
//     doc.setFontSize(20);
//     doc.text("Group", 18, 24);

//     doc.setFont("helvetica", "normal");
//     doc.setFontSize(5.5);
//     doc.text("HOMES WITH A HEARTBEAT", 18, 31);

//     // Document Title Elements
//     doc.setTextColor(...TEXT_DARK);
//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(16);
//     doc.text(propertyName.toUpperCase(), pageWidth / 2, 54, { align: "center" });

//     doc.setFont("helvetica", "normal");
//     doc.setFontSize(11);
//     doc.setTextColor(100, 116, 139);
//     doc.text(titleText, pageWidth / 2, 61, { align: "center" });

//     // Divider Line
//     doc.setDrawColor(...GREEN_BG);
//     doc.setLineWidth(0.8);
//     doc.line(14, 66, pageWidth - 14, 66);
//   };

//   const handleDownloadCurrentOccupancy = async () => {
//     setLoadingCurrent(true);

//     try {
//       if (!roomsList || roomsList.length === 0) {
//         toast.error("No current occupancy data available to download.");
//         setLoadingCurrent(false);
//         return;
//       }

//       const doc = new jsPDF({
//         orientation: "portrait",
//         unit: "mm",
//         format: "a4",
//       });

//       drawKenleyHeader(doc, "CURRENT OCCUPANCY REPORT");

//       const tableData = roomsList.map((room) => [
//         room.name || "—",
//         room.serviceUser && room.serviceUser !== "Unassigned"
//           ? room.serviceUser
//           : "Empty Room",
//         room.moveInDate
//           ? new Date(room.moveInDate).toLocaleDateString("en-GB")
//           : "—",
//       ]);

//       autoTable(doc, {
//         startY: 72,
//         margin: { left: 14, right: 14 },
//         head: [["Room Name", "Service User Name", "Move-In Date"]],
//         body: tableData,
//         theme: "plain",
//         headStyles: {
//           fillColor: [27, 94, 58],
//           textColor: [255, 255, 255],
//           fontStyle: "bold",
//           fontSize: 9,
//           halign: "left",
//         },
//         bodyStyles: {
//           textColor: [30, 41, 59],
//           fontSize: 8.5,
//           cellPadding: 3,
//         },
//         didDrawCell: (data) => {
//           doc.setDrawColor(226, 232, 240);
//           doc.setLineWidth(0.15);
//           doc.line(
//             data.cell.x,
//             data.cell.y + data.cell.height,
//             data.cell.x + data.cell.width,
//             data.cell.y + data.cell.height
//           );
//         },
//       });

//       doc.save(`${propertyName.replace(/\s+/g, "_")}_Current_Occupancy.pdf`);
//       toast.success("Current occupancy report downloaded.");
//       setOpen(false);
//     } catch (err) {
//       console.error("PDF generation failed:", err);
//       toast.error("Failed to generate PDF report.");
//     } finally {
//       setLoadingCurrent(false);
//     }
//   };

//   const handleDownloadHistory = async () => {
//     if (!property?.id) {
//       toast.error("Property ID missing.");
//       return;
//     }

//     setLoadingHistory(true);

//     try {
//       const { data: historyData, error } = await supabase
//         .from("room_occupancy_history")
//         .select(`
//           *,
//           property_rooms (
//             room_name
//           )
//         `)
//         .eq("property_id", property.id)
//         .order("move_out_date", { ascending: false });

//       if (error) throw error;

//       if (!historyData || historyData.length === 0) {
//         toast.error("No occupancy history records found for this property.");
//         setLoadingHistory(false);
//         return;
//       }

//       const doc = new jsPDF({
//         orientation: "portrait",
//         unit: "mm",
//         format: "a4",
//       });

//       drawKenleyHeader(doc, "OCCUPANCY HISTORY RECORD");

//       const tableData = historyData.map((row) => {
//         const resolvedRoomName =
//           row.room_name || row.property_rooms?.room_name || "Room (Deleted)";

//         let transferredTo = "N/A";
//         if (
//           row.departure_reason === "Transferred to Another Property" &&
//           row.notes
//         ) {
//           transferredTo = row.notes;
//         } else if (
//           row.departure_reason === "Transferred to Another Property"
//         ) {
//           transferredTo = "Transferred (Another Property)";
//         }

//         return [
//           resolvedRoomName,
//           row.service_user_name || "—",
//           row.move_in_date
//             ? new Date(row.move_in_date).toLocaleDateString("en-GB")
//             : "—",
//           row.move_out_date
//             ? new Date(row.move_out_date).toLocaleDateString("en-GB")
//             : "—",
//           row.departure_reason || "—",
//           transferredTo,
//         ];
//       });

//       autoTable(doc, {
//         startY: 72,
//         margin: { left: 14, right: 14 },
//         head: [
//           [
//             "Room Name",
//             "Service User",
//             "Move-In",
//             "Move-Out",
//             "Reason Out",
//             "Transferred To",
//           ],
//         ],
//         body: tableData,
//         theme: "plain",
//         headStyles: {
//           fillColor: [27, 94, 58],
//           textColor: [255, 255, 255],
//           fontStyle: "bold",
//           fontSize: 8.5,
//           halign: "left",
//         },
//         bodyStyles: {
//           textColor: [30, 41, 59],
//           fontSize: 8,
//           cellPadding: 2.5,
//         },
//         didDrawCell: (data) => {
//           doc.setDrawColor(226, 232, 240);
//           doc.setLineWidth(0.15);
//           doc.line(
//             data.cell.x,
//             data.cell.y + data.cell.height,
//             data.cell.x + data.cell.width,
//             data.cell.y + data.cell.height
//           );
//         },
//       });

//       doc.save(`${propertyName.replace(/\s+/g, "_")}_Occupancy_History.pdf`);
//       toast.success("Occupancy history report downloaded.");
//       setOpen(false);
//     } catch (err) {
//       console.error("Failed to fetch history:", err);
//       toast.error("Failed to generate history report.");
//     } finally {
//       setLoadingHistory(false);
//     }
//   };

//   return (
//     <>
//       <Button
//         onClick={() => setOpen(true)}
//         variant="outline"
//         className="flex items-center gap-2 font-bold border-border"
//       >
//         <Download className="h-4 w-4" />
//         Download Report
//       </Button>

//       <Dialog open={open} onOpenChange={setOpen}>
//         <DialogContent className="sm:max-w-md">
//           <DialogHeader>
//             <DialogTitle className="flex items-center gap-2 text-lg font-bold">
//               <Download className="h-5 w-5 text-primary" /> Download Property PDF
//             </DialogTitle>
//             <DialogDescription>
//               Select which report to generate for <strong>{propertyName}</strong>.
//             </DialogDescription>
//           </DialogHeader>

//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-4">
//             <button
//               type="button"
//               disabled={loadingCurrent || loadingHistory}
//               onClick={handleDownloadCurrentOccupancy}
//               className="p-4 rounded-xl border border-border bg-card hover:bg-muted/50 hover:border-primary/50 text-left transition-all flex flex-col items-start gap-2 disabled:opacity-50"
//             >
//               <div className="p-2 rounded-lg bg-emerald-600/10 text-emerald-600">
//                 {loadingCurrent ? (
//                   <Loader2 className="h-5 w-5 animate-spin" />
//                 ) : (
//                   <FileText className="h-5 w-5" />
//                 )}
//               </div>
//               <div>
//                 <p className="font-bold text-sm text-foreground">Current Occupancy</p>
//                 <p className="text-xs text-muted-foreground mt-0.5">
//                   Rooms, tenants, move-in dates & empty rooms.
//                 </p>
//               </div>
//             </button>

//             <button
//               type="button"
//               disabled={loadingCurrent || loadingHistory}
//               onClick={handleDownloadHistory}
//               className="p-4 rounded-xl border border-border bg-card hover:bg-muted/50 hover:border-primary/50 text-left transition-all flex flex-col items-start gap-2 disabled:opacity-50"
//             >
//               <div className="p-2 rounded-lg bg-amber-600/10 text-amber-600">
//                 {loadingHistory ? (
//                   <Loader2 className="h-5 w-5 animate-spin" />
//                 ) : (
//                   <History className="h-5 w-5" />
//                 )}
//               </div>
//               <div>
//                 <p className="font-bold text-sm text-foreground">Occupancy History</p>
//                 <p className="text-xs text-muted-foreground mt-0.5">
//                   Past tenant move-outs, reasons & transfers.
//                 </p>
//               </div>
//             </button>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </>
//   );
// }

// export default function PropertyRoomsTab({ property, onPropertyUpdate }) {
//   const { hasPermission } = usePermissions();
//   const canCreateRoom = hasPermission("rooms.create");
//   const canEditRoom = hasPermission("rooms.edit");
//   const canDeleteRoom = hasPermission("rooms.delete");
//   const [addingRoom, setAddingRoom] = useState(false);
//   const [roomsList, setRoomsList] = useState([]);
//   const [loadingRooms, setLoadingRooms] = useState(false);
//   const [editingRowId, setEditingRowId] = useState(null);
//   const [editFormData, setEditFormData] = useState({});

//   const [serviceUsersOptions, setServiceUsersOptions] = useState([]);
//   const [loadingServiceUsers, setLoadingServiceUsers] = useState(false);

//   // Property list state for transfer selection
//   const [allProperties, setAllProperties] = useState([]);
//   const [loadingProperties, setLoadingProperties] = useState(false);
//   const [targetPropertyId, setTargetPropertyId] = useState("");

//   // Destination room selection state
//   const [targetRooms, setTargetRooms] = useState([]);
//   const [targetRoomId, setTargetRoomId] = useState("");
//   const [loadingTargetRooms, setLoadingTargetRooms] = useState(false);

//   // Delete & Move-Out state
//   const [deleteModalOpen, setDeleteModalOpen] = useState(false);
//   const [selectedRoomForDelete, setSelectedRoomForDelete] = useState(null);
//   const [deleteActionType, setDeleteActionType] = useState("unassign");
//   const [confirmationInput, setConfirmationInput] = useState("");
//   const [isProcessingDelete, setIsProcessingDelete] = useState(false);

//   // Move-out tracking form state
//   const [moveOutDate, setMoveOutDate] = useState(
//     new Date().toISOString().split("T")[0],
//   );
//   const [departureReason, setDepartureReason] = useState("Independent Living");
//   const [departureNotes, setDepartureNotes] = useState("");

//   const roomCount = property?.rooms || 0;
//   const propertyName = property?.name || property?.property_name || "";

//   // Fetch target property rooms when targetPropertyId changes
//   useEffect(() => {
//     if (!targetPropertyId || departureReason !== "Transferred to Another Property") {
//       setTargetRooms([]);
//       setTargetRoomId("");
//       return;
//     }

//     async function fetchTargetPropertyRooms() {
//       setLoadingTargetRooms(true);
//       setTargetRoomId("");
//       try {
//         const targetProp = allProperties.find(
//           (p) => String(p.id) === String(targetPropertyId)
//         );
//         const totalRooms = targetProp?.rooms || 0;

//         // Fetch saved rooms from database for the target property
//         const { data: dbRooms, error } = await supabase
//           .from("property_rooms")
//           .select("*")
//           .eq("property_id", targetPropertyId)
//           .order("created_at", { ascending: true });

//         if (error) throw error;

//         const safeDbRooms = dbRooms || [];

//         // Build array of rooms matching target property total count
//         const availableRooms = [];
//         for (let index = 0; index < totalRooms; index++) {
//           const roomNumber = index + 1;
//           const saved = safeDbRooms[index];

//           if (saved) {
//             // Check if room is free
//             if (!saved.service_user_id) {
//               availableRooms.push({
//                 id: saved.id,
//                 name: saved.room_name || `Room ${roomNumber}`,
//                 isDbRoom: true,
//               });
//             }
//           } else {
//             // Virtual/unallocated slot is free
//             availableRooms.push({
//               id: `virtual-room-${roomNumber}`,
//               name: `Room ${roomNumber}`,
//               isDbRoom: false,
//               roomNumber: roomNumber,
//             });
//           }
//         }

//         setTargetRooms(availableRooms);
//       } catch (err) {
//         console.error("Failed to fetch destination property rooms:", err);
//         toast.error("Could not load rooms for the selected destination property.");
//       } finally {
//         setLoadingTargetRooms(false);
//       }
//     }

//     fetchTargetPropertyRooms();
//   }, [targetPropertyId, departureReason, allProperties]);

//   // Fetch all available properties for the transfer dropdown
//   const fetchAllProperties = useCallback(async () => {
//     setLoadingProperties(true);
//     try {
//       const { data, error } = await supabase
//         .from("properties")
//         .select("*")
//         .order("created_at", { ascending: true });

//       if (error) throw error;
//       setAllProperties(data || []);
//     } catch (err) {
//       console.error("Failed to fetch all properties:", err);
//     } finally {
//       setLoadingProperties(false);
//     }
//   }, []);

//   const fetchPropertyServiceUsers = useCallback(async () => {
//     if (!propertyName) return;
//     setLoadingServiceUsers(true);

//     try {
//       const { data, error } = await supabase
//         .from("service_user_intake")
//         .select("id, service_user_name, status")
//         .eq("property_id", property.id);

//       if (error) throw error;
//       setServiceUsersOptions(data || []);
//     } catch (err) {
//       console.error("Failed to fetch property service users:", err);
//       toast.error("Could not load service users for this property.");
//     } finally {
//       setLoadingServiceUsers(false);
//     }
//   }, [propertyName]);

//   const fetchPropertyRooms = useCallback(async () => {
//     if (!property?.id) return;
//     setLoadingRooms(true);

//     try {
//       const { data: dbRooms, error } = await supabase
//         .from("property_rooms")
//         .select("*")
//         .eq("property_id", property.id)
//         .order("created_at", { ascending: true });

//       if (error) throw error;

//       const safeDbRooms = dbRooms || [];

//       const fullRoomsList = Array.from({ length: roomCount }, (_, index) => {
//         const roomNumber = index + 1;
//         const saved = safeDbRooms[index];

//         if (saved) {
//           return {
//             id: saved.id,
//             name: saved.room_name || `Room ${roomNumber}`,
//             serviceUserId: saved.service_user_id ?? null,
//             serviceUser: saved.service_user_name || "Unassigned",
//             status: saved.status || null,
//             moveInDate: saved.move_in_date || null,
//           };
//         }

//         return {
//           id: `temp-room-${roomNumber}`,
//           name: `Room ${roomNumber}`,
//           serviceUserId: null,
//           serviceUser: "Unassigned",
//           status: null,
//           moveInDate: null,
//         };
//       });

//       setRoomsList(fullRoomsList);
//     } catch (err) {
//       console.error("Failed to fetch property rooms:", err);
//       toast.error("Could not load allocated room list.");
//     } finally {
//       setLoadingRooms(false);
//     }
//   }, [property?.id, roomCount]);

//   useEffect(() => {
//     fetchPropertyServiceUsers();
//     fetchPropertyRooms();
//     fetchAllProperties();
//   }, [fetchPropertyServiceUsers, fetchPropertyRooms, fetchAllProperties]);

//   const getRoomOccupancyStatus = (serviceUserId, savedStatus) => {
//     if (!serviceUserId) return "Vacant";
    
//     const user = serviceUsersOptions.find((su) => su.id == serviceUserId);
//     if (user?.status) return user.status;
//     if (savedStatus) return savedStatus;
    
//     return "Unassigned";
//   };

//   async function handleAddRoom() {
//     if (!property?.id) return;
//     setAddingRoom(true);
//     const nextRoomCount = roomCount + 1;

//     try {
//       const { error } = await supabase
//         .from("properties")
//         .update({ rooms: nextRoomCount })
//         .eq("id", property.id);

//       if (error) throw error;

//       if (onPropertyUpdate) {
//         onPropertyUpdate((prev) => ({ ...prev, rooms: nextRoomCount }));
//       }

//       toast.success(`Room added. Total rooms allocated: ${nextRoomCount}`);
//       fetchPropertyRooms();
//     } catch (err) {
//       console.error("Failed to add room:", err);
//       toast.error(`Failed to add room: ${err.message}`);
//     } finally {
//       setAddingRoom(false);
//     }
//   }

//   function openDeleteDialog(room) {
//     const isOccupied = room.serviceUserId !== null;
//     setSelectedRoomForDelete({ ...room, isOccupied });
//     setDeleteActionType(isOccupied ? "unassign" : "delete_room");
//     setConfirmationInput("");
//     setMoveOutDate(new Date().toISOString().split("T")[0]);
//     setDepartureReason("Independent Living");
//     setTargetPropertyId("");
//     setTargetRoomId("");
//     setDepartureNotes("");
//     setDeleteModalOpen(true);
//   }

//   async function handleConfirmDelete() {
//     let requiredWord = "DELETE";
//     if (deleteActionType === "unassign") {
//       requiredWord =
//         departureReason === "Transferred to Another Property"
//           ? "MOVE OUT"
//           : "LEFT";
//     }

//     if (
//       confirmationInput.trim().toUpperCase() !== requiredWord ||
//       !selectedRoomForDelete
//     ) {
//       return;
//     }

//     if (
//       deleteActionType === "unassign" &&
//       departureReason === "Transferred to Another Property"
//     ) {
//       if (!targetPropertyId) {
//         toast.error("Please select a target property for transfer.");
//         return;
//       }
//       if (!targetRoomId) {
//         toast.error("Please select an available room at the destination property.");
//         return;
//       }
//     }

//     setIsProcessingDelete(true);
//     const roomId = selectedRoomForDelete.id;
//     const isUuid =
//       /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
//         roomId,
//       );

//     try {
//       let selectedTargetProp = null;
//       let selectedTargetRoom = null;

//       if (departureReason === "Transferred to Another Property") {
//         selectedTargetProp = allProperties.find(
//           (p) => String(p.id) === String(targetPropertyId),
//         );
//         selectedTargetRoom = targetRooms.find(
//           (r) => String(r.id) === String(targetRoomId)
//         );
//       }

//       // --- ACTION A: MOVE OUT / UNASSIGN USER ---
//       if (deleteActionType === "unassign") {
//         if (selectedRoomForDelete.isOccupied) {
//           const targetPropName = selectedTargetProp
//             ? selectedTargetProp.name || selectedTargetProp.property_name
//             : "";
//           const targetRoomName = selectedTargetRoom ? selectedTargetRoom.name : "";

//           const transferNote = selectedTargetProp
//             ? `Transferred to ${targetPropName} (${targetRoomName}). ${departureNotes}`.trim()
//             : departureNotes;

//           // 1. Log move-out into history table
//           const historyPayload = {
//             property_id: property.id,
//             organisation_id: property.organisation_id,
//             room_id: isUuid ? roomId : null,
//             service_user_id: selectedRoomForDelete.serviceUserId || null,
//             service_user_name: selectedRoomForDelete.serviceUser || "Unassigned",
//             move_in_date:
//               selectedRoomForDelete.moveInDate ||
//               new Date().toISOString().split("T")[0],
//             move_out_date: moveOutDate,
//             departure_reason: departureReason,
//             notes: transferNote || null,
//           };

//           const { error: historyError } = await supabase
//             .from("room_occupancy_history")
//             .insert([historyPayload]);

//           if (historyError) {
//             console.error("History Insertion Error:", historyError);
//             throw new Error(`History log failed: ${historyError.message}`);
//           }

//           // 2. Update service user intake status or property location
//           if (
//             departureReason === "Independent Living" ||
//             departureReason === "Evicted / Notice" ||
//             departureReason === "Other"
//           ) {
//             const { error: intakeError } = await supabase
//               .from("service_user_intake")
//               .update({ status: "Inactive", property_id: null })
//               .eq("id", selectedRoomForDelete.serviceUserId);

//             if (intakeError) console.error("Service user intake update error:", intakeError);
//           } else if (
//             departureReason === "Transferred to Another Property" &&
//             selectedTargetProp
//           ) {
//             const { error: intakeError } = await supabase
//               .from("service_user_intake")
//               .update({ property_id: selectedTargetProp.id })
//               .eq("id", selectedRoomForDelete.serviceUserId);

//             if (intakeError) console.error("Service user intake update error:", intakeError);

//             // Assign service user to selected destination room
//             if (selectedTargetRoom) {
//               if (selectedTargetRoom.isDbRoom) {
//                 const { error: assignError } = await supabase
//                   .from("property_rooms")
//                   .update({
//                     service_user_id: selectedRoomForDelete.serviceUserId,
//                     service_user_name: selectedRoomForDelete.serviceUser,
//                     status: "Active",
//                     move_in_date: moveOutDate,
//                   })
//                   .eq("id", selectedTargetRoom.id);

//                 if (assignError) console.error("Destination room update error:", assignError);
//               } else {
//                 const { error: assignError } = await supabase
//                   .from("property_rooms")
//                   .insert([{
//                     property_id: selectedTargetProp.id,
//                     room_name: selectedTargetRoom.name,
//                     service_user_id: selectedRoomForDelete.serviceUserId,
//                     service_user_name: selectedRoomForDelete.serviceUser,
//                     status: "Active",
//                     move_in_date: moveOutDate,
//                   }]);

//                 if (assignError) console.error("Destination room insert error:", assignError);
//               }
//             }
//           }
//         }

//         // 3. Delete the record from property_rooms without touching properties.rooms count
//         if (isUuid) {
//           const { error: roomDeleteError } = await supabase
//             .from("property_rooms")
//             .delete()
//             .eq("id", roomId);

//           if (roomDeleteError) throw roomDeleteError;
//         }

//         toast.success(
//           `Logged move-out and removed entry from property_rooms. Total property rooms count remains intact.`,
//         );
//       }

//       // --- ACTION B: HARD DELETE ROOM & REDUCE ALLOCATED COUNT ---
//       else if (deleteActionType === "delete_room") {
//         if (isUuid) {
//           const { error: roomDeleteError } = await supabase
//             .from("property_rooms")
//             .delete()
//             .eq("id", roomId);

//           if (roomDeleteError) throw roomDeleteError;
//         }

//         // Decrement overall property room count
//         if (roomCount > 0) {
//           const nextRoomCount = roomCount - 1;
//           const { error: propUpdateError } = await supabase
//             .from("properties")
//             .update({ rooms: nextRoomCount })
//             .eq("id", property.id);

//           if (propUpdateError) throw propUpdateError;

//           if (onPropertyUpdate) {
//             onPropertyUpdate((prev) => ({ ...prev, rooms: nextRoomCount }));
//           }
//         }

//         toast.success(`Deleted ${selectedRoomForDelete.name} and reduced room allocation.`);
//       }

//       setDeleteModalOpen(false);
//       setSelectedRoomForDelete(null);
//       setConfirmationInput("");
//       fetchPropertyRooms();
//       fetchPropertyServiceUsers();
//     } catch (err) {
//       console.error("Failed to execute move-out action:", err);
//       toast.error(`Action failed: ${err.message}`);
//     } finally {
//       setIsProcessingDelete(false);
//     }
//   }

//   function startEditing(room) {
//     setEditingRowId(room.id);
//     setEditFormData({
//       name: room.name,
//       serviceUserId: room.serviceUserId || null,
//       serviceUser: room.serviceUser || "Unassigned",
//       status: room.status || null,
//       moveInDate: room.moveInDate || new Date().toISOString().split("T")[0],
//     });
//   }

//   function cancelEditing() {
//     setEditingRowId(null);
//     setEditFormData({});
//   }

//   function handleServiceUserChange(val) {
//     const isUnassigned = val === "unassigned";
//     const selectedUser = serviceUsersOptions.find((su) => su.id == val);

//     setEditFormData((prev) => ({
//       ...prev,
//       serviceUserId: isUnassigned ? null : val,
//       serviceUser: isUnassigned
//         ? "Unassigned"
//         : selectedUser?.service_user_name || "Unassigned",
//       status: isUnassigned ? null : selectedUser?.status || "Unassigned",
//       moveInDate: isUnassigned
//         ? null
//         : prev.moveInDate || new Date().toISOString().split("T")[0],
//     }));
//   }

//   async function saveEditing(roomId) {
//     const updatedRoomName = editFormData.name
//       ? editFormData.name.trim()
//       : "Room";
//     const isExistingUuid =
//       roomId &&
//       /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
//         roomId,
//       );

//     const payload = {
//       property_id: property.id,
//       organisation_id: property.organisation_id,
//       room_name: updatedRoomName,
//       service_user_id: editFormData.serviceUserId || null,
//       service_user_name: editFormData.serviceUserId
//         ? editFormData.serviceUser
//         : "Unassigned",
//       status: editFormData.serviceUserId ? editFormData.status : null,
//       move_in_date: editFormData.serviceUserId ? editFormData.moveInDate : null,
//     };

//     try {
//       let savedData;

//       if (isExistingUuid) {
//         const { data, error } = await supabase
//           .from("property_rooms")
//           .update(payload)
//           .eq("id", roomId)
//           .select()
//           .single();

//         if (error) throw error;
//         savedData = data;
//       } else {
//         const { data, error } = await supabase
//           .from("property_rooms")
//           .insert(payload)
//           .select()
//           .single();

//         if (error) throw error;
//         savedData = data;
//       }

//       setRoomsList((prev) =>
//         prev.map((room) =>
//           room.id === roomId
//             ? {
//                 ...room,
//                 id: savedData.id,
//                 name: savedData.room_name,
//                 serviceUserId: savedData.service_user_id,
//                 serviceUser: savedData.service_user_name,
//                 status: savedData.status,
//                 moveInDate: savedData.move_in_date,
//               }
//             : room,
//         ),
//       );

//       setEditingRowId(null);
//       setEditFormData({});
//       toast.success("Room allocation saved successfully.");
//     } catch (err) {
//       console.error("Failed to save room:", err);
//       toast.error(`Failed to save: ${err.message}`);
//     }
//   }

//   const renderStatusBadge = (status) => {
//     const statusLower = status?.toLowerCase();

//     switch (statusLower) {
//       case "active":
//         return (
//           <Badge className="bg-emerald-600/10 text-emerald-600 border border-emerald-600/20 dark:bg-emerald-500/20 dark:text-emerald-400">
//             Active
//           </Badge>
//         );
//       case "pending":
//         return (
//           <Badge className="bg-amber-600/10 text-amber-600 border border-amber-600/20 dark:bg-amber-500/20 dark:text-amber-400">
//             Pending
//           </Badge>
//         );
//       case "inactive":
//         return (
//           <Badge className="bg-rose-600/10 text-rose-600 border border-rose-600/20 dark:bg-rose-500/20 dark:text-rose-400">
//             Inactive
//           </Badge>
//         );
//       case "unassigned":
//         return (
//           <Badge variant="outline" className="text-muted-foreground border-border">
//             Unassigned
//           </Badge>
//         );
//       default:
//         return <Badge variant="secondary">Vacant</Badge>;
//     }
//   };

//   return (
//     <Card className="p-6 space-y-6 border-border bg-card">
//       <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-4">
//         <div>
//           <h3 className="font-bold text-foreground flex items-center gap-2 text-lg">
//             <DoorClosed className="h-5 w-5 text-primary" /> Allocated Rooms
//           </h3>
//           <p className="text-xs text-muted-foreground mt-1">
//             Overview of room allocations, move-in dates, and service users.
//           </p>
//         </div>

//         <div className="flex items-center gap-2">
//           <DownloadOccupancyModal property={property} roomsList={roomsList} />
//           {canCreateRoom && <Button
//             onClick={handleAddRoom}
//             disabled={addingRoom}
//             className="flex items-center gap-2 font-bold bg-primary text-primary-foreground hover:bg-primary/90"
//           >
//             {addingRoom ? (
//               <Loader2 className="h-4 w-4 animate-spin" />
//             ) : (
//               <Plus className="h-4 w-4" />
//             )}
//             Add Room
//           </Button>}
//         </div>
//       </div>

//       <div className="bg-muted/40 p-5 rounded-xl border border-border flex items-center justify-between">
//         <div className="space-y-1">
//           <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
//             Total Allocated Rooms
//           </p>
//           <p className="text-3xl font-extrabold text-foreground">{roomCount}</p>
//         </div>
//         <div className="p-3 bg-card rounded-lg border border-border shadow-sm">
//           <DoorClosed className="h-6 w-6 text-muted-foreground opacity-70" />
//         </div>
//       </div>

//       {loadingRooms ? (
//         <div className="flex items-center justify-center py-12">
//           <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
//         </div>
//       ) : roomCount > 0 ? (
//         <div className="rounded-xl border border-border overflow-hidden bg-card shadow-sm">
//           <Table>
//             <TableHeader className="bg-muted/60">
//               <TableRow>
//                 <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground">
//                   Room Name
//                 </TableHead>
//                 <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground">
//                   Service User Name
//                 </TableHead>
//                 <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground">
//                   Move-In Date
//                 </TableHead>
//                 <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground">
//                   Status
//                 </TableHead>
//                 <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground">
//                   Occupancy
//                 </TableHead>
//                 <TableHead className="font-bold uppercase text-[11px] tracking-wider text-muted-foreground text-right">
//                   Actions
//                 </TableHead>
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               {roomsList.map((room) => {
//                 const isEditing = editingRowId === room.id;
//                 const currentServiceUserId = isEditing
//                   ? editFormData.serviceUserId
//                   : room.serviceUserId;

//                 const currentStatus = isEditing
//                   ? editFormData.status
//                   : getRoomOccupancyStatus(room.serviceUserId, room.status);

//                 const isOccupied = Boolean(currentServiceUserId);

//                 return (
//                   <TableRow
//                     key={room.id}
//                     className="hover:bg-muted/30 transition-colors"
//                   >
//                     <TableCell className="font-semibold text-foreground">
//                       {isEditing ? (
//                         <Input
//                           value={editFormData.name || ""}
//                           onChange={(e) =>
//                             setEditFormData((prev) => ({
//                               ...prev,
//                               name: e.target.value,
//                             }))
//                           }
//                           className="h-8 max-w-32.5"
//                         />
//                       ) : (
//                         room.name
//                       )}
//                     </TableCell>

//                     <TableCell className="text-foreground">
//                       {isEditing ? (
//                         <Select
//                           value={
//                             editFormData.serviceUserId
//                               ? String(editFormData.serviceUserId)
//                               : "unassigned"
//                           }
//                           onValueChange={handleServiceUserChange}
//                           disabled={loadingServiceUsers}
//                         >
//                           <SelectTrigger className="h-8 min-w-50">
//                             <SelectValue placeholder="Select service user..." />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="unassigned">
//                               <span className="italic text-muted-foreground">
//                                 Unassigned
//                               </span>
//                             </SelectItem>
//                             {serviceUsersOptions.map((su) => (
//                               <SelectItem key={su.id} value={String(su.id)}>
//                                 {su.service_user_name} ({su.status || "Unassigned"})
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       ) : room.serviceUser !== "Unassigned" ? (
//                         <span className="font-medium text-foreground">
//                           {room.serviceUser}
//                         </span>
//                       ) : (
//                         <span className="text-muted-foreground italic text-xs">
//                           Unassigned
//                         </span>
//                       )}
//                     </TableCell>

//                     <TableCell>
//                       {isEditing ? (
//                         editFormData.serviceUserId ? (
//                           <Input
//                             type="date"
//                             value={editFormData.moveInDate || ""}
//                             onChange={(e) =>
//                               setEditFormData((prev) => ({
//                                 ...prev,
//                                 moveInDate: e.target.value,
//                               }))
//                             }
//                             className="h-8 w-36"
//                           />
//                         ) : (
//                           <span className="text-muted-foreground text-xs">
//                             —
//                           </span>
//                         )
//                       ) : room.moveInDate ? (
//                         <span className="text-xs font-medium flex items-center gap-1.5 text-foreground">
//                           <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
//                           {new Date(room.moveInDate).toLocaleDateString(
//                             "en-GB",
//                           )}
//                         </span>
//                       ) : (
//                         <span className="text-muted-foreground text-xs">—</span>
//                       )}
//                     </TableCell>

//                     <TableCell>{renderStatusBadge(currentStatus)}</TableCell>

//                     <TableCell>
//                       {isOccupied ? (
//                         <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
//                           <UserCheck className="h-4 w-4" /> Occupied
//                         </span>
//                       ) : (
//                         <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
//                           <UserX className="h-4 w-4" /> Vacant
//                         </span>
//                       )}
//                     </TableCell>

//                     <TableCell className="text-right">
//                       {isEditing ? (
//                         <div className="flex items-center justify-end gap-1">
//                           <Button
//                             size="sm"
//                             variant="ghost"
//                             onClick={() => saveEditing(room.id)}
//                             className="h-8 w-8 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
//                           >
//                             <Check className="h-4 w-4" />
//                           </Button>
//                           <Button
//                             size="sm"
//                             variant="ghost"
//                             onClick={cancelEditing}
//                             className="h-8 w-8 p-0 text-muted-foreground hover:bg-muted"
//                           >
//                             <X className="h-4 w-4" />
//                           </Button>
//                         </div>
//                       ) : (
//                         <div className="flex items-center justify-end gap-1">
//                           {canEditRoom && <Button
//                             size="sm"
//                             variant="ghost"
//                             onClick={() => startEditing(room)}
//                             className="h-8 w-8 p-0 text-foreground hover:bg-accent"
//                           >
//                             <Pencil className="h-4 w-4" />
//                           </Button>}
//                           {canDeleteRoom && <Button
//                             size="sm"
//                             variant="ghost"
//                             onClick={() => openDeleteDialog(room)}
//                             className="h-8 w-8 p-0 text-red-500 hover:bg-destructive/10"
//                           >
//                             <Trash2 className="h-4 w-4 text-red-500" />
//                           </Button>}
//                         </div>
//                       )}
//                     </TableCell>
//                   </TableRow>
//                 );
//               })}
//             </TableBody>
//           </Table>
//         </div>
//       ) : (
//         <div className="text-center py-12 border-2 border-dashed border-border rounded-2xl bg-card/50">
//           <DoorClosed className="mx-auto h-10 w-10 text-foreground opacity-20 mb-3" />
//           <p className="text-sm font-medium text-muted-foreground">
//             No rooms have been allocated to this property yet.
//           </p>
//         </div>
//       )}

//       {/* Delete / Move-Out / Transfer Confirmation Modal Dialog */}
//       <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
//         <DialogContent className="sm:max-w-md border-destructive/20">
//           <DialogHeader>
//             <DialogTitle className="flex items-center gap-2 text-red-500 font-bold text-lg">
//               <AlertTriangle className="h-5 w-5 text-red-500" /> Confirm Action
//             </DialogTitle>
//             <DialogDescription className="text-muted-foreground pt-1">
//               Select an action for{" "}
//               <strong className="text-red-500 font-bold underline">
//                 {selectedRoomForDelete?.name}
//               </strong>
//               .
//             </DialogDescription>
//           </DialogHeader>

//           <div className="space-y-4 py-2">
//             {/* Action Selector Cards */}
//             <div className="space-y-2">
//               <label className="text-xs font-bold uppercase tracking-wider text-red-500">
//                 Select Desired Action
//               </label>
//               <div className="grid grid-cols-2 gap-3">
//                 {selectedRoomForDelete?.isOccupied && (
//                   <button
//                     type="button"
//                     onClick={() => setDeleteActionType("unassign")}
//                     className={`p-3 rounded-lg border text-left flex flex-col gap-1 transition-all ${
//                       deleteActionType === "unassign"
//                         ? "border-primary bg-primary/5 ring-1 ring-primary"
//                         : "border-border hover:bg-muted/50"
//                     }`}
//                   >
//                     <UserMinus className="h-4 w-4 text-primary mb-1" />
//                     <span className="text-xs font-bold">Log Move-Out</span>
//                     <span className="text-[11px] text-muted-foreground">
//                       Remove from property_rooms & log departure.
//                     </span>
//                   </button>
//                 )}

//                 <button
//                   type="button"
//                   onClick={() => setDeleteActionType("delete_room")}
//                   className={`p-3 rounded-lg border text-left flex flex-col gap-1 transition-all ${
//                     !selectedRoomForDelete?.isOccupied ? "col-span-2" : ""
//                   } ${
//                     deleteActionType === "delete_room"
//                       ? "border-destructive bg-destructive/10 ring-1 ring-destructive"
//                       : "border-border hover:bg-muted/50"
//                   }`}
//                 >
//                   <Trash2 className="h-4 w-4 text-red-500 mb-1" />
//                   <span className="text-xs font-bold text-red-500">
//                     Delete Room & Reduce Count
//                   </span>
//                   <span className="text-[11px] text-red-500/80 font-medium">
//                     Remove room and decrease total allocated count in property.
//                   </span>
//                 </button>
//               </div>
//             </div>

//             {/* Move-Out & Transfer Form Options */}
//             {selectedRoomForDelete?.isOccupied &&
//               deleteActionType === "unassign" && (
//                 <div className="p-3 bg-muted/50 rounded-lg border border-border space-y-3">
//                   <p className="text-xs font-bold flex items-center gap-1.5 text-foreground">
//                     <LogOut className="h-4 w-4 text-primary" /> Move-Out Details
//                   </p>
//                   <div className="grid grid-cols-2 gap-3">
//                     <div className="space-y-1">
//                       <label className="text-[11px] font-semibold text-muted-foreground">
//                         Move-Out Date
//                       </label>
//                       <Input
//                         type="date"
//                         value={moveOutDate}
//                         onChange={(e) => setMoveOutDate(e.target.value)}
//                         className="h-8 text-xs"
//                       />
//                     </div>
//                     <div className="space-y-1">
//                       <label className="text-[11px] font-semibold text-muted-foreground">
//                         Departure Reason
//                       </label>
//                       <Select
//                         value={departureReason}
//                         onValueChange={(val) => {
//                           setDepartureReason(val);
//                           setConfirmationInput("");
//                         }}
//                       >
//                         <SelectTrigger className="h-8 text-xs">
//                           <SelectValue />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="Independent Living">
//                             Independent Living
//                           </SelectItem>
//                           <SelectItem value="Transferred to Another Property">
//                             Transferred to Another Property
//                           </SelectItem>
//                           <SelectItem value="Evicted / Notice">
//                             Evicted / Notice
//                           </SelectItem>
//                           <SelectItem value="Other">Other</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                   </div>

//                   {/* Conditional Target Property & Available Room Selection */}
//                   {departureReason === "Transferred to Another Property" && (
//                     <div className="space-y-3 pt-2 border-t border-border/60">
//                       <div className="space-y-1">
//                         <label className="text-[11px] font-semibold text-primary flex items-center gap-1">
//                           <Building2 className="h-3.5 w-3.5" /> Destination Property
//                         </label>
//                         <Select
//                           value={targetPropertyId}
//                           onValueChange={setTargetPropertyId}
//                           disabled={loadingProperties}
//                         >
//                           <SelectTrigger className="h-8 text-xs border-primary/40 focus:ring-primary">
//                             <SelectValue placeholder="Select target property..." />
//                           </SelectTrigger>
//                           <SelectContent>
//                             {allProperties
//                               .filter((p) => String(p.id) !== String(property?.id))
//                               .map((p) => (
//                                 <SelectItem key={p.id} value={String(p.id)}>
//                                   {p.name || p.property_name} ({p.rooms || 0} Rooms)
//                                 </SelectItem>
//                               ))}
//                           </SelectContent>
//                         </Select>
//                       </div>

//                       {/* Available Room Dropdown */}
//                       {targetPropertyId && (
//                         <div className="space-y-1">
//                           <label className="text-[11px] font-semibold text-primary flex items-center gap-1">
//                             <DoorClosed className="h-3.5 w-3.5" /> Destination Available Room
//                           </label>
//                           {loadingTargetRooms ? (
//                             <div className="flex items-center gap-2 text-xs text-muted-foreground py-1">
//                               <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking available rooms...
//                             </div>
//                           ) : targetRooms.length > 0 ? (
//                             <Select
//                               value={targetRoomId}
//                               onValueChange={setTargetRoomId}
//                             >
//                               <SelectTrigger className="h-8 text-xs border-primary/40 focus:ring-primary">
//                                 <SelectValue placeholder="Select an available room..." />
//                               </SelectTrigger>
//                               <SelectContent>
//                                 {targetRooms.map((room) => (
//                                   <SelectItem key={room.id} value={String(room.id)}>
//                                     {room.name} (Vacant)
//                                   </SelectItem>
//                                 ))}
//                               </SelectContent>
//                             </Select>
//                           ) : (
//                             <p className="text-[11px] text-amber-600 font-medium">
//                               No free rooms available in this property.
//                             </p>
//                           )}
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               )}

//             {/* Dynamic Confirmation Area */}
//             {(() => {
//               let requiredWord = "DELETE";
//               if (deleteActionType === "unassign") {
//                 requiredWord =
//                   departureReason === "Transferred to Another Property"
//                     ? "MOVE OUT"
//                     : "LEFT";
//               }

//               const isInputValid =
//                 confirmationInput.trim().toUpperCase() === requiredWord;

//               return (
//                 <div className="space-y-3 pt-3 border-t border-border">
//                   <div className="bg-destructive/10 border border-destructive/20 p-3 rounded-lg">
//                     <p className="text-xs text-red-500 font-semibold flex items-center gap-1.5">
//                       <AlertTriangle className="h-4 w-4 shrink-0" />
//                       {deleteActionType === "unassign"
//                         ? `Warning: This will log move-out history and delete the room row in property_rooms table.`
//                         : `Warning: This will permanently remove ${selectedRoomForDelete?.name} and decrease total room allocations.`}
//                     </p>
//                   </div>

//                   <div className="space-y-1.5">
//                     <p className="text-xs text-red-500 font-medium">
//                       Type{" "}
//                       <span className="font-mono font-bold underline">
//                         {requiredWord}
//                       </span>{" "}
//                       below to confirm:
//                     </p>
//                     <Input
//                       placeholder={`Type ${requiredWord} to confirm`}
//                       value={confirmationInput}
//                       onChange={(e) => setConfirmationInput(e.target.value)}
//                       className="font-mono border-destructive/40 focus-visible:ring-destructive text-red-500 font-bold placeholder:text-muted-foreground/60"
//                     />
//                   </div>

//                   <DialogFooter className="gap-2 sm:gap-0 pt-2">
//                     <Button
//                       type="button"
//                       variant="outline"
//                       onClick={() => setDeleteModalOpen(false)}
//                     >
//                       Cancel
//                     </Button>
//                     <Button
//                       type="button"
//                       variant="destructive"
//                       disabled={
//                         !isInputValid ||
//                         isProcessingDelete ||
//                         (deleteActionType === "unassign" &&
//                           departureReason ===
//                             "Transferred to Another Property" &&
//                           (!targetPropertyId || !targetRoomId))
//                       }
//                       onClick={handleConfirmDelete}
//                       className="bg-red-700 text-white ml-5 hover:bg-destructive/90 font-bold"
//                     >
//                       {isProcessingDelete ? (
//                         <Loader2 className="h-4 w-4 animate-spin mr-2" />
//                       ) : null}
//                       Confirm Action
//                     </Button>
//                   </DialogFooter>
//                 </div>
//               );
//             })()}
//           </div>
//         </DialogContent>
//       </Dialog>
//     </Card>
//   );
// }























"use client";

import { useState, useEffect, useCallback } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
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
  Calendar,
  LogOut,
  Building2,
  Download,
  FileText,
  History,
} from "lucide-react";
import { toast } from "sonner";
import { usePermissions } from "@/context/PermissionsContext";

// Internal Download Occupancy Modal Component
function DownloadOccupancyModal({ property, roomsList = [] }) {
  const [open, setOpen] = useState(false);
  const [loadingCurrent, setLoadingCurrent] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const propertyName =
    property?.name || property?.property_name || "Property";

  const drawKenleyHeader = (doc, titleText) => {
    const GREEN_BG = [27, 94, 58];
    const CREAM_BG = [253, 251, 247];
    const TEXT_DARK = [30, 41, 59];

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Background Fill
    doc.setFillColor(...CREAM_BG);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    // Header Banner
    doc.setFillColor(...GREEN_BG);
    doc.rect(0, 12, pageWidth, 18, "F");
    doc.rect(14, 0, 48, 40, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("serif", "normal");
    doc.setFontSize(22);
    doc.text("Kenley", 18, 16);
    doc.setFontSize(20);
    doc.text("Group", 18, 24);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(5.5);
    doc.text("HOMES WITH A HEARTBEAT", 18, 31);

    // Document Title Elements
    doc.setTextColor(...TEXT_DARK);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(propertyName.toUpperCase(), pageWidth / 2, 54, {
      align: "center",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text(titleText, pageWidth / 2, 61, {
      align: "center",
    });

    // Divider Line
    doc.setDrawColor(...GREEN_BG);
    doc.setLineWidth(0.8);
    doc.line(14, 66, pageWidth - 14, 66);
  };

  const handleDownloadCurrentOccupancy = async () => {
    setLoadingCurrent(true);

    try {
      if (!roomsList || roomsList.length === 0) {
        toast.error("No current occupancy data available to download.");
        setLoadingCurrent(false);
        return;
      }

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      drawKenleyHeader(doc, "CURRENT OCCUPANCY REPORT");

      const tableData = roomsList.map((room) => [
        room.name || "—",
        room.serviceUser && room.serviceUser !== "Unassigned"
          ? room.serviceUser
          : "Empty Room",
        room.moveInDate
          ? new Date(room.moveInDate).toLocaleDateString("en-GB")
          : "—",
      ]);

      autoTable(doc, {
        startY: 72,
        margin: { left: 14, right: 14 },
        head: [["Room Name", "Service User Name", "Move-In Date"]],
        body: tableData,
        theme: "plain",
        headStyles: {
          fillColor: [27, 94, 58],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 9,
          halign: "left",
        },
        bodyStyles: {
          textColor: [30, 41, 59],
          fontSize: 8.5,
          cellPadding: 3,
        },
        didDrawCell: (data) => {
          doc.setDrawColor(226, 232, 240);
          doc.setLineWidth(0.15);
          doc.line(
            data.cell.x,
            data.cell.y + data.cell.height,
            data.cell.x + data.cell.width,
            data.cell.y + data.cell.height
          );
        },
      });

      doc.save(
        `${propertyName.replace(/\s+/g, "_")}_Current_Occupancy.pdf`
      );

      toast.success("Current occupancy report downloaded.");
      setOpen(false);
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF report.");
    } finally {
      setLoadingCurrent(false);
    }
  };

  const handleDownloadHistory = async () => {
    if (!property?.id) {
      toast.error("Property ID missing.");
      return;
    }

    setLoadingHistory(true);

    try {
      const { data: historyData, error } = await supabase
        .from("room_occupancy_history")
        .select(`
          *,
          property_rooms (
            room_name
          )
        `)
        .eq("property_id", property.id)
        .order("move_out_date", { ascending: false });

      if (error) throw error;

      if (!historyData || historyData.length === 0) {
        toast.error("No occupancy history records found for this property.");
        setLoadingHistory(false);
        return;
      }

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      drawKenleyHeader(doc, "OCCUPANCY HISTORY RECORD");

      const tableData = historyData.map((row) => {
        const resolvedRoomName =
          row.room_name ||
          row.property_rooms?.room_name ||
          "Room (Deleted)";

        let transferredTo = "N/A";

        if (
          row.departure_reason === "Transferred to Another Property" &&
          row.notes
        ) {
          transferredTo = row.notes;
        } else if (
          row.departure_reason === "Transferred to Another Property"
        ) {
          transferredTo = "Transferred (Another Property)";
        }

        return [
          resolvedRoomName,
          row.service_user_name || "—",
          row.move_in_date
            ? new Date(row.move_in_date).toLocaleDateString("en-GB")
            : "—",
          row.move_out_date
            ? new Date(row.move_out_date).toLocaleDateString("en-GB")
            : "—",
          row.departure_reason || "—",
          transferredTo,
        ];
      });

      autoTable(doc, {
        startY: 72,
        margin: { left: 14, right: 14 },
        head: [
          [
            "Room Name",
            "Service User",
            "Move-In",
            "Move-Out",
            "Reason Out",
            "Transferred To",
          ],
        ],
        body: tableData,
        theme: "plain",
        headStyles: {
          fillColor: [27, 94, 58],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 8.5,
          halign: "left",
        },
        bodyStyles: {
          textColor: [30, 41, 59],
          fontSize: 8,
          cellPadding: 2.5,
        },
        didDrawCell: (data) => {
          doc.setDrawColor(226, 232, 240);
          doc.setLineWidth(0.15);
          doc.line(
            data.cell.x,
            data.cell.y + data.cell.height,
            data.cell.x + data.cell.width,
            data.cell.y + data.cell.height
          );
        },
      });

      doc.save(
        `${propertyName.replace(/\s+/g, "_")}_Occupancy_History.pdf`
      );

      toast.success("Occupancy history report downloaded.");
      setOpen(false);
    } catch (err) {
      console.error("Failed to fetch history:", err);
      toast.error("Failed to generate history report.");
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        variant="outline"
        className="flex items-center gap-2 font-bold border-border"
      >
        <Download className="h-4 w-4" />
        Download Report
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Download className="h-5 w-5 text-primary" />
              Download Property PDF
            </DialogTitle>

            <DialogDescription>
              Select which report to generate for{" "}
              <strong>{propertyName}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-4">
            <button
              type="button"
              disabled={loadingCurrent || loadingHistory}
              onClick={handleDownloadCurrentOccupancy}
              className="p-4 rounded-xl border border-border bg-card hover:bg-muted/50 hover:border-primary/50 text-left transition-all flex flex-col items-start gap-2 disabled:opacity-50"
            >
              <div className="p-2 rounded-lg bg-emerald-600/10 text-emerald-600">
                {loadingCurrent ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <FileText className="h-5 w-5" />
                )}
              </div>

              <div>
                <p className="font-bold text-sm text-foreground">
                  Current Occupancy
                </p>

                <p className="text-xs text-muted-foreground mt-0.5">
                  Rooms, tenants, move-in dates & empty rooms.
                </p>
              </div>
            </button>

            <button
              type="button"
              disabled={loadingCurrent || loadingHistory}
              onClick={handleDownloadHistory}
              className="p-4 rounded-xl border border-border bg-card hover:bg-muted/50 hover:border-primary/50 text-left transition-all flex flex-col items-start gap-2 disabled:opacity-50"
            >
              <div className="p-2 rounded-lg bg-amber-600/10 text-amber-600">
                {loadingHistory ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <History className="h-5 w-5" />
                )}
              </div>

              <div>
                <p className="font-bold text-sm text-foreground">
                  Occupancy History
                </p>

                <p className="text-xs text-muted-foreground mt-0.5">
                  Past tenant move-outs, reasons & transfers.
                </p>
              </div>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function PropertyRoomsTab({
  property,
  onPropertyUpdate,
}) {
  const { hasPermission } = usePermissions();

  const canCreateRoom = hasPermission("rooms.create");
  const canEditRoom = hasPermission("rooms.edit");
  const canDeleteRoom = hasPermission("rooms.delete");

  const [addingRoom, setAddingRoom] = useState(false);
  const [roomsList, setRoomsList] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [editingRowId, setEditingRowId] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  const [serviceUsersOptions, setServiceUsersOptions] = useState([]);
  const [loadingServiceUsers, setLoadingServiceUsers] = useState(false);

  // Property list state for transfer selection
  const [allProperties, setAllProperties] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(false);
  const [targetPropertyId, setTargetPropertyId] = useState("");

  // Destination room selection state
  const [targetRooms, setTargetRooms] = useState([]);
  const [targetRoomId, setTargetRoomId] = useState("");
  const [loadingTargetRooms, setLoadingTargetRooms] = useState(false);

  // Delete & Move-Out state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedRoomForDelete, setSelectedRoomForDelete] =
    useState(null);
  const [deleteActionType, setDeleteActionType] = useState("unassign");
  const [confirmationInput, setConfirmationInput] = useState("");
  const [isProcessingDelete, setIsProcessingDelete] = useState(false);

  // Move-out tracking form state
  const [moveOutDate, setMoveOutDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [departureReason, setDepartureReason] =
    useState("Independent Living");

  const [departureNotes, setDepartureNotes] = useState("");

  const roomCount = property?.rooms || 0;
  const propertyName =
    property?.name || property?.property_name || "";

  // Fetch target property rooms when targetPropertyId changes
  useEffect(() => {
    if (
      !targetPropertyId ||
      departureReason !== "Transferred to Another Property"
    ) {
      setTargetRooms([]);
      setTargetRoomId("");
      return;
    }

    async function fetchTargetPropertyRooms() {
      setLoadingTargetRooms(true);
      setTargetRoomId("");

      try {
        const targetProp = allProperties.find(
          (p) => String(p.id) === String(targetPropertyId)
        );

        const totalRooms = targetProp?.rooms || 0;

        // Fetch saved rooms from database for the target property
        const { data: dbRooms, error } = await supabase
          .from("property_rooms")
          .select("*")
          .eq("property_id", targetPropertyId)
          .order("created_at", { ascending: true });

        if (error) throw error;

        const safeDbRooms = dbRooms || [];

        // Build array of rooms matching target property total count
        const availableRooms = [];

        for (let index = 0; index < totalRooms; index++) {
          const roomNumber = index + 1;
          const saved = safeDbRooms[index];

          if (saved) {
            // Check if room is free
            if (!saved.service_user_id) {
              availableRooms.push({
                id: saved.id,
                name: saved.room_name || `Room ${roomNumber}`,
                isDbRoom: true,
              });
            }
          } else {
            // Virtual/unallocated slot is free
            availableRooms.push({
              id: `virtual-room-${roomNumber}`,
              name: `Room ${roomNumber}`,
              isDbRoom: false,
              roomNumber,
            });
          }
        }

        setTargetRooms(availableRooms);
      } catch (err) {
        console.error(
          "Failed to fetch destination property rooms:",
          err
        );

        toast.error(
          "Could not load rooms for the selected destination property."
        );
      } finally {
        setLoadingTargetRooms(false);
      }
    }

    fetchTargetPropertyRooms();
  }, [targetPropertyId, departureReason, allProperties]);

  // Fetch all available properties for the transfer dropdown
  const fetchAllProperties = useCallback(async () => {
    setLoadingProperties(true);

    try {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) throw error;

      setAllProperties(data || []);
    } catch (err) {
      console.error("Failed to fetch all properties:", err);
    } finally {
      setLoadingProperties(false);
    }
  }, []);

  const fetchPropertyServiceUsers = useCallback(async () => {
    if (!propertyName) return;

    setLoadingServiceUsers(true);

    try {
      const { data, error } = await supabase
        .from("service_user_intake")
        .select("id, service_user_name, status")
        .eq("property_id", property.id);

      if (error) throw error;

      setServiceUsersOptions(data || []);
    } catch (err) {
      console.error(
        "Failed to fetch property service users:",
        err
      );

      toast.error(
        "Could not load service users for this property."
      );
    } finally {
      setLoadingServiceUsers(false);
    }
  }, [propertyName, property?.id]);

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

      const safeDbRooms = dbRooms || [];

      const fullRoomsList = Array.from(
        { length: roomCount },
        (_, index) => {
          const roomNumber = index + 1;
          const saved = safeDbRooms[index];

          if (saved) {
            return {
              id: saved.id,
              name: saved.room_name || `Room ${roomNumber}`,
              serviceUserId: saved.service_user_id ?? null,
              serviceUser: saved.service_user_name || "Unassigned",
              status: saved.status || null,
              moveInDate: saved.move_in_date || null,
            };
          }

          return {
            id: `temp-room-${roomNumber}`,
            name: `Room ${roomNumber}`,
            serviceUserId: null,
            serviceUser: "Unassigned",
            status: null,
            moveInDate: null,
          };
        }
      );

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
    fetchAllProperties();
  }, [
    fetchPropertyServiceUsers,
    fetchPropertyRooms,
    fetchAllProperties,
  ]);

  const getRoomOccupancyStatus = (
    serviceUserId,
    savedStatus
  ) => {
    if (!serviceUserId) return "Vacant";

    const user = serviceUsersOptions.find(
      (su) => su.id == serviceUserId
    );

    if (user?.status) return user.status;
    if (savedStatus) return savedStatus;

    return "Unassigned";
  };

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

      toast.success(
        `Room added. Total rooms allocated: ${nextRoomCount}`
      );

      fetchPropertyRooms();
    } catch (err) {
      console.error("Failed to add room:", err);

      toast.error(`Failed to add room: ${err.message}`);
    } finally {
      setAddingRoom(false);
    }
  }

  function openDeleteDialog(room) {
    const isOccupied = room.serviceUserId !== null;

    setSelectedRoomForDelete({
      ...room,
      isOccupied,
    });

    setDeleteActionType(
      isOccupied ? "unassign" : "delete_room"
    );

    setConfirmationInput("");

    setMoveOutDate(
      new Date().toISOString().split("T")[0]
    );

    setDepartureReason("Independent Living");
    setTargetPropertyId("");
    setTargetRoomId("");
    setDepartureNotes("");
    setDeleteModalOpen(true);
  }

  async function handleConfirmDelete() {
    let requiredWord = "DELETE";

    if (deleteActionType === "unassign") {
      requiredWord =
        departureReason === "Transferred to Another Property"
          ? "MOVE OUT"
          : "LEFT";
    }

    if (
      confirmationInput.trim().toUpperCase() !== requiredWord ||
      !selectedRoomForDelete
    ) {
      return;
    }

    if (
      deleteActionType === "unassign" &&
      departureReason === "Transferred to Another Property"
    ) {
      if (!targetPropertyId) {
        toast.error(
          "Please select a target property for transfer."
        );
        return;
      }

      if (!targetRoomId) {
        toast.error(
          "Please select an available room at the destination property."
        );
        return;
      }
    }

    setIsProcessingDelete(true);

    const roomId = selectedRoomForDelete.id;

    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        roomId
      );

    try {
      let selectedTargetProp = null;
      let selectedTargetRoom = null;

      if (
        departureReason ===
        "Transferred to Another Property"
      ) {
        selectedTargetProp = allProperties.find(
          (p) =>
            String(p.id) === String(targetPropertyId)
        );

        selectedTargetRoom = targetRooms.find(
          (r) =>
            String(r.id) === String(targetRoomId)
        );
      }

      // --- ACTION A: MOVE OUT / UNASSIGN USER ---
      if (deleteActionType === "unassign") {
        if (selectedRoomForDelete.isOccupied) {
          const targetPropName = selectedTargetProp
            ? selectedTargetProp.name ||
              selectedTargetProp.property_name
            : "";

          const targetRoomName = selectedTargetRoom
            ? selectedTargetRoom.name
            : "";

          const transferNote = selectedTargetProp
            ? `Transferred to ${targetPropName} (${targetRoomName}). ${departureNotes}`.trim()
            : departureNotes;

          // 1. Log move-out into history table
          const historyPayload = {
            property_id: property.id,
            organisation_id: property.organisation_id,
            room_id: isUuid ? roomId : null,
            service_user_id:
              selectedRoomForDelete.serviceUserId || null,
            service_user_name:
              selectedRoomForDelete.serviceUser ||
              "Unassigned",

            // Move-In Date remains optional.
            // If no date exists, save NULL instead of today's date.
            move_in_date:
              selectedRoomForDelete.moveInDate || null,

            move_out_date: moveOutDate || null,
            departure_reason: departureReason,
            notes: transferNote || null,
          };

          const { error: historyError } =
            await supabase
              .from("room_occupancy_history")
              .insert([historyPayload]);

          if (historyError) {
            console.error(
              "History Insertion Error:",
              historyError
            );

            throw new Error(
              `History log failed: ${historyError.message}`
            );
          }

          // 2. Update service user intake status or property location
          if (
            departureReason === "Independent Living" ||
            departureReason === "Evicted / Notice" ||
            departureReason === "Other"
          ) {
            const { error: intakeError } =
              await supabase
                .from("service_user_intake")
                .update({
                  status: "Inactive",
                  property_id: null,
                })
                .eq(
                  "id",
                  selectedRoomForDelete.serviceUserId
                );

            if (intakeError) {
              console.error(
                "Service user intake update error:",
                intakeError
              );
            }
          } else if (
            departureReason ===
              "Transferred to Another Property" &&
            selectedTargetProp
          ) {
            const { error: intakeError } =
              await supabase
                .from("service_user_intake")
                .update({
                  property_id: selectedTargetProp.id,
                })
                .eq(
                  "id",
                  selectedRoomForDelete.serviceUserId
                );

            if (intakeError) {
              console.error(
                "Service user intake update error:",
                intakeError
              );
            }

            // Assign service user to selected destination room
            if (selectedTargetRoom) {
              if (selectedTargetRoom.isDbRoom) {
                const { error: assignError } =
                  await supabase
                    .from("property_rooms")
                    .update({
                      service_user_id:
                        selectedRoomForDelete.serviceUserId,
                      service_user_name:
                        selectedRoomForDelete.serviceUser,
                      status: "Active",

                      // Move-In Date remains optional.
                      move_in_date:
                        moveOutDate || null,
                    })
                    .eq(
                      "id",
                      selectedTargetRoom.id
                    );

                if (assignError) {
                  console.error(
                    "Destination room update error:",
                    assignError
                  );
                }
              } else {
                const { error: assignError } =
                  await supabase
                    .from("property_rooms")
                    .insert([
                      {
                        property_id:
                          selectedTargetProp.id,
                        room_name:
                          selectedTargetRoom.name,
                        service_user_id:
                          selectedRoomForDelete.serviceUserId,
                        service_user_name:
                          selectedRoomForDelete.serviceUser,
                        status: "Active",

                        // Move-In Date remains optional.
                        move_in_date:
                          moveOutDate || null,
                      },
                    ]);

                if (assignError) {
                  console.error(
                    "Destination room insert error:",
                    assignError
                  );
                }
              }
            }
          }
        }

        // 3. Delete the record from property_rooms
        // without touching properties.rooms count
        if (isUuid) {
          const { error: roomDeleteError } =
            await supabase
              .from("property_rooms")
              .delete()
              .eq("id", roomId);

          if (roomDeleteError) {
            throw roomDeleteError;
          }
        }

        toast.success(
          `Logged move-out and removed entry from property_rooms. Total property rooms count remains intact.`
        );
      }

      // --- ACTION B: HARD DELETE ROOM & REDUCE ALLOCATED COUNT ---
      else if (deleteActionType === "delete_room") {
        if (isUuid) {
          const { error: roomDeleteError } =
            await supabase
              .from("property_rooms")
              .delete()
              .eq("id", roomId);

          if (roomDeleteError) {
            throw roomDeleteError;
          }
        }

        // Decrement overall property room count
        if (roomCount > 0) {
          const nextRoomCount = roomCount - 1;

          const { error: propUpdateError } =
            await supabase
              .from("properties")
              .update({
                rooms: nextRoomCount,
              })
              .eq("id", property.id);

          if (propUpdateError) {
            throw propUpdateError;
          }

          if (onPropertyUpdate) {
            onPropertyUpdate((prev) => ({
              ...prev,
              rooms: nextRoomCount,
            }));
          }
        }

        toast.success(
          `Deleted ${selectedRoomForDelete.name} and reduced room allocation.`
        );
      }

      setDeleteModalOpen(false);
      setSelectedRoomForDelete(null);
      setConfirmationInput("");

      fetchPropertyRooms();
      fetchPropertyServiceUsers();
    } catch (err) {
      console.error(
        "Failed to execute move-out action:",
        err
      );

      toast.error(`Action failed: ${err.message}`);
    } finally {
      setIsProcessingDelete(false);
    }
  }

  // ============================================================
  // EDIT ROOM
  // ============================================================

  function startEditing(room) {
    setEditingRowId(room.id);

    setEditFormData({
      name: room.name,
      serviceUserId: room.serviceUserId || null,
      serviceUser: room.serviceUser || "Unassigned",
      status: room.status || null,

      // IMPORTANT:
      // Move-In Date is OPTIONAL.
      // Do NOT automatically populate today's date.
      moveInDate: room.moveInDate || "",
    });
  }

  function cancelEditing() {
    setEditingRowId(null);
    setEditFormData({});
  }

  function handleServiceUserChange(val) {
    const isUnassigned = val === "unassigned";

    const selectedUser = serviceUsersOptions.find(
      (su) => su.id == val
    );

    setEditFormData((prev) => ({
      ...prev,

      serviceUserId: isUnassigned ? null : val,

      serviceUser: isUnassigned
        ? "Unassigned"
        : selectedUser?.service_user_name ||
          "Unassigned",

      status: isUnassigned
        ? null
        : selectedUser?.status || "Unassigned",

      // IMPORTANT:
      // Do NOT automatically insert today's date.
      // Preserve an existing date if there is one.
      // Otherwise leave it blank.
      moveInDate: isUnassigned
        ? ""
        : prev.moveInDate || "",
    }));
  }

  async function saveEditing(roomId) {
    const updatedRoomName = editFormData.name
      ? editFormData.name.trim()
      : "Room";

    const isExistingUuid =
      roomId &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        roomId
      );

    const payload = {
      property_id: property.id,
      organisation_id: property.organisation_id,
      room_name: updatedRoomName,

      service_user_id:
        editFormData.serviceUserId || null,

      service_user_name: editFormData.serviceUserId
        ? editFormData.serviceUser
        : "Unassigned",

      status: editFormData.serviceUserId
        ? editFormData.status
        : null,

      // IMPORTANT:
      // Move-In Date is optional.
      // Blank values are stored as NULL.
      move_in_date:
        editFormData.serviceUserId &&
        editFormData.moveInDate
          ? editFormData.moveInDate
          : null,
    };

    try {
      let savedData;

      if (isExistingUuid) {
        const { data, error } = await supabase
          .from("property_rooms")
          .update(payload)
          .eq("id", roomId)
          .select()
          .single();

        if (error) throw error;

        savedData = data;
      } else {
        const { data, error } = await supabase
          .from("property_rooms")
          .insert(payload)
          .select()
          .single();

        if (error) throw error;

        savedData = data;
      }

      setRoomsList((prev) =>
        prev.map((room) =>
          room.id === roomId
            ? {
                ...room,
                id: savedData.id,
                name: savedData.room_name,
                serviceUserId:
                  savedData.service_user_id,
                serviceUser:
                  savedData.service_user_name,
                status: savedData.status,
                moveInDate:
                  savedData.move_in_date,
              }
            : room
        )
      );

      setEditingRowId(null);
      setEditFormData({});

      toast.success(
        "Room allocation saved successfully."
      );
    } catch (err) {
      console.error("Failed to save room:", err);

      toast.error(`Failed to save: ${err.message}`);
    }
  }

  const renderStatusBadge = (status) => {
    const statusLower = status?.toLowerCase();

    switch (statusLower) {
      case "active":
        return (
          <Badge className="bg-emerald-600/10 text-emerald-600 border border-emerald-600/20 dark:bg-emerald-500/20 dark:text-emerald-400">
            Active
          </Badge>
        );

      case "pending":
        return (
          <Badge className="bg-amber-600/10 text-amber-600 border border-amber-600/20 dark:bg-amber-500/20 dark:text-amber-400">
            Pending
          </Badge>
        );

      case "inactive":
        return (
          <Badge className="bg-rose-600/10 text-rose-600 border border-rose-600/20 dark:bg-rose-500/20 dark:text-rose-400">
            Inactive
          </Badge>
        );

      case "unassigned":
        return (
          <Badge
            variant="outline"
            className="text-muted-foreground border-border"
          >
            Unassigned
          </Badge>
        );

      default:
        return (
          <Badge variant="secondary">
            Vacant
          </Badge>
        );
    }
  };

  return (
    <Card className="p-6 space-y-6 border-border bg-card">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h3 className="font-bold text-foreground flex items-center gap-2 text-lg">
            <DoorClosed className="h-5 w-5 text-primary" />
            Allocated Rooms
          </h3>

          <p className="text-xs text-muted-foreground mt-1">
            Overview of room allocations, move-in dates, and service
            users.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <DownloadOccupancyModal
            property={property}
            roomsList={roomsList}
          />

          {canCreateRoom && (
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
          )}
        </div>
      </div>

      <div className="bg-muted/40 p-5 rounded-xl border border-border flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Total Allocated Rooms
          </p>

          <p className="text-3xl font-extrabold text-foreground">
            {roomCount}
          </p>
        </div>

        <div className="p-3 bg-card rounded-lg border border-border shadow-sm">
          <DoorClosed className="h-6 w-6 text-muted-foreground opacity-70" />
        </div>
      </div>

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
                  Move-In Date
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
                const isEditing =
                  editingRowId === room.id;

                const currentServiceUserId =
                  isEditing
                    ? editFormData.serviceUserId
                    : room.serviceUserId;

                const currentStatus = isEditing
                  ? editFormData.status
                  : getRoomOccupancyStatus(
                      room.serviceUserId,
                      room.status
                    );

                const isOccupied =
                  Boolean(currentServiceUserId);

                return (
                  <TableRow
                    key={room.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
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

                    <TableCell className="text-foreground">
                      {isEditing ? (
                        <Select
                          value={
                            editFormData.serviceUserId
                              ? String(
                                  editFormData.serviceUserId
                                )
                              : "unassigned"
                          }
                          onValueChange={
                            handleServiceUserChange
                          }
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

                            {serviceUsersOptions.map(
                              (su) => (
                                <SelectItem
                                  key={su.id}
                                  value={String(su.id)}
                                >
                                  {su.service_user_name} (
                                  {su.status ||
                                    "Unassigned"}
                                  )
                                </SelectItem>
                              )
                            )}
                          </SelectContent>
                        </Select>
                      ) : room.serviceUser !==
                        "Unassigned" ? (
                        <span className="font-medium text-foreground">
                          {room.serviceUser}
                        </span>
                      ) : (
                        <span className="text-muted-foreground italic text-xs">
                          Unassigned
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      {isEditing ? (
                        editFormData.serviceUserId ? (
                          <Input
                            type="date"
                            value={
                              editFormData.moveInDate || ""
                            }
                            onChange={(e) =>
                              setEditFormData((prev) => ({
                                ...prev,
                                moveInDate:
                                  e.target.value,
                              }))
                            }
                            className="h-8 w-36"
                          />
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            —
                          </span>
                        )
                      ) : room.moveInDate ? (
                        <span className="text-xs font-medium flex items-center gap-1.5 text-foreground">
                          <Calendar className="h-3.5 w-3.5 text-muted-foreground" />

                          {new Date(
                            room.moveInDate
                          ).toLocaleDateString(
                            "en-GB"
                          )}
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-xs">
                          —
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      {renderStatusBadge(
                        currentStatus
                      )}
                    </TableCell>

                    <TableCell>
                      {isOccupied ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <UserCheck className="h-4 w-4" />
                          Occupied
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <UserX className="h-4 w-4" />
                          Vacant
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      {isEditing ? (
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              saveEditing(room.id)
                            }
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
                          {canEditRoom && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                startEditing(room)
                              }
                              className="h-8 w-8 p-0 text-foreground hover:bg-accent"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}

                          {canDeleteRoom && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                openDeleteDialog(room)
                              }
                              className="h-8 w-8 p-0 text-red-500 hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          )}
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

      {/* Delete / Move-Out / Transfer Confirmation Modal Dialog */}
      <Dialog
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
      >
        <DialogContent className="sm:max-w-md border-destructive/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-500 font-bold text-lg">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Confirm Action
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
            {/* Action Selector Cards */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-red-500">
                Select Desired Action
              </label>

              <div className="grid grid-cols-2 gap-3">
                {selectedRoomForDelete?.isOccupied && (
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteActionType("unassign")
                    }
                    className={`p-3 rounded-lg border text-left flex flex-col gap-1 transition-all ${
                      deleteActionType === "unassign"
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border hover:bg-muted/50"
                    }`}
                  >
                    <UserMinus className="h-4 w-4 text-primary mb-1" />

                    <span className="text-xs font-bold">
                      Log Move-Out
                    </span>

                    <span className="text-[11px] text-muted-foreground">
                      Remove from property_rooms & log departure.
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setDeleteActionType("delete_room")
                  }
                  className={`p-3 rounded-lg border text-left flex flex-col gap-1 transition-all ${
                    !selectedRoomForDelete?.isOccupied
                      ? "col-span-2"
                      : ""
                  } ${
                    deleteActionType === "delete_room"
                      ? "border-destructive bg-destructive/10 ring-1 ring-destructive"
                      : "border-border hover:bg-muted/50"
                  }`}
                >
                  <Trash2 className="h-4 w-4 text-red-500 mb-1" />

                  <span className="text-xs font-bold text-red-500">
                    Delete Room & Reduce Count
                  </span>

                  <span className="text-[11px] text-red-500/80 font-medium">
                    Remove room and decrease total allocated count in property.
                  </span>
                </button>
              </div>
            </div>

            {/* Move-Out & Transfer Form Options */}
            {selectedRoomForDelete?.isOccupied &&
              deleteActionType === "unassign" && (
                <div className="p-3 bg-muted/50 rounded-lg border border-border space-y-3">
                  <p className="text-xs font-bold flex items-center gap-1.5 text-foreground">
                    <LogOut className="h-4 w-4 text-primary" />
                    Move-Out Details
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-muted-foreground">
                        Move-Out Date
                      </label>

                      <Input
                        type="date"
                        value={moveOutDate}
                        onChange={(e) =>
                          setMoveOutDate(e.target.value)
                        }
                        className="h-8 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-muted-foreground">
                        Departure Reason
                      </label>

                      <Select
                        value={departureReason}
                        onValueChange={(val) => {
                          setDepartureReason(val);
                          setConfirmationInput("");
                        }}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent>
                          <SelectItem value="Independent Living">
                            Independent Living
                          </SelectItem>

                          <SelectItem value="Transferred to Another Property">
                            Transferred to Another Property
                          </SelectItem>

                          <SelectItem value="Evicted / Notice">
                            Evicted / Notice
                          </SelectItem>

                          <SelectItem value="Other">
                            Other
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Conditional Target Property & Available Room Selection */}
                  {departureReason ===
                    "Transferred to Another Property" && (
                    <div className="space-y-3 pt-2 border-t border-border/60">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-primary flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5" />
                          Destination Property
                        </label>

                        <Select
                          value={targetPropertyId}
                          onValueChange={
                            setTargetPropertyId
                          }
                          disabled={loadingProperties}
                        >
                          <SelectTrigger className="h-8 text-xs border-primary/40 focus:ring-primary">
                            <SelectValue placeholder="Select target property..." />
                          </SelectTrigger>

                          <SelectContent>
                            {allProperties
                              .filter(
                                (p) =>
                                  String(p.id) !==
                                  String(property?.id)
                              )
                              .map((p) => (
                                <SelectItem
                                  key={p.id}
                                  value={String(p.id)}
                                >
                                  {p.name ||
                                    p.property_name}{" "}
                                  ({p.rooms || 0} Rooms)
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Available Room Dropdown */}
                      {targetPropertyId && (
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-primary flex items-center gap-1">
                            <DoorClosed className="h-3.5 w-3.5" />
                            Destination Available Room
                          </label>

                          {loadingTargetRooms ? (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground py-1">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Checking available rooms...
                            </div>
                          ) : targetRooms.length > 0 ? (
                            <Select
                              value={targetRoomId}
                              onValueChange={
                                setTargetRoomId
                              }
                            >
                              <SelectTrigger className="h-8 text-xs border-primary/40 focus:ring-primary">
                                <SelectValue placeholder="Select an available room..." />
                              </SelectTrigger>

                              <SelectContent>
                                {targetRooms.map(
                                  (room) => (
                                    <SelectItem
                                      key={room.id}
                                      value={String(
                                        room.id
                                      )}
                                    >
                                      {room.name} (Vacant)
                                    </SelectItem>
                                  )
                                )}
                              </SelectContent>
                            </Select>
                          ) : (
                            <p className="text-[11px] text-amber-600 font-medium">
                              No free rooms available in this property.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

            {/* Dynamic Confirmation Area */}
            {(() => {
              let requiredWord = "DELETE";

              if (deleteActionType === "unassign") {
                requiredWord =
                  departureReason ===
                  "Transferred to Another Property"
                    ? "MOVE OUT"
                    : "LEFT";
              }

              const isInputValid =
                confirmationInput
                  .trim()
                  .toUpperCase() === requiredWord;

              return (
                <div className="space-y-3 pt-3 border-t border-border">
                  <div className="bg-destructive/10 border border-destructive/20 p-3 rounded-lg">
                    <p className="text-xs text-red-500 font-semibold flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 shrink-0" />

                      {deleteActionType ===
                      "unassign"
                        ? `Warning: This will log move-out history and delete the room row in property_rooms table.`
                        : `Warning: This will permanently remove ${selectedRoomForDelete?.name} and decrease total room allocations.`}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs text-red-500 font-medium">
                      Type{" "}
                      <span className="font-mono font-bold underline">
                        {requiredWord}
                      </span>{" "}
                      below to confirm:
                    </p>

                    <Input
                      placeholder={`Type ${requiredWord} to confirm`}
                      value={confirmationInput}
                      onChange={(e) =>
                        setConfirmationInput(
                          e.target.value
                        )
                      }
                      className="font-mono border-destructive/40 focus-visible:ring-destructive text-red-500 font-bold placeholder:text-muted-foreground/60"
                    />
                  </div>

                  <DialogFooter className="gap-2 sm:gap-0 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setDeleteModalOpen(false)
                      }
                    >
                      Cancel
                    </Button>

                    <Button
                      type="button"
                      variant="destructive"
                      disabled={
                        !isInputValid ||
                        isProcessingDelete ||
                        (deleteActionType ===
                          "unassign" &&
                          departureReason ===
                            "Transferred to Another Property" &&
                          (!targetPropertyId ||
                            !targetRoomId))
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
                </div>
              );
            })()}
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}