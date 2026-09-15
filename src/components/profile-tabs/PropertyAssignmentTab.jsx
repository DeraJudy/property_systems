"use client";

import React, { useEffect, useState } from "react";
import { Plus, Home, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";

const supabase = createClient();

export default function PropertyAssignmentTab({ userData, onProfileUpdate }) {
  const [properties, setProperties] = useState([]);
  const [propertyId, setPropertyId] = useState(userData?.property_id || "");
  const [propertyName, setPropertyName] = useState(userData?.assigned_property?.property_name || "");
  const [roomName, setRoomName] = useState(userData?.room_name || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadProperties = async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("id, property_name, organisation_id")
        .order("property_name");
      if (error) {
        console.error(error);
        toast.error("Failed to load properties");
        return;
      }
      setProperties(data || []);
    };
    loadProperties();
  }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!propertyId || !roomName) {
      return toast.error("Please select a property and enter a room name.");
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from("service_user_intake")
        .update({
          property_id: propertyId,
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
          property_id: null,
          room_name: null,
        })
        .eq("id", userData.id);

      if (error) throw error;

      toast.success("Assignment removed.");
      setPropertyId("");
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
                <select
                  value={propertyId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const selected = properties.find((property) => property.id === id);
                    setPropertyId(id);
                    setPropertyName(selected?.property_name || "");
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Select property</option>
                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.property_name}
                    </option>
                  ))}
                </select>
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
                {userData?.property_id || userData?.room_name ? (
                  <tr className="border-b border-black/5 hover:bg-black/2 transition-colors">
                    <td className="p-3 font-semibold text-black">
                      {userData?.service_user_name}
                    </td>
                    <td className="p-3 text-black">
                      {userData?.assigned_property?.property_name || "Unassigned"}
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