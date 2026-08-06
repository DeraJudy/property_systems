"use client";

import { Folder, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function EmptyExpenses({
  setView,
  startCamera,
  title = "No Expenses Found",
  description = "There are no recorded expenses yet.",
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50">
      <Folder className="h-16 w-16 text-zinc-300 mb-4" />

      <h3 className="text-xl font-semibold text-zinc-700">{title}</h3>

      <p className="mt-2 max-w-md text-center text-sm text-zinc-500">
        {description}
      </p>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" className="mt-6">
            <Plus className="mr-2 h-4 w-4" />
            New Expense
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="center">
          <DropdownMenuItem onClick={() => setView("form")}>
            Manual Entry
          </DropdownMenuItem>

          <DropdownMenuItem onClick={startCamera}>
            Scan Receipt
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
