"use client";

import { useState } from "react";
import { supabase } from "@/lib/superbase/client";
import { toast } from "sonner";
import { 
  Building2, 
  Save, 
  Loader2, 
  Plus 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function AddOrganisationModal({ onOrganisationAdded }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    status: "Onboarding",
  });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name) return toast.error("Organisation name is required");

    try {
      setLoading(true);

      const { error } = await supabase
        .from("organisations")
        .insert([{ 
          name: formData.name, 
          status: formData.status 
        }]);

      if (error) throw error;

      toast.success("Organisation created");
      setOpen(false); // Close modal
      setFormData({ name: "", status: "Onboarding" }); // Reset form
      
      if (onOrganisationAdded) onOrganisationAdded(); // Refresh the list
    } catch (error) {
      toast.error(error.message || "Failed to create organisation");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus className="mr-2 h-4 w-4" /> Add Organisation
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-106.25 bg-card border-border">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <Building2 className="h-5 w-5 text-foreground" />
              </div>
              <DialogTitle className="text-foreground">Add Organisation</DialogTitle>
            </div>
            <DialogDescription>
              Enter the details of the new management group.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">
                Organisation Name
              </Label>
              <Input
                id="name"
                placeholder="e.g. Kenley Group"
                className="border-border focus-visible:ring-ring"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status" className="text-foreground">
                Status
              </Label>
              <Select
                value={formData.status}
                onValueChange={(val) => setFormData({ ...formData, status: val })}
                disabled={loading}
              >
                <SelectTrigger className="border-border">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Onboarding">Onboarding</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="border-border"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              disabled={loading}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Save Organisation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}