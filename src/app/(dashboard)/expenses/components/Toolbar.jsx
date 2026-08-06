"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Search, Folder, LayoutGrid, List, Plus } from "lucide-react";

export default function Toolbar({
  search,
  setSearch,
  viewMode,
  setViewMode,
  setView,
  startCamera,
  hasExpenses,
}) {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
        <div className="relative flex-1 min-w-[200px] md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />

          <Input
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 border-black/10 bg-white focus:ring-black"
          />
        </div>

        <div className="flex border border-black/10 rounded-lg overflow-hidden bg-white shrink-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setViewMode("folder")}
            className={`rounded-none h-10 w-10 ${
              viewMode === "folder"
                ? "bg-black text-[#FFFDD0]"
                : "text-black hover:bg-black/5"
            }`}
          >
            <Folder size={18} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setViewMode("grid")}
            className={`rounded-none h-10 w-10 border-x border-black/5 ${
              viewMode === "grid"
                ? "bg-black text-[#FFFDD0]"
                : "text-black hover:bg-black/5"
            }`}
          >
            <LayoutGrid size={18} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setViewMode("list")}
            className={`rounded-none h-10 w-10 ${
              viewMode === "list"
                ? "bg-black text-[#FFFDD0]"
                : "text-black hover:bg-black/5"
            }`}
          >
            <List size={18} />
          </Button>
        </div>
      </div>

      {hasExpenses && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Expense
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setView("form")}>
              Manual Entry
            </DropdownMenuItem>

            <DropdownMenuItem onClick={startCamera}>
              Scan Receipt
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
