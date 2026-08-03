"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";

import { useState, useEffect } from "react";

export default function DeleteExpenseDialog({
  open,
  onOpenChange,
  expense,
  deleting,
  onDelete,
}) {
  const [confirmation, setConfirmation] = useState("");

  useEffect(() => {
    if (!open) {
      setConfirmation("");
    }
  }, [open]);
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Expense?</AlertDialogTitle>

          <AlertDialogDescription>
            This action cannot be undone.
            <br />
            <br />
            You are about to permanently delete this expense.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {expense && (
          <div className="rounded-lg border p-4 bg-muted/30">
            <p>
              <strong>Supplier:</strong> {expense.supplier || "-"}
            </p>

            <p>
              <strong>Amount:</strong> £{Number(expense.amount || 0).toFixed(2)}
            </p>

            <p>
              <strong>Category:</strong> {expense.category}
            </p>
          </div>
        )}

        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Type <strong>DELETE</strong> below to permanently remove this
            expense.
          </p>

          <Input
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            placeholder="Type DELETE"
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>

          <AlertDialogAction
            onClick={onDelete}
            disabled={deleting || confirmation !== "DELETE"}
            className="bg-red-600 hover:bg-red-700"
          >
            {deleting ? "Deleting..." : "Delete Expense"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
