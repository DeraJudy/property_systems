"use client";

import React from "react";
import {
  ArrowLeft,
  User,
  FileText,
  ExternalLink,
  Loader2,
  Phone,
  Mail,
  Users,
  Calendar,
  Plus,
  Trash2,
  ClipboardList,
  Edit,
  Upload,
  ShieldAlert,
  Home,
  Clock,
  Copy,
  Play,
  Video,
  Fingerprint,
  ImageIcon,
  Download,
  Check,
} from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import SignatureCanvas from "react-signature-canvas";
import Link from "next/link";
import { usePermissions } from "@/context/PermissionsContext";


export default function KeyWorkingSessionsTab({
  kwsDocs,
  setIsUploadModalOpen,
  setSelectedKWSId,
  setEditingId,
  setKwsName,
  setDocUrl,
  setMediaUrl,
  setSessionDate,
  setViewingMedia,
  setDocToDelete,
  setDeleteAllTarget,
  setIsDeleteAllModalOpen,
  openDocument,
}) {
  const { hasPermission } = usePermissions();
  const canCreate = hasPermission("kws.create");
  const canEdit = hasPermission("kws.edit");
  const canDelete = hasPermission("kws.delete");
  const canMutate = canCreate || canEdit || canDelete;
  const PAGE_SIZE = 20;
  const [kwsPage, setKwsPage] = React.useState(1);
  const kwsTotalPages = Math.max(1, Math.ceil((kwsDocs?.length || 0) / PAGE_SIZE));
  const paginatedKwsDocs = (kwsDocs || []).slice((kwsPage - 1) * PAGE_SIZE, kwsPage * PAGE_SIZE);

  return (
    // Paste ONLY the content that was inside your <TabsContent value="kws">
    <div className="space-y-6 mt-20">
      {/* ... your key working session cards/tables layout ... */}

      <div className="border border-black shadow-sm bg-[#FFFDD0] p-8 rounded-2xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-black">
              Key Working Sessions
            </h2>
            <p className="text-sm text-gray-500">
              Audit trail of session evidence and documents
            </p>
          </div>
          {canMutate && <div className="flex gap-2">
            {kwsDocs.length > 0 && (
              <Button
                variant="destructive"
                onClick={() => {
                  setDeleteAllTarget("kws");
                  setIsDeleteAllModalOpen(true);
                }}
              >
                <Trash2 size={20} className="mr-2" /> Delete All Sessions
              </Button>
            )}
            {/* Existing New Session Record Button... */}

            <Button
              onClick={() => setIsUploadModalOpen(true)}
              className=" text-white"
            >
              <Plus size={20} className="mr-2" /> New Session Record
            </Button>
          </div>}
        </div>

        <div className="border rounded-xl bg-white overflow-hidden shadow-sm">
          {/* --- KWS Table Layout (Around Line 750) --- */}
          <div className="border rounded-xl bg-white overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#fcfcfc] border-b border-[#e1dbd2]">
                <tr>
                  <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black">
                    Title
                  </th>
                  <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black">
                    Attachment
                  </th>
                  <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-center">
                    Media
                  </th>
                  {/* <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-center">
                    Service User Sign
                  </th> */}
                  {/* <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-center">
                    Support Worker Sign
                  </th> */}
                  {canMutate && <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-right">
                    Actions
                  </th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f7f2e9]">
                {paginatedKwsDocs.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-[#f1f8f5]/50 transition-colors group"
                  >
                    <td className="p-4 text-sm font-bold text-black">
                      {doc.kws_name}
                    </td>

                    <td className="p-4">
                      {doc.doc_url && (
                        <Button
                          variant="ghost"
                          className="h-7 text-[10px] font-black bg-[#f1f8f5] text-black"
                          onClick={() => openDocument(doc.doc_url)}
                        >
                          <FileText className="w-3.5 h-3.5 mr-1" /> VIEW DOC
                        </Button>
                      )}
                    </td>

                    <td className="p-4 text-center">
                      {doc.media_url && (
                        <div
                          className="relative h-10 w-16 mx-auto bg-black rounded cursor-pointer overflow-hidden group/media"
                          onClick={() => setViewingMedia(doc.media_url)}
                        >
                          <Play className="absolute inset-0 m-auto text-white w-3 h-3 fill-white z-10" />
                          <video
                            src={doc.media_url}
                            className="object-cover w-full h-full opacity-60"
                          />
                        </div>
                      )}
                    </td>

                    {/* Service User Signature Column */}
                    {/* <td className="p-4 text-center">
                      {doc.service_user_signature ? (
                        <div className="relative inline-block group/sig">
                          <img
                            src={doc.service_user_signature}
                            alt="Sign"
                            className="h-8 border bg-white rounded mx-auto cursor-pointer hover:border-blue-400 transition-all"
                          />
                          <button
                            onClick={() => {
                              setSigningContext({
                                logId: doc.id,
                                type: "user",
                                table: "kws",
                              });
                              setIsSignatureModalOpen(true);
                            }}
                            className="absolute -top-2 -right-2 bg-blue-600 text-white p-1 rounded-full opacity-0 group-hover/sig:opacity-100 transition-opacity shadow-lg"
                            title="Edit Signature"
                          >
                            <Edit size={10} />
                          </button>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-[10px] h-7 border-dashed border-black/30"
                          onClick={() => {
                            setSigningContext({
                              logId: doc.id,
                              type: "user",
                              table: "kws",
                            });
                            setIsSignatureModalOpen(true);
                          }}
                        >
                          Sign
                        </Button>
                      )}
                    </td> */}

                    {/* Support Worker Signature Column */}
                    {/* <td className="p-4 text-center">
                      {doc.support_worker_signature ? (
                        <div className="relative inline-block group/sig">
                          <img
                            src={doc.support_worker_signature}
                            alt="Sign"
                            className="h-8 border bg-white rounded mx-auto cursor-pointer hover:border-blue-400 transition-all"
                          />
                          <button
                            onClick={() => {
                              setSigningContext({
                                logId: doc.id,
                                type: "worker",
                                table: "kws",
                              });
                              setIsSignatureModalOpen(true);
                            }}
                            className="absolute -top-2 -right-2 bg-blue-600 text-white p-1 rounded-full opacity-0 group-hover/sig:opacity-100 transition-opacity shadow-lg"
                            title="Edit Signature"
                          >
                            <Edit size={10} />
                          </button>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-[10px] h-7 border-dashed border-black/30"
                          onClick={() => {
                            setSigningContext({
                              logId: doc.id,
                              type: "worker",
                              table: "kws",
                            });
                            setIsSignatureModalOpen(true);
                          }}
                        >
                          Sign
                        </Button>
                      )}
                    </td> */}

                    {canMutate && <td className="p-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-black"
                          onClick={() => {
                            setEditingId(doc.id);
                            setKwsName(doc.kws_name);
                            setDocUrl(doc.doc_url);
                            setMediaUrl(doc.media_url);
                            setIsUploadModalOpen(true);
                          }}
                        >
                          <Edit size={15} />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-red-500"
                          onClick={() => setDocToDelete(doc)}
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
            {kwsTotalPages > 1 && (
              <div className="p-4 flex items-center justify-between border-t">
                <Button variant="outline" size="sm" disabled={kwsPage === 1} onClick={() => setKwsPage((p) => Math.max(1, p - 1))}>Previous</Button>
                <span className="text-xs font-bold">Page {kwsPage} of {kwsTotalPages}</span>
                <Button variant="outline" size="sm" disabled={kwsPage === kwsTotalPages} onClick={() => setKwsPage((p) => Math.min(kwsTotalPages, p + 1))}>Next</Button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
