// "use client";

// import React from "react";
// import { motion } from "framer-motion";
// import { useState, useEffect } from "react";
// import { supabase } from "@/lib/supabase";
// import {
//   Building2,
//   User,
//   Bell,
//   Palette,
//   Camera,
//   Loader2,
//   Eye,
//   EyeOff,
// } from "lucide-react";

// // UI Components (Assumed to be in your components folder)
// import PageBanner from "@/components/dashboard/PageBanner";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Switch } from "@/components/ui/switch";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Separator } from "@/components/ui/separator";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { toast } from "sonner"; // Assuming you use sonner for feedback

// // Framer Motion Animation Variants
// const containerVariants = {
//   hidden: {},
//   show: {
//     transition: {
//       staggerChildren: 0.04,
//     },
//   },
// };

// const itemVariants = {
//   hidden: { opacity: 0, y: 10 },
//   show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
// };

// export default function ProfilePage() {
//   // Show Current Password and new password
//   const [showCurrentPassword, setShowCurrentPassword] = useState(false);
//   const [showNewPassword, setShowNewPassword] = useState(false);

//   const [loading, setLoading] = useState(true);
//   const [profile, setProfile] = useState({
//     full_name: "",
//     email: "",
//     role: "",
//     avatar_url: "",
//   });

//   // Password States
//   const [showCurrent, setShowCurrent] = useState(false);
//   const [showNew, setShowNew] = useState(false);
//   const [showConfirm, setShowConfirm] = useState(false);
//   const [passwords, setPasswords] = useState({
//     current: "",
//     next: "",
//     confirm: "",
//   });

//   // --- Handlers ---
//   const updateUsername = async () => {
//     try {
//       const {
//         data: { user },
//       } = await supabase.auth.getUser();
//       const { error } = await supabase
//         .from("profiles")
//         .update({ full_name: profile.full_name })
//         .eq("id", user.id);
//       if (error) throw error;
//       toast.success("Username updated successfully!");
//     } catch (e) {
//       toast.error(e.message);
//     }
//   };

//   const handleImageUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     try {
//       const {
//         data: { user },
//       } = await supabase.auth.getUser();
//       const filePath = `avatars/${user.id}-${Math.random()}.${file.name.split(".").pop()}`;

//       // 1. Upload to bucket
//       const { error: uploadError } = await supabase.storage
//         .from("avatars")
//         .upload(filePath, file);
//       if (uploadError) throw uploadError;

//       // 2. Get Public URL
//       const {
//         data: { publicUrl },
//       } = supabase.storage.from("avatars").getPublicUrl(filePath);

//       // 3. Update Profile Table
//       await supabase
//         .from("profiles")
//         .update({ avatar_url: publicUrl })
//         .eq("id", user.id);
//       setProfile({ ...profile, avatar_url: publicUrl });
//       toast.success("Profile image updated!");
//     } catch (e) {
//       toast.error("Upload failed: " + e.message);
//     }
//   };

//   const updatePassword = async () => {
//     if (passwords.next !== passwords.confirm) {
//       return toast.error("New passwords do not match!");
//     }
//     try {
//       const { error } = await supabase.auth.updateUser({
//         password: passwords.next,
//       });
//       if (error) throw error;
//       setPasswords({ current: "", next: "", confirm: "" });
//       toast.success("Password updated successfully!");
//     } catch (e) {
//       toast.error(e.message);
//     }
//   };

//   // 2. Fetch data from Supabase on mount
//   useEffect(() => {
//     async function getProfile() {
//       try {
//         setLoading(true);
//         // Get the current logged-in user
//         const {
//           data: { user },
//         } = await supabase.auth.getUser();

//         if (user) {
//           // Fetch additional profile info from your 'profiles' table
//           let { data, error } = await supabase
//             .from("profiles")
//             .select("full_name, email, role, avatar_url")
//             .eq("id", user.id)
//             .single();

//           if (error) throw error;
//           if (data) setProfile(data);
//         }
//       } catch (error) {
//         // Change this in your useEffect:
//         console.error("Full Supabase Error:", error); // Look for 'message' or 'details' in the console
//         toast.error(error.message || "An unknown error occurred");
//       } finally {
//         setLoading(false);
//       }
//     }

//     getProfile();
//   }, []);

//   if (loading) {
//     return (
//       <div className="flex justify-center p-10">
//         <Loader2 className="animate-spin" />
//       </div>
//     );
//   }

//   return (
//     <div className="px-8 py-6">
//       <PageBanner
//         title="Settings"
//         subtitle="Configure system preferences and options"
//         category="operations"
//       />

//       <motion.div
//         variants={containerVariants}
//         initial="hidden"
//         animate="show"
//         className="space-y-6"
//       >
//         <motion.div variants={itemVariants}>
//           <h1 className="text-2xl font-bold text-foreground">Settings</h1>
//           <p className="text-sm text-muted-foreground">
//             Manage your account and organisation preferences
//           </p>
//         </motion.div>

//         <motion.div variants={itemVariants}>
//           <Tabs defaultValue="profile">
//             <TabsList>
//               {/* <TabsTrigger value="org" className="gap-2">
//                 <Building2 className="h-4 w-4" /> Organisation
//               </TabsTrigger> */}
//               <TabsTrigger value="profile" className="gap-2">
//                 <User className="h-4 w-4" /> Profile
//               </TabsTrigger>
//               {/* <TabsTrigger value="notifications" className="gap-2">
//                 <Bell className="h-4 w-4" /> Notifications
//               </TabsTrigger>
//               <TabsTrigger value="appearance" className="gap-2">
//                 <Palette className="h-4 w-4" /> Appearance
//               </TabsTrigger> */}
//             </TabsList>

//             {/* Organisation Tab */}
//             <TabsContent value="org" className="mt-6 space-y-6">
//               <Card className="shadow-card p-6">
//                 <h3 className="text-lg font-bold text-foreground mb-4">
//                   Organisation Details
//                 </h3>
//                 <div className="grid gap-4 sm:grid-cols-2">
//                   <div>
//                     <Label>Organisation Name</Label>
//                     <Input
//                       className="mt-1"
//                       defaultValue="Kenley Housing Group"
//                     />
//                   </div>
//                   <div>
//                     <Label>Trading Name</Label>
//                     <Input
//                       className="mt-1"
//                       defaultValue="Kenley Property Systems"
//                     />
//                   </div>
//                   <div>
//                     <Label>Registration Number</Label>
//                     <Input className="mt-1" defaultValue="12345678" />
//                   </div>
//                   <div>
//                     <Label>Contact Email</Label>
//                     <Input className="mt-1" defaultValue="admin@kenley.co.uk" />
//                   </div>
//                   <div className="sm:col-span-2">
//                     <Label>Address</Label>
//                     <Textarea
//                       className="mt-1"
//                       defaultValue="123 High Street, Croydon, CR0 1AB"
//                       rows={2}
//                     />
//                   </div>
//                 </div>
//                 <div className="mt-4 flex gap-3">
//                   <Button>Save Changes</Button>
//                   <Button variant="outline">Cancel</Button>
//                 </div>
//               </Card>

//               <Card className="shadow-card p-6">
//                 <h3 className="text-lg font-bold text-foreground mb-4">
//                   Organisation Logo
//                 </h3>
//                 <div className="flex items-center gap-4">
//                   <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xl">
//                     KP
//                   </div>
//                   <div>
//                     <Button variant="outline" size="sm">
//                       Upload Logo
//                     </Button>
//                     <p className="text-xs text-muted-foreground mt-1">
//                       PNG or SVG, max 2MB
//                     </p>
//                   </div>
//                 </div>
//               </Card>
//             </TabsContent>

//             <TabsContent value="profile" className="mt-6">
//               <Card className="shadow-card p-6 space-y-8">
//                 {/* SECTION 1: Profile Image */}
//                 <div>
//                   <h3 className="text-lg font-bold mb-4">Profile Image</h3>
//                   <div className="flex items-center gap-6">
//                     <div className="relative h-24 w-24">
//                       <div className="h-full w-full rounded-full overflow-hidden bg-muted flex items-center justify-center border-2 border-border">
//                         {profile.avatar_url ? (
//                           <img
//                             src={profile.avatar_url}
//                             alt="Profile"
//                             className="h-full w-full object-cover"
//                           />
//                         ) : (
//                           <span className="text-2xl font-bold">
//                             {profile.full_name?.charAt(0) || "U"}
//                           </span>
//                         )}
//                       </div>
//                       <label className="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full cursor-pointer hover:scale-110 transition-transform">
//                         <Camera className="h-4 w-4" />
//                         <input
//                           type="file"
//                           className="hidden"
//                           accept="image/*"
//                           onChange={handleImageUpload}
//                         />
//                       </label>
//                     </div>
//                     <div>
//                       <h4 className="font-medium">
//                         Click the camera icon to upload a new profile picture.
//                       </h4>
//                       <p className="text-sm text-muted-foreground">
//                         JPG, GIF or PNG. Max size of 2MB
//                       </p>
//                     </div>
//                   </div>
//                 </div>

//                 <Separator />

//                 {/* SECTION 2: User Information */}
//                 <div className="space-y-4">
//                   <h3 className="text-lg font-bold">Account Details</h3>
//                   <div className="grid gap-4 sm:grid-cols-2">
//                     <div>
//                       <Label>User Name</Label>
//                       <Input
//                         className="mt-1"
//                         value={profile.full_name}
//                         onChange={(e) =>
//                           setProfile({ ...profile, full_name: e.target.value })
//                         }
//                       />
//                     </div>
//                     <div>
//                       <Label>Email</Label>
//                       <Input className="mt-1" value={profile.email} disabled />
//                     </div>
//                   </div>
//                   <div>
//                     <Label>Role</Label>
//                     <Input
//                       className="mt-1"
//                       value={profile.role || "User"}
//                       disabled
//                     />
//                   </div>
//                   <Button onClick={updateUsername}>Update Name</Button>
//                 </div>

//                 <Separator />

//                 {/* SECTION 3: Password Update */}
//                 <div className="space-y-4">
//                   <h3 className="text-lg font-bold">Change Password</h3>
//                   <div className="grid gap-4 sm:grid-cols-3">
//                     {/* Current */}
//                     <div className="relative">
//                       <Label>Current Password</Label>
//                       <Input
//                         type={showCurrent ? "text" : "password"}
//                         className="mt-1 pr-10"
//                         value={passwords.current}
//                         onChange={(e) =>
//                           setPasswords({
//                             ...passwords,
//                             current: e.target.value,
//                           })
//                         }
//                       />
//                       <button
//                         onClick={() => setShowCurrent(!showCurrent)}
//                         className="absolute right-3 top-9 text-muted-foreground"
//                       >
//                         {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
//                       </button>
//                     </div>
//                     {/* New */}
//                     <div className="relative">
//                       <Label>New Password</Label>
//                       <Input
//                         type={showNew ? "text" : "password"}
//                         className="mt-1 pr-10"
//                         value={passwords.next}
//                         onChange={(e) =>
//                           setPasswords({ ...passwords, next: e.target.value })
//                         }
//                       />
//                       <button
//                         onClick={() => setShowNew(!showNew)}
//                         className="absolute right-3 top-9 text-muted-foreground"
//                       >
//                         {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
//                       </button>
//                     </div>
//                     {/* Confirm */}
//                     <div className="relative">
//                       <Label>Confirm New Password</Label>
//                       <Input
//                         type={showConfirm ? "text" : "password"}
//                         className="mt-1 pr-10"
//                         value={passwords.confirm}
//                         onChange={(e) =>
//                           setPasswords({
//                             ...passwords,
//                             confirm: e.target.value,
//                           })
//                         }
//                       />
//                       <button
//                         onClick={() => setShowConfirm(!showConfirm)}
//                         className="absolute right-3 top-9 text-muted-foreground"
//                       >
//                         {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
//                       </button>
//                     </div>
//                   </div>
//                   <Button onClick={updatePassword}>
//                     Update Password
//                   </Button>
//                 </div>
//               </Card>
//             </TabsContent>

//             {/* Notifications Tab */}
//             <TabsContent value="notifications" className="mt-6">
//               <Card className="shadow-card p-6 space-y-6">
//                 <h3 className="text-lg font-bold text-foreground">
//                   Notification Preferences
//                 </h3>
//                 {[
//                   {
//                     label: "Email notifications",
//                     desc: "Receive email for important updates",
//                     checked: true,
//                   },
//                   {
//                     label: "Case escalation alerts",
//                     desc: "Get notified when cases are escalated",
//                     checked: true,
//                   },
//                   {
//                     label: "Approval requests",
//                     desc: "Notify when approval action needed",
//                     checked: true,
//                   },
//                   {
//                     label: "Certificate expiry reminders",
//                     desc: "Daily reminders for expiring certificates",
//                     checked: true,
//                   },
//                   {
//                     label: "Payment alerts",
//                     desc: "Notifications for unmatched payments",
//                     checked: false,
//                   },
//                   {
//                     label: "Weekly summary report",
//                     desc: "Receive weekly operations summary",
//                     checked: false,
//                   },
//                 ].map((n) => (
//                   <div
//                     key={n.label}
//                     className="flex items-center justify-between"
//                   >
//                     <div>
//                       <p className="text-sm font-medium text-foreground">
//                         {n.label}
//                       </p>
//                       <p className="text-xs text-muted-foreground">{n.desc}</p>
//                     </div>
//                     <Switch defaultChecked={n.checked} />
//                   </div>
//                 ))}
//               </Card>
//             </TabsContent>

//             {/* Appearance Tab */}
//             <TabsContent value="appearance" className="mt-6">
//               <Card className="shadow-card p-6 space-y-6">
//                 <h3 className="text-lg font-bold text-foreground">
//                   Appearance
//                 </h3>
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <p className="text-sm font-medium text-foreground">
//                       Dark Mode
//                     </p>
//                     <p className="text-xs text-muted-foreground">
//                       Toggle between light and dark theme
//                     </p>
//                   </div>
//                   <Switch />
//                 </div>
//                 <div>
//                   <Label>Date Format</Label>
//                   <Select defaultValue="dd/mm/yyyy">
//                     <SelectTrigger className="mt-1 w-full sm:w-50">
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
//                       <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
//                       <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//                 <div>
//                   <Label>Currency</Label>
//                   <Select defaultValue="gbp">
//                     <SelectTrigger className="mt-1 w-full sm:w-50">
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="gbp">£ GBP</SelectItem>
//                       <SelectItem value="eur">€ EUR</SelectItem>
//                       <SelectItem value="usd">$ USD</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </Card>
//             </TabsContent>
//           </Tabs>
//         </motion.div>
//       </motion.div>
//     </div>
//   );
// }











"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import {
  Building2,
  User,
  Bell,
  Palette,
  Camera,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";

// UI Components
import PageBanner from "@/components/dashboard/PageBanner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

// Framer Motion Animation Variants
const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    role: "",
    avatar_url: "",
  });

  // Password States
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  // --- Handlers ---
  const updateUsername = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("No authenticated user found.");

      const { error } = await supabase
        .from("profiles")
        .update({ full_name: profile.full_name })
        .eq("id", user.id);

      if (error) throw error;
      toast.success("Username updated successfully!");
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("No authenticated user found.");

      const fileExt = file.name.split(".").pop();
      const filePath = `${user.id}/avatar-${Date.now()}.${fileExt}`;

      // 1. Upload file into user folder inside 'avatars' bucket
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(filePath);

      // Cache buster timestamp so browser re-renders immediately
      const freshAvatarUrl = `${publicUrl}?t=${Date.now()}`;

      // 3. Update Profiles Table with explicit verification
      const { error: updateError, data } = await supabase
        .from("profiles")
        .update({ avatar_url: freshAvatarUrl })
        .eq("id", user.id)
        .select();

      if (updateError) throw updateError;

      if (!data || data.length === 0) {
        throw new Error(
          "Update blocked by database policy. Ensure your Row Level Security (RLS) UPDATE policy is enabled on the 'profiles' table."
        );
      }

      // 4. Update UI State
      setProfile((prev) => ({ ...prev, avatar_url: freshAvatarUrl }));
      toast.success("Profile image updated successfully!");
    } catch (e) {
      console.error("Image upload/update error:", e);
      toast.error("Upload failed: " + e.message);
    } finally {
      setUploading(false);
    }
  };

  const updatePassword = async () => {
    if (passwords.next !== passwords.confirm) {
      return toast.error("New passwords do not match!");
    }
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwords.next,
      });
      if (error) throw error;
      setPasswords({ current: "", next: "", confirm: "" });
      toast.success("Password updated successfully!");
    } catch (e) {
      toast.error(e.message);
    }
  };

  // Fetch data on mount
  useEffect(() => {
    async function getProfile() {
      try {
        setLoading(true);
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          let { data, error } = await supabase
            .from("profiles")
            .select("full_name, email, role, avatar_url")
            .eq("id", user.id)
            .single();

          if (error) throw error;
          if (data) setProfile(data);
        }
      } catch (error) {
        console.error("Full Supabase Error:", error);
        toast.error(error.message || "An unknown error occurred");
      } finally {
        setLoading(false);
      }
    }

    getProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-10">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="px-8 py-6">
      <PageBanner
        title="Settings"
        subtitle="Configure system preferences and options"
        category="operations"
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <motion.div variants={itemVariants}>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage your account and organisation preferences
          </p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Tabs defaultValue="profile">
            <TabsList>
              <TabsTrigger value="profile" className="gap-2">
                <User className="h-4 w-4" /> Profile
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="mt-6">
              <Card className="shadow-card p-6 space-y-8">
                {/* SECTION 1: Profile Image */}
                <div>
                  <h3 className="text-lg font-bold mb-4">Profile Image</h3>
                  <div className="flex items-center gap-6">
                    <div className="relative h-24 w-24">
                      <div className="h-full w-full rounded-full overflow-hidden bg-muted flex items-center justify-center border-2 border-border">
                        {uploading ? (
                          <Loader2 className="animate-spin h-6 w-6 text-muted-foreground" />
                        ) : profile.avatar_url ? (
                          <img
                            key={profile.avatar_url}
                            src={profile.avatar_url}
                            alt="Profile"
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              console.error(
                                "Image failed to load:",
                                profile.avatar_url
                              );
                              toast.error(
                                "Unable to load profile image. Check storage bucket permissions."
                              );
                            }}
                          />
                        ) : (
                          <span className="text-2xl font-bold">
                            {profile.full_name?.charAt(0) || "U"}
                          </span>
                        )}
                      </div>
                      <label className="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full cursor-pointer hover:scale-110 transition-transform">
                        <Camera className="h-4 w-4" />
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploading}
                        />
                      </label>
                    </div>
                    <div>
                      <h4 className="font-medium">
                        Click the camera icon to upload a new profile picture.
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        JPG, GIF or PNG. Max size of 2MB
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* SECTION 2: User Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold">Account Details</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label>User Name</Label>
                      <Input
                        className="mt-1"
                        value={profile.full_name}
                        onChange={(e) =>
                          setProfile({ ...profile, full_name: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input className="mt-1" value={profile.email} disabled />
                    </div>
                  </div>
                  <div>
                    <Label>Role</Label>
                    <Input
                      className="mt-1"
                      value={profile.role || "User"}
                      disabled
                    />
                  </div>
                  <Button onClick={updateUsername}>Update Name</Button>
                </div>

                <Separator />

                {/* SECTION 3: Password Update */}
                {/* <div className="space-y-4">
                  <h3 className="text-lg font-bold">Change Password</h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="relative">
                      <Label>Current Password</Label>
                      <Input
                        type={showCurrent ? "text" : "password"}
                        className="mt-1 pr-10"
                        value={passwords.current}
                        onChange={(e) =>
                          setPasswords({
                            ...passwords,
                            current: e.target.value,
                          })
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrent(!showCurrent)}
                        className="absolute right-3 top-9 text-muted-foreground"
                      >
                        {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <div className="relative">
                      <Label>New Password</Label>
                      <Input
                        type={showNew ? "text" : "password"}
                        className="mt-1 pr-10"
                        value={passwords.next}
                        onChange={(e) =>
                          setPasswords({ ...passwords, next: e.target.value })
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew(!showNew)}
                        className="absolute right-3 top-9 text-muted-foreground"
                      >
                        {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <div className="relative">
                      <Label>Confirm New Password</Label>
                      <Input
                        type={showConfirm ? "text" : "password"}
                        className="mt-1 pr-10"
                        value={passwords.confirm}
                        onChange={(e) =>
                          setPasswords({
                            ...passwords,
                            confirm: e.target.value,
                          })
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-3 top-9 text-muted-foreground"
                      >
                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <Button onClick={updatePassword}>Update Password</Button>
                </div> */}
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </motion.div>
    </div>
  );
}