"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation"; // Import the router
import { Eye, EyeOff, UserPlus, Lock, Mail, User } from "lucide-react";

export default function AddUserPage() {
  const router = useRouter(); // Initialize router
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      setLoading(false);
      return;
    }

    // 1. Create the user
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.full_name,
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
    } else {
      /* 2. IMPORTANT: Supabase often auto-logs in the new user on the client side.
         We sign out immediately to ensure the "Admin/Manager" session stays active
         or simply to prevent the browser from switching identities.
      */
      await supabase.auth.signOut();

      // 3. Success! Redirect back to the users list page
      router.push("/users");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 shadow-sm">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-full bg-muted mb-4">
            <UserPlus className="text-foreground" size={28} />
          </div>
          <h1 className="font-serif text-3xl tracking-tight text-foreground">
            Add a new user
          </h1>
        </div>

        <form onSubmit={handleSignUp} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Full name
            </label>
            <div className="relative">
              <User
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={18}
              />
              <input
                type="text"
                name="full_name"
                required
                value={formData.full_name}
                onChange={handleChange}
                className="w-full bg-background border border-border text-foreground pl-10 pr-4 py-2.5 rounded-lg focus:outline-none focus:border-ring"
                placeholder="Name"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={18}
              />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-background border border-border text-foreground pl-10 pr-4 py-2.5 rounded-lg focus:outline-none focus:border-ring"
                placeholder="Email"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={18}
              />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-background border border-border text-foreground pl-10 pr-12 py-2.5 rounded-lg focus:outline-none focus:border-ring"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Confirm password
            </label>
            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={18}
              />
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full bg-background border border-border text-foreground pl-10 pr-4 py-2.5 rounded-lg focus:outline-none focus:border-ring"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg text-sm bg-muted text-foreground border border-border">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-3 rounded-lg transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? "Creating..." : "Add user"}
          </button>
        </form>
      </div>
    </div>
  );
}
