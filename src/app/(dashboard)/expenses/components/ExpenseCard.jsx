"use client";

import { Card, CardContent } from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  Building2,
  Calendar,
  Receipt,
  PoundSterling,
} from "lucide-react";

export default function ExpenseCard({ expense, onView, onEdit, onDelete }) {
  return (
    <Card className="group border-black/10 bg-white hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardContent className="p-5">
        {/* Header */}

        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h3 className="font-bold text-base uppercase line-clamp-1">
              {expense.supplier || "Unknown Supplier"}
            </h3>

            <Badge variant="outline" className="font-medium">
              {expense.category || "General"}
            </Badge>
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical size={16} />
              </Button>
            </PopoverTrigger>

            <PopoverContent align="end" className="w-40 p-1">
              <Button
                variant="ghost"
                className="justify-start w-full"
                onClick={onView}
              >
                <Eye className="mr-2 h-4 w-4" />
                View
              </Button>

              <Button
                variant="ghost"
                className="justify-start w-full"
                onClick={onEdit}
              >
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>

              <Button
                variant="ghost"
                className="justify-start w-full text-red-600"
                onClick={onDelete}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </PopoverContent>
          </Popover>
        </div>

        {/* Amount */}

        <div className="mt-6">
          <div className="flex items-center gap-2">
            <PoundSterling className="h-5 w-5 text-emerald-600" />

            <span className="text-3xl font-bold">
              {Number(expense.amount || 0).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Information */}

        <div className="mt-6 space-y-3 text-sm">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-gray-400" />

            <span>{expense.properties?.property_name || "No Property"}</span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-400" />

            <span>
              {expense.expense_date
                ? new Date(expense.expense_date).toLocaleDateString()
                : "-"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-gray-400" />

            <span>
              {expense.attachments?.length || 0} Receipt
              {(expense.attachments?.length || 0) !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Notes */}

        {expense.notes && (
          <div
            className="mt-6 text-sm text-gray-600 line-clamp-3 border-t pt-4"
            dangerouslySetInnerHTML={{
              __html: expense.notes,
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}
