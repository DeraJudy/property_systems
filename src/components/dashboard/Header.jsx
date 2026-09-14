"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, Menu, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Image from "next/image";
import Link from "next/link";
import { useOrganisation } from "@/context/OrganisationContext";

export default function Header({ setSidebarOpen }) {
  const [initials, setInitials] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const { currentOrganisation, isGlobal, organisations } = useOrganisation();

  useEffect(() => {
    async function loadProfile() {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) return;

      const user = sessionData?.session?.user ?? null;

      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", user.id)
        .single();

      if (!profile) return;

      if (profile.avatar_url) {
        setAvatar(profile.avatar_url);
      }

      if (profile.full_name) {
        const parts = profile.full_name.trim().split(" ");

        const first = parts[0]?.charAt(0) || "";
        const second = parts[1]?.charAt(0) || "";

        setInitials((first + second).toUpperCase());
      }
    }

    loadProfile();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    //   <header className="sticky top-0 z-30 flex h-16 items-center border-b border-border bg-foreground px-6">
    //     <Button
    //       variant="ghost"
    //       size="icon"
    //       className="lg:hidden"
    //       onClick={() => setSidebarOpen(true)}
    //     >
    //       <Menu className="h-5 w-5" />
    //     </Button>

    //     <div className="flex-1" />

    //     <DropdownMenu>
    //   <DropdownMenuTrigger className="focus:outline-none ml-4">
    //     {avatar ? (
    //       <div className="relative h-8 w-8 transition-transform hover:scale-105">
    //         <Image
    //           src={avatar}
    //           alt="Profile"
    //           fill
    //           className="rounded-full object-cover border border-border"
    //         />
    //       </div>
    //     ) : (
    //       <div className="flex h-8 w-8 items-center justify-center rounded-full bg-background text-xs font-medium
    //       text-foreground transition-transform hover:scale-105">
    //         {initials || "U"}
    //       </div>
    //     )}
    //   </DropdownMenuTrigger>

    //   <DropdownMenuContent align="end" className="w-48 bg-popover border-border">
    //     <DropdownMenuLabel className="text-foreground font-medium">My account</DropdownMenuLabel>
    //     <DropdownMenuSeparator className="bg-border" />

    //     <Link href="/profile">
    //       <DropdownMenuItem className="cursor-pointer text-foreground hover:bg-accent">
    //          <User className="mr-2 h-4 w-4" />
    //         <span>Profile</span>
    //       </DropdownMenuItem>
    //     </Link>

    //     <DropdownMenuSeparator className="bg-border" />

    //     <Link href="/logout">
    //       <DropdownMenuItem className="cursor-pointer text-foreground focus:text-foreground focus:bg-accent">
    //         <LogOut className="mr-2 h-4 w-4" />
    //         <span>Sign out</span>
    //       </DropdownMenuItem>
    //     </Link>
    //   </DropdownMenuContent>
    // </DropdownMenu>
    //   </header>

    <header className="sticky top-0 z-30 flex h-16 items-center border-b border-border bg-sidebar px-6">
      {/* Mobile Menu Trigger Button */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden mr-2 bg-white"
        onClick={() => setSidebarOpen(true)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Logo Header - Hidden on mobile, transitions on scroll for desktop/tablet */}
      <div
        className={`hidden md:flex h-16 items-center shrink-0 transition-all duration-300 origin-left ${
          isScrolled
            ? "md:translate-x-16 md:scale-75"
            : "md:translate-x-0 md:scale-100"
        }`}
      >
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sidebar-foreground/60">
            <span className="block h-1.5 w-1.5 rounded-full bg-sidebar-foreground" />
          </div>
          <Link href="/">
            <h2 className="text-2xl px-5 font-bold tracking-tight text-sidebar-foreground whitespace-nowrap">
              Regwell
            </h2>
          </Link>
        </div>
      </div>

      {/* Organisation scope indicator. This is informational; database RLS remains
          the authoritative tenant boundary. */}
      <div className="hidden sm:flex items-center gap-2 ml-4">
        <span className="text-[10px] font-black uppercase tracking-widest text-sidebar-foreground/50">
          Organisation
        </span>
        <span className="rounded-lg border border-sidebar-border bg-sidebar-accent/40 px-3 py-1.5 text-xs font-semibold text-sidebar-foreground">
          {isGlobal
            ? "All organisations"
            : currentOrganisation?.name ||
              (organisations.length > 1 ? `${organisations.length} organisations` : "No organisation")}
        </span>
      </div>

      {/* Spacer pushing user menu to the far right */}
      <div className="flex-1" />

      {/* User Profile Dropdown Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger className="focus:outline-none ml-4">
          {avatar ? (
            <div className="relative h-8 w-8 transition-transform hover:scale-105">
              <Image
                src={avatar}
                alt="Profile"
                fill
                className="rounded-full object-cover border border-border"
              />
            </div>
          ) : (
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full bg-background text-xs font-medium 
            text-foreground transition-transform hover:scale-105"
            >
              {initials || "U"}
            </div>
          )}
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="w-48 bg-popover border-border"
        >
          <DropdownMenuLabel className="text-foreground font-medium">
            My account
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-border" />

          <Link href="/profile">
            <DropdownMenuItem className="cursor-pointer text-foreground hover:bg-accent">
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
          </Link>

          <DropdownMenuSeparator className="bg-border" />

          <Link href="/logout">
            <DropdownMenuItem className="cursor-pointer text-foreground focus:text-foreground focus:bg-accent">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </Link>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
