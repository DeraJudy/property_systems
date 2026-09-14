"use client";

import React, { useState } from "react";
import { Plus, Home, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";

const supabase = createClient();

export default function PropertyAssignmentTab({ userData, onProfileUpdate }) {
  const [propertyName, setPropertyName] = useState(userData?.property_name || "");
  const [roomName, setRoomName] = useState(userData?.room_name || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!propertyName || !roomName) {
      return toast.error("Please fill in both Property Name and Room Name.");
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from("service_user_intake")
        .update({
          property_name: propertyName,
          room_name: roomName,
        })
        .eq("id", userData.id);

      if (error) throw error;

      toast.success("Property and Room assigned successfully!");
      if (onProfileUpdate) onProfileUpdate();
    } catch (err) {
      console.error(err);
      toast.error("Failed to assign property and room");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveAssignment = async () => {
    try {
      const { error } = await supabase
        .from("service_user_intake")
        .update({
          property_name: null,
          room_name: null,
        })
        .eq("id", userData.id);

      if (error) throw error;

      toast.success("Assignment removed.");
      setPropertyName("");
      setRoomName("");
      if (onProfileUpdate) onProfileUpdate();
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove assignment");
    }
  };

  return (
    <div className="space-y-6">
      {/* Assignment Form */}
      <Card className="bg-white border-black/10">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-black flex items-center gap-2">
            <Home className="h-5 w-5" /> Assign Property & Room
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAssign} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-black/60">
                  Property Name
                </Label>
                <Input
                  placeholder="e.g. 217 St. Pauls Road"
                  value={propertyName}
                  onChange={(e) => setPropertyName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-black/60">
                  Room Name / Number
                </Label>
                <Input
                  placeholder="e.g. Room 3B"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-black text-white hover:bg-black/80"
            >
              <Plus className="mr-2 h-4 w-4" /> Save Assignment
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Tabular Display */}
      <Card className="bg-white border-black/10">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-black">
            Current Accommodation Assignment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-black/10 bg-[#FFFDD0] text-black">
                  <th className="p-3 font-bold uppercase text-xs">Service User</th>
                  <th className="p-3 font-bold uppercase text-xs">Property Name</th>
                  <th className="p-3 font-bold uppercase text-xs">Room Name</th>
                  <th className="p-3 font-bold uppercase text-xs text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {userData?.property_name || userData?.room_name ? (
                  <tr className="border-b border-black/5 hover:bg-black/2 transition-colors">
                    <td className="p-3 font-semibold text-black">
                      {userData?.service_user_name}
                    </td>
                    <td className="p-3 text-black">
                      {userData?.property_name || "Unassigned"}
                    </td>
                    <td className="p-3 text-black">
                      {userData?.room_name || "Unassigned"}
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveAssignment}
                        className="text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-black/40 font-semibold uppercase text-xs">
                      No Property or Room currently assigned.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}